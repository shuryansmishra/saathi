"""Saathi Voice Agent configuration."""

from pydantic_settings import BaseSettings


class AgentSettings(BaseSettings):
    # ── LiveKit ──
    livekit_url: str = "ws://localhost:7880"
    livekit_api_key: str = "devkey"
    livekit_api_secret: str = "devsecret"

    # ── LLM ──
    anthropic_api_key: str = ""
    sarvam_api_key: str = ""

    # ── Speech ──
    asr_provider: str = "indic-conformer"
    asr_fallback_url: str = "https://api.ai4bharat.org/asr/v1"
    tts_provider: str = "indic-parler"
    tts_fallback_url: str = "https://api.ai4bharat.org/tts/v1"

    # ── Voice pipeline thresholds ──
    vad_threshold: float = 0.5
    smart_turn_max_pause_sec: float = 8.0  # gentle prompt after 8s silence
    barge_in_cancel_ms: int = 300
    ai_interrupt_opt_in_default: bool = False

    # ── Backend API ──
    api_base_url: str = "http://localhost:8000"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


agent_settings = AgentSettings()
