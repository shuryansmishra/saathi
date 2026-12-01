"""Two-way interruption controller (Barge-in).

1. Student interrupts AI:
   - Always enabled.
   - When VAD detects student speech while AI is speaking:
     Instantly cancel TTS playback, cancel LLM streaming, and flush audio buffers.
   - Latency target: under 300ms.

2. AI interrupts Student (Product rule):
   - Strictly OPT-IN by student ("tell me if I make a mistake").
   - When student explains, if a clear conceptual error is detected at a micro-pause,
     gently say: "Ek second, let's check that part..."
   - Limited to at most once every few turns to prevent frustration.
"""

import time
import asyncio
from typing import Callable, Awaitable


class BargeInController:
    def __init__(self, ai_interrupt_opt_in: bool = False):
        self.ai_interrupt_opt_in = ai_interrupt_opt_in
        self.is_ai_speaking = False
        self.is_student_speaking = False
        self.turns_since_last_ai_interrupt = 5
        self.cancel_callback: Callable[[], Awaitable[None]] | None = None

    def set_cancel_callback(self, cb: Callable[[], Awaitable[None]]):
        self.cancel_callback = cb

    async def on_student_speech_detected(self):
        """Called when student starts speaking."""
        self.is_student_speaking = True
        # If AI is speaking, interrupt AI immediately (student barge-in)
        if self.is_ai_speaking:
            self.is_ai_speaking = False
            if self.cancel_callback:
                await self.cancel_callback()

    def on_student_speech_ended(self):
        self.is_student_speaking = False

    def can_ai_interrupt(self, error_severity: float) -> bool:
        """Check if AI is permitted to gently interrupt the student."""
        if not self.ai_interrupt_opt_in:
            return False
        if error_severity < 0.7:
            return False
        if self.turns_since_last_ai_interrupt < 3:
            return False
        return True

    def record_ai_interrupt(self):
        self.turns_since_last_ai_interrupt = 0

    def increment_turn(self):
        self.turns_since_last_ai_interrupt += 1
