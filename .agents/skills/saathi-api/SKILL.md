---
name: saathi-api
description: Build the Saathi FastAPI backend — routes, models, services, row-level security, encryption, pydantic-settings. Use when creating or modifying API code.
---

# Saathi Backend API

## Stack
FastAPI, SQLAlchemy 2 + asyncpg, Alembic, pgvector, Redis + arq, python-jose (JWT), cryptography (AES-256-GCM), boto3 (S3), pydantic-settings, opentelemetry-sdk, sentry-sdk, httpx

## Data Model
Tables: users, sessions, gaps, materials (with vector embeddings), quiz_attempts, sprints, nudges
- Row-level security: user reads only their own rows
- Per-user encryption key for transcripts
- Transcripts expire after 90 days unless kept

## Routes
- POST /auth/google → Google OAuth login
- GET /auth/me → current user
- POST /sessions → create session
- GET /sessions → list sessions
- POST /gaps → log a gap
- GET /gaps → list gaps with spaced repetition schedule
- POST /quizzes → generate quiz from gaps
- POST /sprints → start focus sprint
- POST /privacy/export → export all user data
- DELETE /privacy/delete → delete all user data
- GET /health → health check

## Tools (LLM function calls, schemas shared with agent)
explain_topic, evaluate_explanation, log_gap, generate_quiz, generate_practice_paper, render_canvas, search_notes, start_focus_sprint, schedule_nudge, set_language, get_progress

## Config
Load from .env with pydantic-settings. Never commit secrets. Use .env.example as template.

## Rules
- Always use async/await
- Always validate with Pydantic models
- Always use row-level security
- Never store raw audio
- Never log PII
- Crisis keywords → caring reply + helpline, no diagnosis
