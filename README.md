# Saathi — Voice-First AI Study Buddy

A voice-first AI tutor for neurodivergent and first-generation Indian students.
Speak in Hindi, English, Gujarati, Tamil, Telugu, Punjabi or Hinglish. Saathi
teaches in 30-second turns, asks you to explain back, finds your gaps, and
logs them for spaced review.

## Monorepo layout

```
saathi/
├─ apps/
│  ├─ web/     Next.js PWA (UI, canvas, voice client)     -> port 3000
│  ├─ agent/   Pipecat real-time voice agent              -> port 7860
│  └─ api/     FastAPI (auth, sessions, gaps, nudges, RAG)-> port 8000
├─ packages/
│  ├─ prompts/ tutor system prompts, one per language
│  ├─ tools/   tool schemas shared by agent and API
│  └─ ui-kit/  design tokens, orb styles
├─ ml/
│  ├─ notebooks/  Colab notebooks (upload THESE to colab.research.google.com)
│  ├─ eval/       WER / gap-F1 / latency benchmarks
│  └─ data/       DVC-tracked, synthetic only
├─ infra/
│  ├─ docker/     one Dockerfile per service
│  ├─ compose.yaml  local stack
│  └─ k8s/        manifests, GPU node pool
└─ docs/          wireframes, threat model, DPDP checklist, demo script
```

## Quick start (local)

1. `cp .env.example .env` and fill in keys (Google OAuth, Anthropic, LiveKit or
   Pipecat Cloud, database URLs).
2. `docker compose -f infra/compose.yaml up --build` — brings up
   Postgres+pgvector, Redis, MinIO, api, agent, web.
3. Open http://localhost:3000, sign in with Google, press the orb.

## Environment

See `.env.example`. Never commit real `.env`. pydantic-settings refuses to
start if required vars are missing. Nothing secret is prefixed `NEXT_PUBLIC_`.

## Demo script (3 minutes)

See `docs/demo_script.md`.

## Model shortlist (verified links)

| Job | Model | Where |
|---|---|---|
| ASR (22 langs) | AI4Bharat IndicConformer 600M | huggingface.co/ai4bharat/indic-conformer-600m-multilingual |
| ASR backup | IndicWhisper (MIT) | github.com/AI4Bharat/vistaar |
| TTS (18 langs) | AI4Bharat Indic Parler-TTS | huggingface.co/ai4bharat/indic-parler-tts (Punjabi unofficial) |
| Translation | IndicTrans2 / Sarvam-Translate | github.com/AI4Bharat/IndicTrans2 |
| Tutor brain | Claude (primary), Sarvam-M 24B (fallback) | huggingface.co/sarvamai/sarvam-m |
| Voice loop | Pipecat + Silero VAD + Smart Turn v3.2 | github.com/pipecat-ai/pipecat |
| Alternative loop | LiveKit Agents (self-hostable) | github.com/livekit/agents |
| Canvas | Excalidraw, KaTeX | github.com/excalidraw/excalidraw |
| Vectors | pgvector inside Postgres | github.com/pgvector/pgvector |

## Colab (upload these notebooks to Google Colab)

- `ml/notebooks/01_gap_detector_lora.ipynb` — QLoRA gap detector (T4 GPU)
- `ml/notebooks/02_wer_eval.ipynb` — WER per language on IndicVoices samples
- `ml/notebooks/03_bandit_simulation.ipynb` — Thompson-sampling teaching-style bandit

Each notebook has a "WHAT TO UPLOAD / DOWNLOAD" cell at the top. Cut list if
time runs short: notebooks 02/03, RL, fine-tuning — prompt-first stays.
