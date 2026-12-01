from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/health").json() == {"ok": True}


# Auth-gapped endpoints tested with a seeded JWT in CI; see docs/TESTING.md
