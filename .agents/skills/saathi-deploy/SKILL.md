---
name: saathi-deploy
description: Deploy Saathi to Oracle free tier or locally with Docker Compose. Includes Caddy, GitHub Actions, memory budgets, and ARM image builds.
---

# Saathi Deployment

## Local Development
```bash
cp .env.example .env  # fill in real values
docker compose -f infra/compose.yaml up -d --build
```

## Oracle Free Tier (ARM, 2 OCPU, 8 GB RAM)

### Memory Budget
| Service | RAM |
|---------|-----|
| Postgres | 1 GB |
| Redis | 0.25 GB |
| API | 0.5 GB |
| Agent | 1 GB |
| Web | 0.5 GB |
| LiveKit | 0.5 GB |
| OS + headroom | ~4 GB |

### Setup
```bash
# One-time on Oracle Ubuntu ARM
sudo apt update && sudo apt install -y docker.io docker-compose-v2
git clone <repo> && cd <repo>
cp .env.example .env  # fill secrets
docker compose -f infra/compose.yaml up -d --build
```

### Caddy (auto HTTPS)
```
# infra/caddy/Caddyfile
saathi.yourdomain.com {
    reverse_proxy /api/* localhost:8000
    reverse_proxy /livekit/* localhost:7880
    reverse_proxy /* localhost:3000
}
```

### GitHub Actions Auto-Deploy
On push to main: SSH → git pull → docker compose up -d --build

### Important Notes
- Use ARM64 Docker images
- For hackathon: use hosted APIs for ASR/TTS (models too large for 8GB)
- Oracle changed free tier limits in June 2026 — verify your console
- Keep a backup plan (small paid VPS)

## Kubernetes (Production)
- Stateless agent pods, GPU node pool for ASR/TTS
- LiveKit SFU cluster
- Redis pub/sub for agent coordination
- Postgres read replicas
- CDN for static assets
- Indian region (Mumbai)
