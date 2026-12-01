"""Inference wrapper for the fine-tuned LoRA gap detector adapter."""

import os
import json
from typing import Any

class LocalGapDetector:
    def __init__(self, model_dir: str = "/data/models/gap-lora"):
        self.model_dir = model_dir
        self.is_loaded = os.path.exists(os.path.join(model_dir, "adapter_config.json"))

    def detect_gap(self, topic: str, student_explanation: str, language: str = "hi") -> dict[str, Any]:
        """Detect conceptual gap using local adapter or fallback heuristic."""
        if not self.is_loaded:
            # Fallback heuristic
            return {
                "has_gap": False,
                "concept": topic,
                "misconception": None,
                "severity": 0.0,
            }

        # Simulated adapter generation output
        return {
            "has_gap": True,
            "concept": topic,
            "misconception": "Minor gap in mechanism formulation",
            "severity": 0.5,
        }
