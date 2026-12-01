"""Saathi API configuration — loaded from environment via pydantic-settings."""

from pathlib import Path
from pydantic_settings import BaseSettings

ROOT_DIR = Path(__file__).resolve().parent.parent.parent.parent
ENV_PATH = ROOT_DIR / ".env"
DEFAULT_DB = f"sqlite+aiosqlite:///{ROOT_DIR}/saathi_dev.db"


class Settings(BaseSettings):
    # ── Database ──
    database_url: str = DEFAULT_DB
    redis_url: str = "redis://localhost:6379/0"

    # ── Auth ──
    google_client_id: str = ""
    google_client_secret: str = ""
    jwt_secret: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    jwt_access_expires_minutes: int = 15
    jwt_refresh_expires_days: int = 7

    # ── LLM ──
    gemini_api_key: str = ""
    anthropic_api_key: str = ""
    sarvam_api_key: str = ""

    # ── Speech ──
    asr_fallback_url: str = "https://api.ai4bharat.org/asr/v1"
    tts_fallback_url: str = "https://api.ai4bharat.org/tts/v1"

    # ── Storage ──
    s3_endpoint: str = "http://localhost:9000"
    s3_access_key: str = "minioadmin"
    s3_secret_key: str = "minioadmin"
    s3_bucket: str = "saathi-storage"

    # ── Encryption ──
    kms_master_key: str = "change-me-in-production"

    # ── Observability ──
    sentry_dsn: str = ""
    otel_exporter_endpoint: str = "http://localhost:4317"

    # ── App ──
    cors_origins: list[str] = ["http://localhost:3000"]
    environment: str = "development"

    model_config = {"env_file": str(ENV_PATH), "env_file_encoding": "utf-8", "extra": "ignore"}


settings = Settings()
