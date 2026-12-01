import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .db import engine, Base
from .routers import router
from .routers_auth import router as auth_router

structlog.configure(processors=[structlog.processors.TimeStamper(fmt="iso"),
                                structlog.dev.ConsoleRenderer()])


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)   # Alembic replaces this
    except Exception as e:
        structlog.get_logger().warning("db_startup_skipped", error=str(e))
    yield


app = FastAPI(title="Saathi API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(auth_router)
app.include_router(router)


@app.get("/health")
async def health():
    return {"ok": True}
