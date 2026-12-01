# 🌿 Saathi (साथी)
### Voice-First AI Study Buddy for Neurodivergent & First-Generation Indian Students

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![LiveKit](https://img.shields.io/badge/LiveKit-WebRTC-blue?logo=livekit)](https://livekit.io/)
[![Pipecat](https://img.shields.io/badge/Pipecat-AI_Voice-orange)](https://pipecat.ai/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Saathi** is not a chatbot. It is not therapy. It is a warm, voice-first companion designed for students with ADHD, dyslexia, and autism, as well as first-generation learners across India.

---

## 🌟 Why Saathi is Different (Anti-AI Slop)

| Generic AI Chatbot ❌ | Saathi Study Buddy 🌿 |
| :--- | :--- |
| Purple/blue neon gradients and robot icons | Warm tactile paper palette (`#FFF8F0`), terracotta accents |
| Wall of text explanations | 30-second spoken chunks + 1 question at a time |
| Cuts off students who hesitate or pause to think | **Smart Turn v3.2** with 8s gentle hesitation window |
| Shaming streaks: *"You missed 3 days!"* | Compassionate growth mindset: *"Welcome back, let's learn together!"* |
| Rigid English command syntax | Natural code-mixing (Hindi, Gujarati, Tamil, Telugu, Punjabi, Hinglish) |
| Monologue lecturing | Feynman teach-back with real-time hand-drawn canvas diagrams |
| Generic pre-canned answers | **Google Notebook-style RAG** over student's uploaded textbooks & notes |

---

## 🚀 Quick Start (Local 5-Minute Run)

### 1. Prerequisites
- Docker & Docker Compose
- Node.js 20+ & pnpm
- Python 3.11+

### 2. Setup Environment
```bash
cp .env.example .env
# Fill in your ANTHROPIC_API_KEY (and Google OAuth keys if testing sign-in)
```

### 3. Launch with Docker Compose
```bash
docker compose -f infra/compose.yaml up -d --build
```

- **Web Frontend**: [http://localhost:3000](http://localhost:3000)
- **FastAPI Backend Swagger**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **LiveKit Server**: `localhost:7880`
- **MinIO Storage Console**: [http://localhost:9001](http://localhost:9001)

---

## 🏛️ Monorepo Architecture

```
wisper_scaler_hack-2026/
├── .agents/skills/            # 7 Antigravity & Claude skills
├── apps/
│   ├── web/                   # Next.js 15 PWA with custom Voice Orb & Canvas
│   ├── api/                   # FastAPI backend with AES-256-GCM & pgvector
│   └── agent/                 # Pipecat + LiveKit real-time voice pipeline
├── packages/
│   ├── prompts/               # Multilingual system prompts & crisis templates
│   ├── tools/                 # Shared JSON schemas for LLM tool-calling
│   └── ui-kit/                # Warm paper design tokens & calm motion presets
├── ml/
│   ├── notebooks/             # Colab notebooks: WER baseline, LoRA, Contextual Bandit
│   ├── data/                  # Synthetic multilingual pedagogical gap dataset
│   ├── eval/                  # JiWER, F1 scoring & latency benchmarks
│   └── serving/               # Hugging Face Hub adapter pull script
├── infra/
│   ├── docker/                # Multi-stage Dockerfiles
│   ├── compose.yaml           # Local dev & single-node compose stack
│   ├── k8s/                   # Kubernetes production deployments & ingress
│   └── caddy/                 # Reverse proxy with automatic Let's Encrypt SSL
└── docs/                      # Demo script, architecture, test matrix & privacy
```

---

## 🧠 Pedagogical & Psychological Foundations

1. **Active Recall & Feynman Teach-Back**: Saathi asks students to explain concepts back in their own words, immediately identifying and logging gaps.
2. **ADHD Body Doubling**: The voice orb remains softly breathing on screen during 25-minute focus sprints, providing non-intrusive presence.
3. **Dual Coding Theory**: Spoken audio is synchronized with instantaneous hand-drawn diagrams on the sliding canvas.
4. **Contextual Bandit Optimization**: A Thompson sampling algorithm chooses explanation styles (analogy, step-by-step, visual, story) based strictly on teach-back score gains — **never time-in-app**.
5. **Two-Way Interruption**:
   - **Student Barge-in**: Voice interrupts AI instantly (<300ms).
   - **AI Interruption**: Opt-in only, firing gently at natural micro-pauses at most once every 3 turns.

---

## ☁️ Deployment on Oracle Cloud ARM Free Tier (8 GB RAM)

1. **Provision Instance**: Ubuntu 22.04 LTS (2 OCPU, 8 GB RAM Ampere A1).
2. **Execute Deployment**:
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose-v2
   git clone https://github.com/shuryansmishra/wisper_scaler_hack-2026.git
   cd wisper_scaler_hack-2026
   cp .env.example .env
   docker compose -f infra/compose.yaml up -d --build
   ```
3. **Caddy Reverse Proxy**: Automatic HTTPS for `saathi.study` configured in `infra/caddy/Caddyfile`.

---

## 🔒 Privacy & DPDP Compliance
- **Zero raw audio storage**.
- **Per-user envelope encryption (AES-256-GCM)** for all transcripts.
- **Auto-expiry after 90 days**.
- Single-tap **Export Data** and **Delete All My Data** in user settings.
