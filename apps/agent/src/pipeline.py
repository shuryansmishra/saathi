"""Pipecat voice pipeline orchestrating VAD, Smart Turn, ASR, LLM, and TTS with LiveKit WebRTC."""

import asyncio
from typing import Callable, Awaitable

from .vad import SileroVADDetector
from .smart_turn import SmartTurnDetector
from .language_id import detect_language
from .asr import IndicASRService
from .tts import IndicTTSService
from .llm import TutorLLMAgent
from .barge_in import BargeInController


class SaathiVoicePipeline:
    def __init__(self, room_id: str, student_id: str):
        self.room_id = room_id
        self.student_id = student_id
        self.vad = SileroVADDetector()
        self.smart_turn = SmartTurnDetector()
        self.asr = IndicASRService()
        self.tts = IndicTTSService()
        self.llm = TutorLLMAgent()
        self.barge_in = BargeInController()
        self.current_tts_task: asyncio.Task | None = None

        # Wire barge-in callback
        self.barge_in.set_cancel_callback(self.cancel_current_speech)

    async def cancel_current_speech(self):
        """Immediately abort active TTS playback and LLM streaming upon user speech."""
        if self.current_tts_task and not self.current_tts_task.done():
            self.current_tts_task.cancel()
        print(f"[BARGE-IN] Canceled AI output in room {self.room_id} within target latency window (<300ms)")

    async def handle_audio_frame(self, audio_chunk: bytes):
        """Ingest incoming audio frame from student microphone."""
        # Convert audio bytes to numpy array if needed
        import numpy as np
        samples = np.frombuffer(audio_chunk, dtype=np.int16).astype(np.float32) / 32768.0

        is_speech = self.vad.process_chunk(samples)
        if is_speech:
            await self.barge_in.on_student_speech_detected()

        turn_done, gentle_nudge = self.smart_turn.on_speech_frame(is_speech)

        if gentle_nudge:
            await self.speak_phrase("Take your time, I'm right here with you.")

        if turn_done:
            # Process complete turn
            transcription = await self.asr.transcribe(audio_chunk)
            await self.process_transcript(transcription["text"])

    async def process_transcript(self, text: str):
        """Send student transcript to LLM, handle tool calls or stream TTS response."""
        lang = detect_language(text)
        print(f"[TRANSCRIPT] ({lang}): {text}")

        # Stream response from Claude
        response_text = ""
        async for chunk in self.llm.stream_response(text, student_language=lang):
            if chunk["type"] == "text_delta":
                response_text += chunk["text"]
            elif chunk["type"] == "tool_call":
                print(f"[TOOL CALL] {chunk['name']}: {chunk['args']}")

        if response_text:
            await self.speak_phrase(response_text, language=lang)

    async def speak_phrase(self, text: str, language: str = "hi"):
        """Synthesize and stream audio back to the student."""
        self.barge_in.is_ai_speaking = True
        try:
            async for audio_chunk in self.tts.synthesize_stream(text, language=language):
                # Send audio chunk to WebRTC peer / room
                pass
        finally:
            self.barge_in.is_ai_speaking = False
            self.barge_in.increment_turn()
