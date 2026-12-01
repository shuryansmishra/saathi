"""Privacy routes — data export and deletion (DPDP-aligned)."""

from fastapi import APIRouter, Depends
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_db
from ..models.user import User
from ..models.session import Session
from ..models.gap import Gap
from ..models.material import Material
from ..models.quiz import QuizAttempt
from ..models.sprint import Sprint
from ..models.nudge import Nudge
from ..auth.middleware import get_current_user

router = APIRouter()


@router.get("/export")
async def export_data(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Export all user data as JSON (DPDP right to data portability)."""
    gaps_result = await db.execute(select(Gap).where(Gap.user_id == user.id))
    sprints_result = await db.execute(select(Sprint).where(Sprint.user_id == user.id))
    materials_result = await db.execute(select(Material).where(Material.user_id == user.id))

    return {
        "user": {
            "name": user.name,
            "email": user.email,
            "preferred_language": user.preferred_language,
            "created_at": user.created_at.isoformat() if user.created_at else None,
        },
        "gaps": [
            {"concept": g.concept, "misconception": g.misconception, "severity": g.severity}
            for g in gaps_result.scalars().all()
        ],
        "sprints": [
            {"duration": s.duration_minutes, "completed": s.completed, "check_ins": s.check_ins}
            for s in sprints_result.scalars().all()
        ],
        "materials": [
            {"title": m.title, "file_type": m.file_type}
            for m in materials_result.scalars().all()
        ],
    }


@router.delete("/delete")
async def delete_all_data(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete ALL user data permanently (DPDP right to erasure).
    This cascades through foreign keys.
    """
    # Delete in dependency order
    await db.execute(delete(Nudge).where(Nudge.user_id == user.id))
    await db.execute(delete(QuizAttempt).where(QuizAttempt.user_id == user.id))
    await db.execute(delete(Sprint).where(Sprint.user_id == user.id))
    await db.execute(delete(Gap).where(Gap.user_id == user.id))
    await db.execute(delete(Material).where(Material.user_id == user.id))
    await db.execute(delete(Session).where(Session.user_id == user.id))
    await db.execute(delete(User).where(User.id == user.id))
    await db.commit()

    return {"status": "deleted", "message": "All your data has been permanently deleted."}
