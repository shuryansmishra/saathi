"""Gap model — knowledge gaps for spaced repetition."""

import uuid
from datetime import datetime

from sqlalchemy import String, Float, Integer, DateTime, ForeignKey, func, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from ..db import Base


class Gap(Base):
    __tablename__ = "gaps"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    session_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("sessions.id"))
    concept: Mapped[str] = mapped_column(String, nullable=False)
    misconception: Mapped[str | None] = mapped_column(String)
    correct_explanation: Mapped[str | None] = mapped_column(String)
    severity: Mapped[float] = mapped_column(Float, default=0.5)
    next_review_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    times_reviewed: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
