---
name: saathi-voice
description: Build and configure the Saathi voice pipeline — Pipecat, LiveKit, Silero VAD, Smart Turn, barge-in rules, two-way interruption. Use when creating or modifying the voice agent.
---

# Saathi Voice Pipeline

## Architecture
Pipecat pipeline over LiveKit WebRTC:
1. Silero VAD → 2. Smart Turn v3.2 → 3. IndicConformer ASR → 4. Language ID → 5. Claude LLM (streaming) → 6. Indic Parler-TTS → 7. Speaker

## Two-Way Interruption

### Student interrupts Saathi (barge-in) — always on
1. Silero VAD detects voice while TTS is playing
2. Pipecat immediately: stops TTS, cancels LLM generation, flushes audio buffer
3. Target: speech stops within 300ms

### Saathi interrupts student (product rule) — OPT-IN only
1. Student says "Tell me if I make a mistake" → flag is set
2. During teach-back, LLM streams analysis of transcript
3. If real conceptual error detected AND Smart Turn detects micro-pause:
   - Generate correction: "Actually, let me help with that part..."
4. Rules:
   - At most once every few turns
   - Only on real conceptual errors, never pronunciation
   - Never interrupt to add information
   - Announce capability first: "I'll tell you if I hear a mistake"

### Smart Turn prevents false cuts
- Student pauses to think → model predicts "not done yet"
- 8-second silence → gentle: "Take your time, I'm here"

## Open Source Components
- pipecat-ai/pipecat: BSD, voice pipeline framework
- pipecat-ai/smart-turn v3.2: BSD 2-Clause, 23 languages
- snakers4/silero-vad: MIT, voice activity detection
- livekit/livekit-server: Apache 2.0, WebRTC SFU
- livekit/agents: Apache 2.0, agent framework

## Failure Handling
- Low ASR confidence: "I didn't catch that, could you say it again?"
- Mixed language: per-utterance language ID, LLM interprets messy transcripts
- Misheard key terms: echo back: "Did you say [term]?"
- Network drop: buffer audio, retry, show text fallback
- Model failure: fall back to hosted API, tell student briefly

## Latency Targets
- Reply starts within 1.5s of student finishing
- Barge-in stops speech within 300ms
