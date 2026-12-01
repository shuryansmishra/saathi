# All routers in one module for the 24h prototype. Split later.
import uuid
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from .auth import current_user
from .db import get_db, Gap, Session as StudySession, Sprint, Nudge, Material, QuizAttempt, User

router = APIRouter(prefix="/api", tags=["api"])


# ---------- GAPS ----------
class GapIn(BaseModel):
    concept: str
    misconception: str | None = None
    correct_idea: str | None = None
    session_id: uuid.UUID | None = None


@router.post("/gaps")
async def create_gap(body: GapIn, user_id: uuid.UUID = Depends(current_user),
                     db: AsyncSession = Depends(get_db)):
    gap = Gap(
        user_id=user_id, concept=body.concept,
        misconception=body.misconception, correct_idea=body.correct_idea,
        source_session_id=body.session_id,
        next_review_at=datetime.now(timezone.utc) + timedelta(days=1),  # step 1
    )
    db.add(gap)
    await db.commit()
    return {"id": str(gap.id), "next_review_at": gap.next_review_at.isoformat()}


@router.get("/gaps")
async def list_gaps(status: str = "open", user_id: uuid.UUID = Depends(current_user),
                    db: AsyncSession = Depends(get_db)):
    q = select(Gap).where(Gap.user_id == user_id)
    if status != "all":
        q = q.where(Gap.status == status)
    rows = (await db.execute(q.order_by(Gap.created_at.desc()))).scalars().all()
    return [{"id": str(g.id), "concept": g.concept, "misconception": g.misconception,
             "correct_idea": g.correct_idea, "status": g.status,
             "next_review_at": g.next_review_at.isoformat() if g.next_review_at else None}
            for g in rows]


@router.post("/gaps/{gap_id}/reviewed")
async def mark_reviewed(gap_id: uuid.UUID, score: float,
                        user_id: uuid.UUID = Depends(current_user),
                        db: AsyncSession = Depends(get_db)):
    gap = await db.get(Gap, gap_id)
    if not gap or gap.user_id != user_id:
        raise HTTPException(404)
    # spaced repetition: 1 -> 3 -> 7 days; close when recalled well
    steps = [1, 3, 7]
    if score >= 0.8:
        elapsed = (datetime.now(timezone.utc) - gap.created_at).days
        nxt = [d for d in steps if d > elapsed]
        if nxt:
            gap.next_review_at = datetime.now(timezone.utc) + timedelta(days=nxt[0])
            gap.status = "reviewing"
        else:
            gap.status = "closed"
    else:
        gap.next_review_at = datetime.now(timezone.utc) + timedelta(days=1)
    await db.commit()
    return {"status": gap.status, "next_review_at": gap.next_review_at.isoformat()}


# ---------- SESSIONS ----------
class SessionIn(BaseModel):
    topic: str
    lang: str = "hi"


@router.post("/sessions")
async def start_session(body: SessionIn, user_id: uuid.UUID = Depends(current_user),
                        db: AsyncSession = Depends(get_db)):
    s = StudySession(user_id=user_id, topic=body.topic, lang=body.lang)
    db.add(s)
    await db.commit()
    return {"id": str(s.id)}


class TranscriptTurn(BaseModel):
    role: str   # "student" | "saathi"
    text: str
    ts: float = 0


@router.post("/sessions/{sid}/turn")
async def append_turn(sid: uuid.UUID, turn: TranscriptTurn,
                      user_id: uuid.UUID = Depends(current_user),
                      db: AsyncSession = Depends(get_db)):
    s = await db.get(StudySession, sid)
    if not s or s.user_id != user_id:
        raise HTTPException(404)
    s.transcript = (s.transcript or []) + [turn.model_dump()]
    await db.commit()
    return {"turns": len(s.transcript)}


# ---------- NUDGES ----------
class NudgeIn(BaseModel):
    scheduled_at: datetime
    message: str
    channel: str = "push"


@router.post("/nudges")
async def schedule_nudge(body: NudgeIn, user_id: uuid.UUID = Depends(current_user),
                         db: AsyncSession = Depends(get_db)):
    n = Nudge(user_id=user_id, scheduled_at=body.scheduled_at,
              message=body.message, channel=body.channel)
    db.add(n)
    await db.commit()
    return {"id": str(n.id)}


# ---------- SPRINTS ----------
class SprintIn(BaseModel):
    minutes: int = 25


@router.post("/sprints")
async def start_sprint(body: SprintIn, user_id: uuid.UUID = Depends(current_user),
                       db: AsyncSession = Depends(get_db)):
    sp = Sprint(user_id=user_id, planned_minutes=body.minutes, status="running")
    db.add(sp)
    await db.commit()
    return {"id": str(sp.id), "planned_minutes": sp.planned_minutes}


class CheckIn(BaseModel):
    note: str = "still here"


@router.post("/sprints/{sid}/checkin")
async def checkin(sid: uuid.UUID, body: CheckIn,
                  user_id: uuid.UUID = Depends(current_user),
                  db: AsyncSession = Depends(get_db)):
    sp = await db.get(Sprint, sid)
    if not sp or sp.user_id != user_id:
        raise HTTPException(404)
    sp.check_ins = (sp.check_ins or []) + [
        {"ts": datetime.now(timezone.utc).isoformat(), "note": body.note}]
    await db.commit()
    return {"check_ins": len(sp.check_ins)}


@router.post("/sprints/{sid}/end")
async def end_sprint(sid: uuid.UUID, user_id: uuid.UUID = Depends(current_user),
                     db: AsyncSession = Depends(get_db)):
    sp = await db.get(Sprint, sid)
    if not sp or sp.user_id != user_id:
        raise HTTPException(404)
    mins = (datetime.now(timezone.utc) - sp.created_at).total_seconds() / 60
    sp.completed_minutes = min(int(mins), sp.planned_minutes)
    sp.status = "done"
    await db.commit()
    return {"completed_minutes": sp.completed_minutes}


# ---------- RAG over notes ----------
class NotesQuery(BaseModel):
    query: str
    k: int = 5


@router.post("/notes/search")
async def search_notes(body: NotesQuery, user_id: uuid.UUID = Depends(current_user),
                       db: AsyncSession = Depends(get_db)):
    # pgvector cosine search; embedding computed by the agent, passed in real flow.
    # Demo: keyword match over chunks so it runs with zero GPU.
    rows = (await db.execute(
        select(Material).where(Material.user_id == user_id))).scalars().all()
    hits = []
    for m in rows:
        for ch in (m.chunks or []):
            t = ch.get("text", "") if isinstance(ch, dict) else str(ch)
            if body.query.lower() in t.lower():
                hits.append({"material": m.title, "text": t[:400]})
    return {"hits": hits[:body.k]}


# ---------- PROGRESS ----------
@router.get("/progress")
async def progress(user_id: uuid.UUID = Depends(current_user),
                   db: AsyncSession = Depends(get_db)):
    gaps = (await db.execute(
        select(Gap).where(Gap.user_id == user_id, Gap.status != "closed"))).scalars().all()
    sprints = (await db.execute(
        select(Sprint).where(Sprint.user_id == user_id))).scalars().all()
    done = sum(s.completed_minutes for s in sprints)
    weak = sorted({g.concept for g in gaps}, key=lambda c: sum(1 for g in gaps if g.concept == c),
                  reverse=True)[:5]
    return {"open_gaps": len(gaps), "minutes_studied": done,
            "weak_topics": weak, "sprint_count": len(sprints)}


# ---------- PRIVACY ----------
@router.get("/export")
async def export_data(user_id: uuid.UUID = Depends(current_user),
                      db: AsyncSession = Depends(get_db)):
    out = {}
    for name, model in [("sessions", StudySession), ("gaps", Gap),
                        ("quiz_attempts", QuizAttempt), ("sprints", Sprint),
                        ("nudges", Nudge), ("materials", Material)]:
        rows = (await db.execute(select(model).where(model.user_id == user_id))).scalars().all()
        out[name] = [{c.name: getattr(r, c.name) for c in model.__table__.columns}
                     for r in rows]
    return out


@router.delete("/me")
async def delete_everything(user_id: uuid.UUID = Depends(current_user),
                            db: AsyncSession = Depends(get_db)):
    for model in [Gap, StudySession, QuizAttempt, Sprint, Nudge, Material]:
        await db.execute(delete(model).where(model.user_id == user_id))
    await db.execute(delete(User).where(User.id == user_id))  # envelope key stays orphaned
    await db.commit()
    return {"deleted": True}
