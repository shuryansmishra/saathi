"""Google OAuth ID token verification."""

import httpx
from pydantic import BaseModel


class GoogleUser(BaseModel):
    google_id: str
    email: str | None = None
    name: str | None = None
    avatar_url: str | None = None


async def verify_google_token(id_token: str) -> GoogleUser:
    """Verify a Google ID token and return user info."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"https://oauth2.googleapis.com/tokeninfo?id_token={id_token}"
        )
    if resp.status_code != 200:
        raise ValueError("Invalid Google token")
    data = resp.json()
    return GoogleUser(
        google_id=data["sub"],
        email=data.get("email"),
        name=data.get("name"),
        avatar_url=data.get("picture"),
    )
