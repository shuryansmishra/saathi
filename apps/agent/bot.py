"""Saathi Voice & Tutoring Agent - Powered directly by Google Gemini API."""
from __future__ import annotations
import os
import sys
import io
import wave
import json
import base64
import asyncio
from dotenv import load_dotenv
from loguru import logger
import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai

sys.path.insert(0, os.path.dirname(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "packages"))
from prompts_loader import load_prompt

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

MODEL_NAME = os.getenv("TUTOR_MODEL", "gemini-3.5-flash-lite")

app = FastAPI(title="Saathi Agent")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GREETINGS = {
    "hi": "नमस्ते! मैं साथी हूँ — आपकी पढ़ाई का दोस्त। आज आप क्या पढ़ना चाहते हैं?",
    "en": "Hello! I am Saathi — your study buddy. What would you like to explore today?",
    "gu": "નમસ્તે! હું સાથી છું — તમારો અભ્યાસ મિત્ર. આજે તમે શું શીખવા માંગો છો?",
    "pa": "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਸਾਥੀ ਹਾਂ। ਅੱਜ ਤੁਸੀਂ ਕੀ ਪੜ੍ਹਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
    "ta": "வணக்கம்! நான் சாதி. இன்று நீங்கள் என்ன படிக்க விரும்புகிறீர்கள்?",
    "te": "నమస్కారం! నేను సాథి. ఈ రోజు మీరు ఏమి చదవాలనుకుంటున్నారు?",
}

@app.get("/health")
async def health():
    return {"status": "ok", "model": MODEL_NAME}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    lang = websocket.query_params.get("lang", "hi")
    logger.info(f"Client connected with lang={lang}")

    try:
        system_instruction = load_prompt(lang)
    except Exception as e:
        logger.warning(f"Could not load prompt for {lang}: {e}")
        system_instruction = "You are Saathi, a warm and encouraging AI study buddy."

    system_instruction += (
        "\n\nRules:"
        "\n- IMPORTANT: Speak ONLY when the student has said something. Do NOT generate hypothetical conversations."
        "\n- Teach in bite-sized conversational turns (~30 seconds max)."
        "\n- Always follow up with ONE gentle question to encourage the student to explain back."
        "\n- If the student makes a misconception or wrong idea (e.g. 'plants eat soil' in photosynthesis), gently clarify it with daily analogies without scolding."
        "\n- If requested to write notes or explain formulas/steps, you may include an optional JSON block at the very end like:"
        "\n```json\n{\"canvas\": {\"title\": \"Title\", \"type\": \"steps\", \"content\": \"Step 1...\"}}\n```"
    )

    try:
        model = genai.GenerativeModel(MODEL_NAME, system_instruction=system_instruction)
        chat = model.start_chat(history=[])
    except Exception as e:
        logger.error(f"Failed with {MODEL_NAME}: {e}, using fallback")
        model = genai.GenerativeModel("gemini-1.5-flash", system_instruction=system_instruction)
        chat = model.start_chat(history=[])

    # Send initial greeting once
    greeting_text = GREETINGS.get(lang, GREETINGS["hi"])
    await websocket.send_json({
        "type": "transcript",
        "role": "saathi",
        "text": greeting_text
    })

    try:
        while True:
            message = await websocket.receive()
            if message.get("type") == "websocket.disconnect":
                break

            # 1. Text Message (from student speaking or typing)
            if "text" in message and message["text"]:
                raw = message["text"]
                user_text = ""
                audio_b64 = None

                try:
                    parsed = json.loads(raw)
                    if isinstance(parsed, dict):
                        if parsed.get("type") == "audio_blob":
                            audio_b64 = parsed.get("data")
                        else:
                            user_text = parsed.get("text") or parsed.get("message") or ""
                    else:
                        user_text = str(parsed)
                except Exception:
                    user_text = raw

                # Process Audio Blob from user
                if audio_b64:
                    try:
                        audio_bytes = base64.b64decode(audio_b64)
                        mime_type = parsed.get("mimeType", "audio/webm") if isinstance(parsed, dict) else "audio/webm"
                        clean_mime = mime_type.split(";")[0].strip()
                        logger.info(f"Received user audio recording ({len(audio_bytes)} bytes, {clean_mime})")

                        audio_part = {"mime_type": clean_mime, "data": audio_bytes}
                        audio_prompt = (
                            f"You are Saathi, an Indian AI study buddy speaking with a student in {lang} or Hinglish.\n"
                            "Listen carefully to this audio recording.\n"
                            "Format your response EXACTLY as:\n"
                            "STUDENT: <transcription of what the student said in Hindi/English/Hinglish>\n"
                            "SAATHI: <warm, concise 1-2 sentence response explaining simply or correcting a misconception gently, followed by ONE check question>\n"
                        )

                        res = await asyncio.to_thread(chat.send_message, [audio_part, audio_prompt])
                        full_text = res.text
                        student_text = ""
                        saathi_text = full_text

                        for line in full_text.splitlines():
                            line_clean = line.strip()
                            if line_clean.startswith("STUDENT:") or line_clean.startswith("**STUDENT:**"):
                                student_text = line_clean.split(":", 1)[1].strip().strip('"*')
                            elif line_clean.startswith("SAATHI:") or line_clean.startswith("**SAATHI:**"):
                                saathi_text = line_clean.split(":", 1)[1].strip().strip('"*')

                        if student_text:
                            await websocket.send_json({
                                "type": "transcript",
                                "role": "student",
                                "text": student_text
                            })

                        # Extract any canvas json if present
                        card_data = None
                        if "```json" in saathi_text:
                            parts = saathi_text.split("```json")
                            clean_saathi = parts[0].strip()
                            try:
                                json_str = parts[1].split("```")[0].strip()
                                card_json = json.loads(json_str)
                                if "canvas" in card_json:
                                    card_data = card_json["canvas"]
                            except Exception:
                                pass
                            if clean_saathi:
                                saathi_text = clean_saathi

                        await websocket.send_json({
                            "type": "transcript",
                            "role": "saathi",
                            "text": saathi_text
                        })

                        if card_data:
                            await websocket.send_json({
                                "type": "canvas",
                                "card": card_data
                            })
                    except Exception as e:
                        logger.error(f"Error processing audio recording: {e}")
                        await websocket.send_json({
                            "type": "transcript",
                            "role": "saathi",
                            "text": "माफ़ कीजिए, आपकी आवाज़ साफ़ नहीं आई। क्या आप दोबारा बोलेंगे या लिखकर बताएंगे?"
                        })
                    continue

                # Process Text from student
                if user_text.strip():
                    user_text = user_text.strip()
                    logger.info(f"Student: {user_text}")

                    await websocket.send_json({
                        "type": "transcript",
                        "role": "student",
                        "text": user_text
                    })

                    try:
                        res = await asyncio.to_thread(chat.send_message, user_text)
                        reply = res.text

                        card_data = None
                        if "```json" in reply:
                            parts = reply.split("```json")
                            clean_reply = parts[0].strip()
                            try:
                                json_str = parts[1].split("```")[0].strip()
                                card_json = json.loads(json_str)
                                if "canvas" in card_json:
                                    card_data = card_json["canvas"]
                            except Exception:
                                pass
                            if clean_reply:
                                reply = clean_reply

                        await websocket.send_json({
                            "type": "transcript",
                            "role": "saathi",
                            "text": reply
                        })

                        if card_data:
                            await websocket.send_json({
                                "type": "canvas",
                                "card": card_data
                            })
                    except Exception as e:
                        logger.error(f"Gemini error: {e}")
                        await websocket.send_json({
                            "type": "transcript",
                            "role": "saathi",
                            "text": "माफ़ कीजिए, एक बार फिर बोलिए।"
                        })

    except WebSocketDisconnect:
        logger.info("Client disconnected cleanly")
    except Exception as e:
        logger.error(f"WebSocket session ended: {e}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=7860)
