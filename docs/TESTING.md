# Testing

- API: pytest apps/api/tests (seed JWT via /api/auth/google/token in CI).
- Voice latency: measure student-end-of-speech -> first TTS byte. Target < 1.5s.
- Barge-in: VAD-triggered stop. Target < 300ms.
- Matrix: 6 languages x (quiet|noisy) x (clear|strong accent) + 10 Hinglish
  sentences. Log WER + failure modes to docs/evals.md (run ml/notebooks/02).
