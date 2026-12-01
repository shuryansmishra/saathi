"""LiveKit agent worker entrypoint."""

import asyncio
from .config import agent_settings
from .pipeline import SaathiVoicePipeline


async def main():
    print("=" * 50)
    print("Starting Saathi Real-Time Voice Agent Worker")
    print(f"Connecting to LiveKit SFU: {agent_settings.livekit_url}")
    print(f"ASR Provider: {agent_settings.asr_provider} (Fallback: {agent_settings.asr_fallback_url})")
    print(f"TTS Provider: {agent_settings.tts_provider} (Fallback: {agent_settings.tts_fallback_url})")
    print("=" * 50)

    # In production, this binds to livekit.agents.Worker
    # Mock loop for standalone service operation
    pipeline = SaathiVoicePipeline(room_id="demo-room", student_id="student-1")
    print("Voice pipeline initialized successfully. Waiting for student connections...")

    try:
        while True:
            await asyncio.sleep(3600)
    except (asyncio.CancelledError, KeyboardInterrupt):
        print("Shutting down Saathi Voice Agent Worker...")


if __name__ == "__main__":
    asyncio.run(main())
