"""Claude LLM tutor agent with function / tool calling support."""

import json
from typing import Any, AsyncGenerator
import anthropic

from .config import agent_settings
from packages.prompts.system import SYSTEM_PROMPT
from packages.tools.schemas import SAATHI_TOOLS


class TutorLLMAgent:
    def __init__(self):
        self.api_key = agent_settings.anthropic_api_key
        self.client = anthropic.AsyncAnthropic(api_key=self.api_key) if self.api_key else None
        self.messages: list[dict[str, Any]] = []

    async def stream_response(
        self,
        user_utterance: str,
        student_language: str = "hi",
    ) -> AsyncGenerator[dict[str, Any], None]:
        """Stream conversational response or yield tool calls.
        Yields: {"type": "text_delta", "text": "..."} or {"type": "tool_call", "name": "...", "args": {...}}
        """
        self.messages.append({"role": "user", "content": user_utterance})

        if not self.client or self.api_key.startswith("your-"):
            # Mock generator for local dev/testing
            yield {"type": "text_delta", "text": f"Bahut badhiya! Photosynthesis me sunlight aur chlorophyll ka role zaroori hota hai."}
            return

        try:
            async with self.client.messages.stream(
                model="claude-3-5-sonnet-20241022",
                max_tokens=300,
                system=SYSTEM_PROMPT,
                messages=self.messages,
                tools=SAATHI_TOOLS,
            ) as stream:
                async for event in stream:
                    if event.type == "text":
                        yield {"type": "text_delta", "text": event.text}
                    elif event.type == "tool_use":
                        yield {
                            "type": "tool_call",
                            "name": event.name,
                            "args": event.input,
                        }
        except Exception as e:
            yield {"type": "text_delta", "text": "Ek baar fir se batao, main sun raha hoon."}
