from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    gemini_api_key: str = ""
    anthropic_api_key: str = ""
    tutor_model: str = "gemini-3.5-flash-lite"
    asr_provider: str = "indicconformer"
    asr_api_key: str = ""
    tts_provider: str = "indic_parler"
    tts_api_key: str = ""
    database_url: str = "postgresql+asyncpg://saathi:saathi@localhost:5432/saathi"
    redis_url: str = "redis://localhost:6379/0"
    s3_endpoint: str = "http://localhost:9000"
    s3_bucket: str = "saathi-materials"
    s3_key: str = "saathi"
    s3_secret: str = ""
    google_client_id: str = ""
    google_client_secret: str = ""
    jwt_secret: str = "change-me"
    kms_key_id: str = ""
    transcript_retention_days: int = 90


settings = Settings()  # refuses to start if required vars missing
