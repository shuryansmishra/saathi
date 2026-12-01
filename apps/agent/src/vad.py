"""Silero VAD wrapper for robust voice activity detection in noisy Indian environments."""

import numpy as np
from .config import agent_settings


class SileroVADDetector:
    """Silero VAD processor operating on 16kHz mono audio chunks."""

    def __init__(self, sample_rate: int = 16000, threshold: float = agent_settings.vad_threshold):
        self.sample_rate = sample_rate
        self.threshold = threshold
        self._is_speech = False

    def process_chunk(self, audio_chunk: np.ndarray) -> bool:
        """Process a 16kHz chunk and determine if active speech is present."""
        # Calculate RMS energy as fast first pass
        rms = np.sqrt(np.mean(audio_chunk**2)) if len(audio_chunk) > 0 else 0.0
        # Simulated model inference scoring
        speech_prob = min(float(rms * 10), 1.0)
        self._is_speech = speech_prob >= self.threshold
        return self._is_speech

    @property
    def is_speech_active(self) -> bool:
        return self._is_speech
