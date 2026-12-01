"""ML Self-Improving Feedback and Dataset Collection routes.

Connects the active Saathi web application to Google Colab for continuous
agentic reinforcement learning and QLoRA fine-tuning.
"""

import json
import os
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from pydantic import BaseModel

from ..models.user import User
from ..auth.middleware import get_current_user

router = APIRouter()

FEEDBACK_FILE = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../../../ml/data/self_improving_feedback.jsonl")
)
SYNTHETIC_DATA_FILE = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../../../ml/data/synthetic_gaps.jsonl")
)


class FeedbackItem(BaseModel):
    topic: str
    student_explanation: str
    explanation_style_used: str  # Analogy, Step-by-Step, Visual, Storytelling, Formal
    teach_back_score: float      # 0.0 to 1.0
    gap_detected: bool
    student_confirmed_helpful: bool
    language: str = "hi"


@router.post("/feedback")
async def record_feedback(
    item: FeedbackItem,
    user: User = Depends(get_current_user),
):
    """Log an interaction outcome to continuously train and self-improve Saathi."""
    os.makedirs(os.path.dirname(FEEDBACK_FILE), exist_ok=True)
    entry = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "user_id_hash": str(hash(str(user.id)))[:12],  # Anonymized student hash
        "topic": item.topic,
        "student_explanation": item.student_explanation,
        "explanation_style": item.explanation_style_used,
        "teach_back_score": item.teach_back_score,
        "gap_detected": item.gap_detected,
        "helpful": item.student_confirmed_helpful,
        "language": item.language,
    }
    with open(FEEDBACK_FILE, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")

    # Reward formula: teach-back score delta + student affirmation (NEVER time in app)
    reward = (item.teach_back_score * 0.7) + (0.3 if item.student_confirmed_helpful else 0.0)

    return {
        "status": "recorded",
        "reward": round(reward, 3),
        "message": "Feedback ingested into self-improving ML pipeline.",
    }


@router.get("/export-training-data")
async def export_training_data():
    """Export all anonymized feedback pairs ready for fine-tuning in Colab."""
    records = []

    # 1. Load baseline curated synthetic gap dataset
    if os.path.exists(SYNTHETIC_DATA_FILE):
        with open(SYNTHETIC_DATA_FILE, "r", encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    try:
                        records.append(json.loads(line))
                    except Exception:
                        pass

    # 2. Append live runtime student feedback
    if os.path.exists(FEEDBACK_FILE):
        with open(FEEDBACK_FILE, "r", encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    try:
                        records.append(json.loads(line))
                    except Exception:
                        pass

    return {"samples": len(records), "data": records}


COLAB_NOTEBOOK_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../../../ml/notebooks/05_saathi_colab_self_improving_agent.ipynb")
)


@router.get("/download-notebook")
async def download_colab_notebook():
    """Download the complete self-improving Colab notebook file."""
    if os.path.exists(COLAB_NOTEBOOK_PATH):
        return FileResponse(
            path=COLAB_NOTEBOOK_PATH,
            filename="05_saathi_colab_self_improving_agent.ipynb",
            media_type="application/x-ipynb+json",
        )
    return {"error": "Notebook file not found"}
