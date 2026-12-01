# 🔒 Saathi Privacy & Safety Charter (DPDP Act 2023 Aligned)

## Core Guarantees
1. **Zero Raw Audio Storage**: Spoken audio is processed in volatile memory only and discarded immediately after transcription. No student voices are retained.
2. **Encrypted Transcripts**: Summaries and transcripts are encrypted at rest with **AES-256-GCM** using per-user Data Encryption Keys (DEK).
3. **90-Day Retention**: All study transcripts expire and are automatically purged after 90 days unless explicitly favorited by the student.
4. **Data Portability**: Full JSON export of all student knowledge gaps, notes, and session logs at any time via Settings.
5. **Right to Erasure (Delete Everything)**: Single-tap cascade deletion permanently wipes user profile, sessions, gaps, and uploaded materials from Postgres and S3.
6. **Minor Protection**: Mandatory parental consent flag for students under 18 years of age.
7. **Prompt Injection Boundary**: All uploaded PDF notes and textbook chapters are treated strictly as read-only **DATA**, stripped of system instruction markers.
8. **Crisis Guardrails**: Non-academic distress keywords immediately redirect the assistant from tutoring mode to compassionate listening, accompanied by verified Indian helpline numbers (Tele-MANAS, iCall, Vandrevala Foundation). Saathi never provides medical diagnoses or psychiatric assessments.
