"""Material model with pgvector embeddings for RAG."""

import uuid
from datetime import datetime

from sqlalchemy import String, DateTime, ForeignKey, func, Uuid, JSON
from sqlalchemy.orm import Mapped, mapped_column

try:
    from pgvector.sqlalchemy import Vector
    EmbeddingType = Vector(768)
except ImportError:
    EmbeddingType = JSON

from ..db import Base


class Material(Base):
    __tablename__ = "materials"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str | None] = mapped_column(String)
    content: Mapped[str | None] = mapped_column(String)
    file_key: Mapped[str | None] = mapped_column(String)  # S3 key for uploaded files
    file_type: Mapped[str | None] = mapped_column(String)  # pdf, image, text
    embedding = mapped_column(EmbeddingType, nullable=True)
    language: Mapped[str | None] = mapped_column(String)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
