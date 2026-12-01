from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
import httpx

from .auth import oauth, make_token
from .db import get_db, User

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/google/login")
async def google_login(request):
    return await oauth.google.authorize_redirect(request, "/api/auth/google/callback")


@router.get("/google/callback")
async def google_callback(request, db: AsyncSession = Depends(get_db)):
    token = await oauth.google.authorize_access_token(request)
    info = token.get("userinfo")
    if not info:
        raise HTTPException(400, "no userinfo")
    sub = info["sub"]
    user = (await db.execute(select(User).where(User.google_sub == sub))).scalar_one_or_none()
    if not user:
        user = User(google_sub=sub, name=info.get("name"), email=info.get("email"))
        db.add(user)
        await db.commit()
    # minors: if birthdate scope added, require parental_consent before voice
    jwt_token = make_token(user.id)
    return RedirectResponse(f"http://localhost:3000/auth/callback?token={jwt_token}")


class LoginIn(BaseModel):
    id_token: str   # mobile/PWA path: verify Google ID token directly


@router.post("/google/token")
async def google_token(body: LoginIn, db: AsyncSession = Depends(get_db)):
    async with httpx.AsyncClient() as client:
        r = await client.get(
            "https://oauth2.googleapis.com/tokeninfo",
            params={"id_token": body.id_token})
    if r.status_code != 200:
        raise HTTPException(401, "bad google token")
    info = r.json()
    user = (await db.execute(
        select(User).where(User.google_sub == info["sub"]))).scalar_one_or_none()
    if not user:
        user = User(google_sub=info["sub"], name=info.get("name"), email=info.get("email"))
        db.add(user)
        await db.commit()
    return {"token": make_token(user.id), "is_new": user.created_at is None}
