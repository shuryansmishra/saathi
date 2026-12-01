"""Tests for Saathi Voice Pipeline and interruption logic."""

import pytest
import numpy as np
from src.vad import SileroVADDetector
from src.smart_turn import SmartTurnDetector
from src.language_id import detect_language
from src.barge_in import BargeInController


def test_language_detection():
    # Hindi Devanagari
    assert detect_language("नमस्ते आप कैसे हैं") == "hi"
    # Gujarati
    assert detect_language("નમસ્તે તમે કેમ છો") == "gu"
    # English
    assert detect_language("Teach me photosynthesis") == "en"
    # Hinglish
    assert detect_language("bhai yeh kaise solve hoga") == "hinglish"


def test_vad_silence_detection():
    vad = SileroVADDetector(threshold=0.5)
    silence = np.zeros(1600, dtype=np.float32)
    assert vad.process_chunk(silence) is False


def test_barge_in_logic():
    controller = BargeInController(ai_interrupt_opt_in=False)
    controller.is_ai_speaking = True
    assert controller.can_ai_interrupt(error_severity=0.9) is False

    # When opt-in is enabled
    opt_in_controller = BargeInController(ai_interrupt_opt_in=True)
    assert opt_in_controller.can_ai_interrupt(error_severity=0.8) is True
    assert opt_in_controller.can_ai_interrupt(error_severity=0.4) is False
