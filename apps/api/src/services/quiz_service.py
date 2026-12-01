"""Quiz generation service using active recall."""

import json
from typing import Any
import anthropic

from ..config import settings


async def generate_spaced_quiz(
    concept: str,
    misconception: str | None = None,
    language: str = "en",
) -> list[dict[str, Any]]:
    """Generate active recall questions tailored to an Indian student's learning style."""
    if not settings.anthropic_api_key or settings.anthropic_api_key.startswith("your-"):
        return [
            {
                "question": f"In your own words, explain how {concept} works in everyday life.",
                "type": "teach_back",
                "hint": "Think of a simple daily analogy.",
            },
            {
                "question": f"Why is {misconception or 'this concept'} important?",
                "type": "conceptual",
                "hint": "Focus on the primary mechanism.",
            },
        ]

    client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
    prompt = f"""Generate 2 active recall questions for an Indian student studying '{concept}'.
Target misconception to test: {misconception or 'None identified'}
Language: {language}

Follow ADHD-friendly guidelines:
1. One concept at a time.
2. Relatable Indian daily life context.
3. Conversational and encouraging tone.

Return a JSON array of objects with keys: "question", "type" ('teach_back' or 'conceptual'), "hint".
"""
    try:
        response = await client.messages.create(
            model="claude-3-5-haiku-20241022",
            max_tokens=500,
            messages=[{"role": "user", "content": prompt}],
        )
        content = response.content[0].text
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()
        return json.loads(content)
    except Exception:
        return [
            {
                "question": f"Can you teach me the core idea behind {concept}?",
                "type": "teach_back",
                "hint": "Take your time, there's no rush.",
            }
        ]
