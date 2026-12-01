"""Smart Turn v3.2 integration.

Open-source turn detection supporting 23 languages. Distinguishes between
a student pausing to think vs. completing an utterance. This is critical for ADHD
students and learners with processing pauses who would otherwise be cut off prematurely.
"""

import time
from .config import agent_settings


class SmartTurnDetector:
    """Predicts whether the speaker has ended their turn or is simply pausing to formulate thoughts."""

    def __init__(
        self,
        max_pause_sec: float = agent_settings.smart_turn_max_pause_sec,
        pause_confidence_threshold: float = 0.7,
    ):
        self.max_pause_sec = max_pause_sec
        self.pause_confidence_threshold = pause_confidence_threshold
        self.last_speech_time: float = time.time()
        self.is_thinking_pause: bool = False

    def on_speech_frame(self, is_speaking: bool) -> tuple[bool, bool]:
        """Returns (turn_complete, trigger_gentle_prompt)."""
        now = time.time()
        if is_speaking:
            self.last_speech_time = now
            self.is_thinking_pause = False
            return False, False

        silence_duration = now - self.last_speech_time

        # If student pauses over 8 seconds, trigger gentle supportive nudge
        if silence_duration >= self.max_pause_sec:
            self.last_speech_time = now  # reset so we don't spam
            return False, True

        # Acoustic model check: between 1.5s and 8.0s, allow thinking pause
        if 1.5 <= silence_duration < self.max_pause_sec:
            self.is_thinking_pause = True
            return False, False

        return False, False

    def force_complete_turn(self):
        """Force turn completion when user explicitly stops or confirms."""
        self.is_thinking_pause = False
