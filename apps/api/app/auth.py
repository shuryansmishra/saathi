from authlib.integrations.starlette_client import OAuth
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from starlette.config import Config
from .config import settings
import uuid

config = Config(environ={
    "GOOGLE_CLIENT_ID": settings.google_client_id,
    "GOOGLE_CLIENT_SECRET": settings.google_client_secret,
})
oauth = OAuth(config)
oauth.register(
    name="google",
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile"},
)

security = HTTPBearer(auto_error=False)
ALGO = "HS256"


def make_token(user_id: uuid.UUID) -> str:
    return jwt.encode({"sub": str(user_id)}, settings.jwt_secret, algorithm=ALGO)


def current_user(creds: HTTPAuthorizationCredentials = Depends(security)) -> uuid.UUID:
    if not creds:
        raise HTTPException(401, "missing token")
    try:
        payload = jwt.decode(creds.credentials, settings.jwt_secret, algorithms=[ALGO])
        return uuid.UUID(payload["sub"])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(401, "invalid token")
