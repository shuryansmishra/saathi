"""Session routes."""

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_db
from ..models.user import User
from ..models.session import Session
from ..auth.middleware import get_current_user

router = APIRouter()


class SessionResponse(BaseModel):
    id: str
    language: str
    started_at: str
    ended_at: str | None

    class Config:
        from_attributes = True


@router.get("/")
async def list_sessions(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Session)
        .where(Session.user_id == user.id)
        .order_by(Session.started_at.desc())
        .limit(50)
    )
    sessions = result.scalars().all()
    return [
        {
            "id": str(s.id),
            "language": s.language,
            "started_at": s.started_at.isoformat() if s.started_at else None,
            "ended_at": s.ended_at.isoformat() if s.ended_at else None,
        }
        for s in sessions
    ]


class CreateSessionRequest(BaseModel):
    language: str = "hi"


@router.post("/")
async def create_session(
    body: CreateSessionRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    session = Session(user_id=user.id, language=body.language)
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return {"id": str(session.id), "language": session.language}
