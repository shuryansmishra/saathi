"""Sprint routes."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_db
from ..models.user import User
from ..models.sprint import Sprint
from ..auth.middleware import get_current_user

router = APIRouter()


class SprintCreate(BaseModel):
    duration_minutes: int = 25


@router.post("/")
async def start_sprint(
    body: SprintCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    sprint = Sprint(
        user_id=user.id,
        duration_minutes=body.duration_minutes,
        started_at=datetime.now(timezone.utc),
    )
    db.add(sprint)
    await db.commit()
    await db.refresh(sprint)
    return {"id": str(sprint.id), "duration_minutes": sprint.duration_minutes}


@router.get("/")
async def list_sprints(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Sprint).where(Sprint.user_id == user.id).order_by(Sprint.started_at.desc()).limit(20)
    )
    return [
        {
            "id": str(s.id),
            "duration_minutes": s.duration_minutes,
            "completed": s.completed,
            "check_ins": s.check_ins,
            "started_at": s.started_at.isoformat() if s.started_at else None,
        }
        for s in result.scalars().all()
    ]
