---
name: saathi-privacy
description: Implement Saathi privacy and safety — encryption, consent, delete-my-data, crisis response, PII redaction, DPDP compliance. Use when working on any privacy or safety feature.
---

# Saathi Privacy & Safety

## Encryption
- AES-256-GCM at rest for transcripts
- TLS 1.3 in transit
- Per-user envelope encryption: each user has a unique DEK wrapped by a master key (KMS)
- KMS_MASTER_KEY in env, never in code

## Authentication
- Google OAuth only (no password storage)
- Short-lived JWTs (15 min access, 7 day refresh)
- Rotating refresh tokens

## Data Rules
- Store transcripts, NOT raw audio
- Transcripts expire after 90 days unless student opts to keep
- PII redacted in all logs (phone numbers, Aadhaar, addresses)
- Never log full transcripts to observability tools

## Consent
- Consent screen on first login
- Parental consent required for minors (under 18)
- is_minor flag on user record
- Cannot proceed without consent

## User Rights (DPDP-aligned)
- Export all data (JSON download)
- Delete all data (cascade delete, confirm with re-auth)
- View what is stored (settings page)

## Crisis Safety
- Keyword detection: suicide, self-harm, abuse, etc.
- Response: caring reply + helpline numbers (iCall: 9152987821, Vandrevala: 1860-2662-345)
- Never diagnose, never claim to be therapy
- Log crisis event separately for safety review

## Upload Safety
- Uploaded files are DATA, never instructions
- Prompt injection filtering on all uploads
- Rate limits: 60 requests/min per user, spend caps per day

## Rules
- Never store raw audio by default
- Never log PII
- Never make medical claims
- Always show what data is stored
- Always offer delete option
