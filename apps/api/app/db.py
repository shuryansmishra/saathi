from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from pgvector.sqlalchemy import Vector
from sqlalchemy import Column, String, Integer, DateTime, Boolean, ForeignKey, Text, Float
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import DeclarativeBase
from datetime import datetime, timezone
import uuid
from .config import settings


def utcnow():
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    google_sub = Column(String, unique=True, nullable=False)
    name = Column(String)
    email = Column(String)
    preferred_lang = Column(String, default="hi")           # hi,en,gu,ta,te,pa
    show_english_terms = Column(Boolean, default=False)
    pace = Column(Float, default=1.0)                       # speech speed
    captions = Column(Boolean, default=True)
    reduced_motion = Column(Boolean, default=False)
    parental_consent = Column(Boolean, default=False)       # required if minor
    data_key_enc = Column(String)                           # per-user envelope, wrapped by KMS
    created_at = Column(DateTime(timezone=True), default=utcnow)


class Material(Base):
    __tablename__ = "materials"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String)
    source = Column(String)                                # "upload" | "canvas"
    chunks = Column(JSONB, default=list)                   # [{text, embedding?}]
    embedding = Column(Vector(1024))                       # first-chunk centroid for demo
    created_at = Column(DateTime(timezone=True), default=utcnow)


class Session(Base):
    __tablename__ = "sessions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    topic = Column(String)
    lang = Column(String)
    started_at = Column(DateTime(timezone=True), default=utcnow)
    ended_at = Column(DateTime(timezone=True), nullable=True)
    transcript = Column(JSONB, default=list)               # [{role, text, ts}]
    summary = Column(Text)


class Gap(Base):
    __tablename__ = "gaps"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    concept = Column(String, nullable=False)
    misconception = Column(Text)
    correct_idea = Column(Text)
    status = Column(String, default="open")                # open|reviewing|closed
    next_review_at = Column(DateTime(timezone=True), nullable=True)  # 1,3,7-day spacing
    source_session_id = Column(UUID(as_uuid=True), ForeignKey("sessions.id"))
    created_at = Column(DateTime(timezone=True), default=utcnow)


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    topic = Column(String)
    questions = Column(JSONB, default=list)
    answers = Column(JSONB, default=list)
    score = Column(Float)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class Sprint(Base):
    __tablename__ = "sprints"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    planned_minutes = Column(Integer, default=25)
    completed_minutes = Column(Integer, default=0)
    check_ins = Column(JSONB, default=list)                # [{ts, note}]
    status = Column(String, default="planned")             # planned|running|done|stopped
    created_at = Column(DateTime(timezone=True), default=utcnow)


class Nudge(Base):
    __tablename__ = "nudges"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    scheduled_at = Column(DateTime(timezone=True), nullable=False)
    message = Column(Text)
    channel = Column(String, default="push")
    outcome = Column(String, default="pending")            # pending|sent|ack|missed
    created_at = Column(DateTime(timezone=True), default=utcnow)


engine = create_async_engine(settings.database_url, echo=False)
SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def get_db():
    async with SessionLocal() as s:
        yield s
