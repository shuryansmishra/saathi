"""Gap routes — CRUD with spaced repetition."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_db
from ..models.user import User
from ..models.gap import Gap
from ..auth.middleware import get_current_user
from ..services.gap_service import calculate_next_review

router = APIRouter()


class GapCreate(BaseModel):
    concept: str
    misconception: str | None = None
    correct_explanation: str | None = None
    session_id: str | None = None
    severity: float = 0.5


class GapResponse(BaseModel):
    id: str
    concept: str
    misconception: str | None
    correct_explanation: str | None
    severity: float
    next_review_at: str | None
    times_reviewed: int


@router.get("/")
async def list_gaps(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all gaps for the current user, ordered by review date."""
    result = await db.execute(
        select(Gap)
        .where(Gap.user_id == user.id)
        .order_by(Gap.next_review_at.asc().nullslast())
    )
    gaps = result.scalars().all()
    return [
        GapResponse(
            id=str(g.id),
            concept=g.concept,
            misconception=g.misconception,
            correct_explanation=g.correct_explanation,
            severity=g.severity,
            next_review_at=g.next_review_at.isoformat() if g.next_review_at else None,
            times_reviewed=g.times_reviewed,
        )
        for g in gaps
    ]


@router.post("/", response_model=GapResponse)
async def create_gap(
    body: GapCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Log a new knowledge gap."""
    gap = Gap(
        user_id=user.id,
        concept=body.concept,
        misconception=body.misconception,
        correct_explanation=body.correct_explanation,
        severity=body.severity,
        next_review_at=calculate_next_review(0),
    )
    if body.session_id:
        import uuid
        gap.session_id = uuid.UUID(body.session_id)

    db.add(gap)
    await db.commit()
    await db.refresh(gap)

    return GapResponse(
        id=str(gap.id),
        concept=gap.concept,
        misconception=gap.misconception,
        correct_explanation=gap.correct_explanation,
        severity=gap.severity,
        next_review_at=gap.next_review_at.isoformat() if gap.next_review_at else None,
        times_reviewed=gap.times_reviewed,
    )
