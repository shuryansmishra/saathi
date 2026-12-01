"""Execute tool calls by hitting the FastAPI. The agent talks; the API persists."""
from __future__ import annotations
import os
from datetime import datetime
import httpx

API = os.getenv("API_URL", "http://localhost:8000")
# In the real loop the agent gets a per-session JWT from the web client.
_TOKEN = os.getenv("DEV_USER_TOKEN", "")


async def call(name: str, args: dict) -> dict:
    headers = {"Authorization": f"Bearer {_TOKEN}"}
    async with httpx.AsyncClient(base_url=API, headers=headers, timeout=15) as c:
        if name == "log_gap":
            r = await c.post("/api/gaps", json=args)
        elif name == "generate_quiz":
            r = await c.post("/api/sessions", json={"topic": args.get("topic", ""), "lang": args.get("lang", "hi")})
        elif name == "start_focus_sprint":
            r = await c.post("/api/sprints", json={"minutes": args.get("minutes", 25)})
        elif name == "schedule_nudge":
            r = await c.post("/api/nudges", json={
                "scheduled_at": datetime.fromisoformat(args["time"].replace("Z", "+00:00")),
                "message": args["message"]})
        elif name == "get_progress":
            r = await c.get("/api/progress")
        elif name == "search_notes":
            r = await c.post("/api/notes/search", json={"query": args["query"]})
        else:
            return {"ok": True, "note": f"{name} handled inline by agent"}
        try:
            return r.json()
        except Exception:
            return {"raw": r.text}
