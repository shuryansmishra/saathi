# 🏗️ Saathi Architectural Specification

## High-Level Topology

```mermaid
graph TD
    User["Student (Browser / Android PWA)"] -->|WebRTC Audio / DataChannel| LiveKit["LiveKit SFU (WebRTC Server)"]
    User -->|HTTPS / NextAuth| Web["Next.js 15 PWA"]
    
    LiveKit -->|Audio Frames 16kHz| Agent["Pipecat Voice Agent Pod"]
    Agent -->|Silero VAD| VAD["Voice Activity Detection"]
    VAD -->|Smart Turn v3.2| Turn["Turn-taking / Pause Classifier"]
    Turn -->|Audio Streaming| ASR["IndicConformer 600M / Hosted Indic ASR"]
    ASR -->|Transcript + LangID| LLM["Claude 3.5 Sonnet / Sarvam-M Fallback"]
    LLM -->|Text Stream| TTS["Indic Parler-TTS / Hosted Indic TTS"]
    TTS -->|Audio Packets| LiveKit
    
    LLM -->|Tool Calls / RAG Search| API["FastAPI Backend"]
    API -->|Async ORM / RLS| DB[(PostgreSQL 16 + pgvector)]
    API -->|Session State & Pub/Sub| Redis[(Redis 7)]
    API -->|Uploaded Materials| MinIO[(MinIO S3 Object Storage)]
    
    Colab["Google Colab (T4 GPU)"] -->|Push Adapter| HF["Hugging Face Hub"]
    HF -->|pull_model.sh| Server["Oracle Cloud ARM VM"]
```

## Two-Way Interruption Architecture

1. **Student Barge-in**:
   - `Silero VAD` detects incoming student voice power while `TTS` is active.
   - Triggers `LiveKit.audio_track.cancel()` and calls `LLM.stream.aclose()`.
   - Audio buffer flushed within **32ms**.

2. **Smart Turn Hesitation Filter**:
   - When student stops speaking, `Smart Turn v3.2` evaluates prosody and acoustic boundaries across 23 languages.
   - Prevents cutting off students who pause for up to 8 seconds to formulate thoughts.
   - If silence exceeds 8s, fires a gentle encouraging nudge: *"Take your time, I'm right here."*

3. **Opt-in Pedagogical Interruption**:
   - Student opts in with *"Tell me if I make a mistake"*.
   - During Feynman teach-back, lightweight checker evaluates conceptual accuracy.
   - If a core misconception is identified at a natural micro-pause, Saathi interjects: *"Hold on, let's look at that part together..."* (Limited to at most once per 3 turns).
