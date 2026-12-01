"""Session model — encrypted transcripts."""

import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import String, DateTime, ForeignKey, LargeBinary, func, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from ..db import Base


def get_default_expiry() -> datetime:
    return datetime.now(timezone.utc) + timedelta(days=90)


class Session(Base):
    __tablename__ = "sessions"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    language: Mapped[str] = mapped_column(String, nullable=False, default="hi")
    transcript_encrypted: Mapped[bytes | None] = mapped_column(LargeBinary)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=get_default_expiry,
    )
