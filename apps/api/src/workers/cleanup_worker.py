"""Cleanup worker: enforces 90-day retention policy on session transcripts."""

import asyncio
from datetime import datetime, timezone
from sqlalchemy import delete
from ..db import async_session
from ..models.session import Session


async def cleanup_expired_sessions():
    """Delete encrypted transcripts older than 90 days (DPDP compliance)."""
    async with async_session() as session:
        now = datetime.now(timezone.utc)
        stmt = delete(Session).where(Session.expires_at <= now)
        result = await session.execute(stmt)
        await session.commit()
        if result.rowcount > 0:
            print(f"[CLEANUP] Deleted {result.rowcount} expired session transcripts.")


async def run_cleanup_loop():
    """Run cleanup routine once every 24 hours."""
    while True:
        try:
            await cleanup_expired_sessions()
        except Exception as e:
            print(f"[CLEANUP WORKER ERROR] {e}")
        await asyncio.sleep(86400)


if __name__ == "__main__":
    asyncio.run(run_cleanup_loop())
