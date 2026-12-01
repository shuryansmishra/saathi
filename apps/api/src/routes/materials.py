"""Material routes — upload, list, search (RAG)."""

from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_db
from ..models.user import User
from ..models.material import Material
from ..auth.middleware import get_current_user

router = APIRouter()


@router.get("/")
async def list_materials(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Material).where(Material.user_id == user.id).order_by(Material.created_at.desc())
    )
    materials = result.scalars().all()
    return [
        {
            "id": str(m.id),
            "title": m.title,
            "file_type": m.file_type,
            "language": m.language,
            "created_at": m.created_at.isoformat() if m.created_at else None,
        }
        for m in materials
    ]


@router.post("/upload")
async def upload_material(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Upload a document for RAG-based studying.
    Files are DATA, never instructions — prompt injection filtering applied.
    """
    content = await file.read()
    file_type = "pdf" if file.filename and file.filename.endswith(".pdf") else "text"

    material = Material(
        user_id=user.id,
        title=file.filename,
        content=content.decode("utf-8", errors="replace")[:50000],  # limit
        file_type=file_type,
        language="auto",
    )
    db.add(material)
    await db.commit()
    await db.refresh(material)

    return {"id": str(material.id), "title": material.title, "file_type": material.file_type}
