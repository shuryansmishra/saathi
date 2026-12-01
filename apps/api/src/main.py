"""FastAPI application entry point."""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .db import engine, Base
from .routes import auth, sessions, gaps, materials, quizzes, sprints, privacy, health, speech, ml_feedback


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # Startup: create tables (dev only; use Alembic in prod)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown
    await engine.dispose()


app = FastAPI(
    title="Saathi API",
    description="Voice-first AI study buddy for Indian students",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(health.router, tags=["health"])
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(sessions.router, prefix="/sessions", tags=["sessions"])
app.include_router(gaps.router, prefix="/gaps", tags=["gaps"])
app.include_router(materials.router, prefix="/materials", tags=["materials"])
app.include_router(quizzes.router, prefix="/quizzes", tags=["quizzes"])
app.include_router(sprints.router, prefix="/sprints", tags=["sprints"])
app.include_router(privacy.router, prefix="/privacy", tags=["privacy"])
app.include_router(speech.router, prefix="/speech", tags=["speech"])
app.include_router(ml_feedback.router, prefix="/ml", tags=["ml_feedback"])
