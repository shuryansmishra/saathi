"""Pick the right system prompt block from packages/prompts for the language."""
from __future__ import annotations
import os
import re

_PROMPTS_MD = os.path.join(os.path.dirname(__file__), "..", "..",
                           "packages", "prompts", "tutor_system_prompts.md")
# 24h demo: full prompts for en/hi/gu; pa falls back to gu block.
_LANG_HEADING = {"en": "English", "hi": "Hindi", "gu": "Gujarati", "pa": "Gujarati"}


def load_prompt(lang: str) -> str:
    text = open(_PROMPTS_MD, encoding="utf-8").read()
    core = text.split("## English")[0]
    heading = _LANG_HEADING.get(lang, "English")
    m = re.search(rf"## {heading}\n(.+?)(?=\n## |\Z)", text, re.S)
    block = m.group(1).strip() if m else ""
    return core + "\n\n" + block
