"""Auth routes — Google login, token refresh."""

import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_db
from ..models.user import User
from ..auth.google import verify_google_token
from ..auth.jwt import create_token_pair, decode_token, TokenPair
from ..auth.middleware import get_current_user
from ..services.encryption import generate_key_id

router = APIRouter()


class GoogleLoginRequest(BaseModel):
    id_token: str
    is_minor: bool = False


class UserResponse(BaseModel):
    id: str
    name: str | None
    email: str | None
    preferred_language: str
    is_minor: bool
    consent_given: bool

    class Config:
        from_attributes = True


@router.post("/google", response_model=TokenPair)
async def login_google(body: GoogleLoginRequest, db: AsyncSession = Depends(get_db)):
    """Login or register with a Google ID token."""
    google_user = await verify_google_token(body.id_token)

    result = await db.execute(select(User).where(User.google_id == google_user.google_id))
    user = result.scalar_one_or_none()

    if not user:
        user = User(
            google_id=google_user.google_id,
            name=google_user.name,
            email=google_user.email,
            avatar_url=google_user.avatar_url,
            is_minor=body.is_minor,
            encryption_key_id=generate_key_id(),
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)

    return create_token_pair(user.id)


@router.get("/me", response_model=UserResponse)
async def get_me(user: User = Depends(get_current_user)):
    """Get the current user profile."""
    return UserResponse(
        id=str(user.id),
        name=user.name,
        email=user.email,
        preferred_language=user.preferred_language,
        is_minor=user.is_minor,
        consent_given=user.consent_given,
    )


class RefreshRequest(BaseModel):
    refresh_token: str


@router.post("/refresh", response_model=TokenPair)
async def refresh_token(body: RefreshRequest, db: AsyncSession = Depends(get_db)):
    """Get new tokens from a refresh token."""
    try:
        payload = decode_token(body.refresh_token)
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Not a refresh token")

    user_id = uuid.UUID(payload["sub"])
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return create_token_pair(user.id)
