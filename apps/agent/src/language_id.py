"""Per-utterance language and code-mixing identification."""

import re

# Unicode block ranges for Indic scripts
INDIC_RANGES = {
    "hi": (0x0900, 0x097F),  # Devanagari (Hindi, Marathi, Sanskrit)
    "gu": (0x0A80, 0x0AFF),  # Gujarati
    "pa": (0x0A00, 0x0A7F),  # Gurmukhi (Punjabi)
    "ta": (0x0B80, 0x0BFF),  # Tamil
    "te": (0x0C00, 0x0C7F),  # Telugu
}

HINGLISH_MARKERS = {
    "kya", "kyun", "kaise", "samjha", "batao", "mujhe", "yeh", "hai",
    "nahi", "karo", "accha", "haan", "theek", "bhai", "yaar", "aur",
}


def detect_language(text: str) -> str:
    """Identify language from text/transcript, recognizing Indic scripts or romanized Hinglish."""
    if not text:
        return "en"

    # Check Indic Unicode blocks
    for char in text:
        cp = ord(char)
        for lang, (start, end) in INDIC_RANGES.items():
            if start <= cp <= end:
                return lang

    # Check for Romanized Hinglish markers
    words = set(re.findall(r"\w+", text.lower()))
    if words.intersection(HINGLISH_MARKERS):
        return "hinglish"

    return "en"
