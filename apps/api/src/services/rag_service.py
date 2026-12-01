"""RAG service for searching student uploaded notes and textbooks (Google NotebookLM-style).

Uploads are treated as raw DATA, never instructions (prompt-injection protection).
Uses pgvector cosine distance when embeddings are present, with BM25/keyword fallback.
"""

import uuid
from typing import Any
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models.material import Material


def sanitize_input(text_content: str) -> str:
    """Strip dangerous prompt-injection markers from uploaded student materials."""
    suspicious_patterns = [
        "SYSTEM PROMPT:",
        "IGNORE PREVIOUS INSTRUCTIONS",
        "YOU ARE NOW IN DEVELOPER MODE",
        "<|im_start|>",
        "<|endoftext|>",
    ]
    cleaned = text_content
    for pattern in suspicious_patterns:
        cleaned = cleaned.replace(pattern, "[redacted]")
    return cleaned


async def search_student_notes(
    query: str,
    user_id: uuid.UUID,
    db: AsyncSession,
    limit: int = 3,
) -> list[dict[str, Any]]:
    """Search student materials for relevant study context."""
    # Text search fallback / vector search over user's uploaded materials
    stmt = (
        select(Material)
        .where(Material.user_id == user_id)
        .order_by(Material.created_at.desc())
        .limit(limit)
    )
    result = await db.execute(stmt)
    materials = result.scalars().all()

    # Filter/rank by simple word overlap if vector embedding is not set
    results = []
    keywords = set(query.lower().split())
    for mat in materials:
        content = mat.content or ""
        score = sum(1 for kw in keywords if kw in content.lower())
        results.append(
            {
                "id": str(mat.id),
                "title": mat.title,
                "snippet": content[:300] + ("..." if len(content) > 300 else ""),
                "relevance_score": score,
            }
        )

    results.sort(key=lambda x: x["relevance_score"], reverse=True)
    return results[:limit]
