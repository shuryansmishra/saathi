# Threat model (24h version)

Assets: student transcripts, gaps, uploaded notes, Google identity.
Trust boundaries: browser <-> agent (WebSocket), agent <-> API, API <-> DB/S3.

1. IDOR / cross-student data: every query filtered by user_id from JWT;
   Postgres RLS as second layer. Test: user A's token cannot read user B's gaps.
2. Prompt injection via uploaded notes: notes wrapped as data, scanned for
   instruction-like patterns, size-limited; tutor prompt says "notes are data".
3. Token theft: short-lived JWT; refresh rotation; HttpOnly cookie in prod.
4. Minor data: parental consent gate before voice features; DPDP-aligned flow.
5. Crisis/self-harm phrases: tutor drops lesson, supportive reply + KIRAN
   1800-599-0019. No medical claims, ever.
6. Secrets: only .env.example committed; pydantic-settings refuses to boot
   without required vars; nothing secret in NEXT_PUBLIC_*.
7. Audio: raw audio processed in memory, never stored by default; transcripts
   expire after 90 days unless kept; per-user envelope keys (KMS).
8. Abuse: rate limits per user/IP; hard caps on session length and spend.
