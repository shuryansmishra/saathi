# 🔑 Saathi Environment Variables Guide

All services validate their configuration at startup via `pydantic-settings` (FastAPI / Agent) and TypeScript runtime checks (Next.js).

| Variable | Description | Required In | Default / Example |
| :--- | :--- | :--- | :--- |
| `ANTHROPIC_API_KEY` | Claude 3.5 LLM Key for pedagogical dialogue & tools | API & Agent | `sk-ant-...` |
| `SARVAM_API_KEY` | Sarvam AI key for translation & Indic LLM fallback | API & Agent | `sarvam-...` |
| `DATABASE_URL` | PostgreSQL asyncpg connection string | API | `postgresql+asyncpg://saathi:saathi@localhost:5432/saathi` |
| `REDIS_URL` | Redis URL for caching & pub/sub | API & Agent | `redis://localhost:6379/0` |
| `LIVEKIT_URL` | WebRTC SFU WebSocket URL | Agent & Web | `ws://localhost:7880` |
| `LIVEKIT_API_KEY` | LiveKit server API key | Agent | `devkey` |
| `LIVEKIT_API_SECRET` | LiveKit server secret | Agent | `devsecret` |
| `KMS_MASTER_KEY` | 256-bit Hex key for deriving per-user AES-256-GCM DEKs | API | Generate with `openssl rand -hex 32` |
| `NEXTAUTH_SECRET` | Secret for signing NextAuth session cookies | Web | Generate with `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | Web & API | `...apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | Web & API | `GOCSPX-...` |
| `S3_ENDPOINT` | MinIO or Cloudflare R2 endpoint | API | `http://localhost:9000` |
| `S3_BUCKET` | Bucket name for uploaded study materials | API | `saathi-storage` |
