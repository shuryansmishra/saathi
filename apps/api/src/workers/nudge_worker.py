"""Nudge worker: delivers scheduled gentle study check-ins without guilt."""

import asyncio
from datetime import datetime, timezone
from sqlalchemy import select, update
from ..db import async_session
from ..models.nudge import Nudge


async def process_pending_nudges():
    """Poll for pending nudges that are scheduled for now or earlier."""
    async with async_session() as session:
        now = datetime.now(timezone.utc)
        stmt = select(Nudge).where(Nudge.scheduled_for <= now, Nudge.sent.is_(False))
        result = await session.execute(stmt)
        nudges = result.scalars().all()

        for nudge in nudges:
            # Deliver nudge (e.g. push notification / websocket / SMS)
            print(f"[NUDGE] Sending to user {nudge.user_id}: {nudge.message}")
            nudge.sent = True

        await session.commit()


async def run_nudge_loop():
    """Background loop running every 60 seconds."""
    while True:
        try:
            await process_pending_nudges()
        except Exception as e:
            print(f"[NUDGE WORKER ERROR] {e}")
        await asyncio.sleep(60)


if __name__ == "__main__":
    asyncio.run(run_nudge_loop())
