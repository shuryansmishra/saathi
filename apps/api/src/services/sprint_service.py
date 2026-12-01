"""Sprint service: handles ADHD body-doubling timer and gentle check-in prompts."""

import uuid
from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.sprint import Sprint


GENTLE_CHECKIN_PROMPTS = [
    "Just checking in! How is your thought flowing? Need a sip of water? 💧",
    "You are doing great. Remember, tiny steps are still moving forward. 🌱",
    "Feeling stuck? Say 'I'm stuck' or ask me any question! 💡",
    "Deep breath. Notice how much you've already focused! 🧘",
]


async def record_sprint_checkin(sprint_id: uuid.UUID, db: AsyncSession) -> dict[str, str]:
    """Record a check-in during a focus sprint and return a gentle prompt."""
    stmt = select(Sprint).where(Sprint.id == sprint_id)
    result = await db.execute(stmt)
    sprint = result.scalar_one_or_none()
    if not sprint:
        return {"prompt": "Keep going! I'm right here with you."}

    sprint.check_ins += 1
    prompt_idx = min(sprint.check_ins - 1, len(GENTLE_CHECKIN_PROMPTS) - 1)
    await db.commit()
    return {"prompt": GENTLE_CHECKIN_PROMPTS[prompt_idx]}
