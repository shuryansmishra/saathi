"""Quiz attempt model."""

import uuid
from datetime import datetime

from sqlalchemy import String, Boolean, Float, DateTime, ForeignKey, func, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from ..db import Base


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    gap_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, ForeignKey("gaps.id"))
    question: Mapped[str | None] = mapped_column(String)
    student_answer: Mapped[str | None] = mapped_column(String)
    correct: Mapped[bool | None] = mapped_column(Boolean)
    teach_back_score: Mapped[float | None] = mapped_column(Float)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
