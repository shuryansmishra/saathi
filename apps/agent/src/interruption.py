"""Tutor-initiated interruption: lightweight teach-back checker.

Runs on the student's streaming transcript. Compares against the reference
idea; if a clear error appears, we flag it and the pipeline speaks a short
"hold on, check that part" at the next natural micro-pause. Product rules:
never mid-word, at most once every few turns.
"""
from __future__ import annotations
import time


class InterruptionChecker:
    def __init__(self, min_gap_seconds: float = 20.0):
        self.min_gap_seconds = min_gap_seconds
        self._last_interrupt = 0.0
        self._armed = {}   # topic -> reference idea

    def arm(self, topic: str, reference: str):
        self._armed[topic] = reference.lower()

    def check(self, topic: str, student_text: str):
        """Return a short correction cue if a real error is detected, else None."""
        ref = self._armed.get(topic)
        if not ref:
            return None
        now = time.time()
        if now - self._last_interrupt < self.min_gap_seconds:
            return None
        text = student_text.lower()
        # Demo-grade rules; swap for the LoRA gap detector (ml/notebooks/01)
        # or a Claude call in production.
        error_cues = {
            "photosynthesis": [
                ("plant eat soil", "plants do not eat soil, they make food from sunlight"),
                ("soil gives energy", "the energy comes from sunlight, not the soil"),
            ],
        }
        for wrong, cue in error_cues.get(topic, []):
            if wrong in text:
                self._last_interrupt = now
                return cue
        return None

    def disarm(self, topic: str):
        self._armed.pop(topic, None)
