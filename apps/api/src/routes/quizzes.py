"""Quiz routes."""

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_db
from ..models.user import User
from ..models.quiz import QuizAttempt
from ..auth.middleware import get_current_user

router = APIRouter()


class QuizRequest(BaseModel):
    gap_id: str | None = None
    topic: str | None = None


class QuizAttemptRequest(BaseModel):
    quiz_id: str | None = None
    question: str
    student_answer: str


@router.post("/generate")
async def generate_quiz(
    body: QuizRequest,
    user: User = Depends(get_current_user),
):
    """Generate a quiz from gaps or a topic."""
    return {
        "questions": [
            {"q": f"Explain {body.topic or 'this concept'} in your own words.", "type": "teach_back"},
            {"q": f"What is the main idea of {body.topic or 'this concept'}?", "type": "recall"},
        ]
    }


@router.post("/attempt")
async def submit_attempt(
    body: QuizAttemptRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit a quiz attempt."""
    attempt = QuizAttempt(
        user_id=user.id,
        question=body.question,
        student_answer=body.student_answer,
    )
    db.add(attempt)
    await db.commit()
    return {"id": str(attempt.id), "status": "recorded"}
