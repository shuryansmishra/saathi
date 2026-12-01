"""Gap detection and spaced repetition calculation (SM-2 variant)."""

from datetime import datetime, timedelta, timezone
from typing import Any
import anthropic

from ..config import settings


def calculate_next_review(times_reviewed: int) -> datetime:
    """Calculate next review timestamp based on review count (1, 3, 7, 14, 30 days)."""
    intervals = [1, 3, 7, 14, 30]
    days = intervals[min(times_reviewed, len(intervals) - 1)]
    return datetime.now(timezone.utc) + timedelta(days=days)


async def evaluate_student_explanation(
    topic: str,
    reference_answer: str,
    student_explanation: str,
    language: str = "en",
) -> dict[str, Any]:
    """Evaluate a student's teach-back explanation using Claude.
    Returns:
    {
        "has_gap": bool,
        "concept": str,
        "misconception": str | None,
        "correct_explanation": str,
        "teach_back_score": float (0.0 to 1.0),
        "feedback": str
    }
    """
    if not settings.anthropic_api_key or settings.anthropic_api_key.startswith("your-"):
        # Fallback heuristic / rule-based for dev/offline testing
        return {
            "has_gap": False,
            "concept": topic,
            "misconception": None,
            "correct_explanation": reference_answer,
            "teach_back_score": 0.85,
            "feedback": f"Great job explaining {topic}! Keep up the curiosity.",
        }

    client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)
    prompt = f"""You are Saathi's pedagogical gap evaluator for Indian students.
Analyze this student's explanation against the reference concept.

Topic: {topic}
Reference Concept: {reference_answer}
Student's Spoken Explanation: {student_explanation}
Language/Code-mix: {language}

Output JSON with keys:
- has_gap (boolean): true if student missed a fundamental concept or holds a misconception
- concept (string): the exact core concept name
- misconception (string or null): what specific part the student misunderstood (null if none)
- correct_explanation (string): simple, gentle 1-2 sentence clarification in {language}
- teach_back_score (float between 0.0 and 1.0): understanding score
- feedback (string): warm, supportive growth-mindset feedback (no shame, no guilt)
"""
    response = await client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=600,
        messages=[{"role": "user", "content": prompt}],
    )
    import json
    content = response.content[0].text
    try:
        # extract json substring if markdown blocks present
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()
        return json.loads(content)
    except Exception:
        return {
            "has_gap": True,
            "concept": topic,
            "misconception": "Minor gap in core mechanics",
            "correct_explanation": reference_answer,
            "teach_back_score": 0.6,
            "feedback": "You understood the big picture! Let's clarify one small step together.",
        }
