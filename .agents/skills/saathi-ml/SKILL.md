---
name: saathi-ml
description: Build Saathi ML pipelines — WER evaluation, LoRA gap detector, contextual bandit, model serving. Use when creating notebooks, training, or evaluating models.
---

# Saathi ML Pipeline

## Stage 0: Baselines
- Measure WER per language using Vistaar benchmark (github.com/AI4Bharat/vistaar)
- Languages: Hindi, English, Gujarati, Tamil, Telugu, Punjabi
- Test matrix: quiet/noisy × clear/strong accent × 10 Hinglish sentences
- Use jiwer for WER calculation
- Report results in docs/language-test-matrix.md

## Stage 1: LoRA Gap Detector (Colab T4)
- Base model: Gemma 3 4B (unsloth/gemma-3-4b-bnb-4bit) or Qwen
- Training: unsloth for fast LoRA, 4-bit quantized
- Data: synthetic gaps (ml/data/synthetic_gaps.jsonl) + consented anonymized data
- Task: given student explanation, detect gaps
- Input: "Student said: [explanation about topic]"
- Output: {"has_gap": bool, "concept": str, "misconception": str}
- Evaluate: F1 score. Keep ONLY if it beats prompting baseline
- Push to HF: model.push_to_hub("yourname/saathi-gap-lora", private=True)

## Stage 2: Contextual Bandit (Thompson Sampling)
- Arms: analogy, step-by-step, visual, story, formal
- Context: student language, topic difficulty, past performance
- Reward: teach-back improvement + delayed recall
- NEVER use time-in-app as reward
- Implementation: Beta distribution, Thompson sampling

## Stage 3: ASR Adaptation (Post-hackathon only)
- Fine-tune IndicConformer on consented accented speech
- Only with enough data and proper consent

## Models to Use
- ASR: AI4Bharat IndicConformer 600M (22 languages)
- ASR backup: IndicWhisper (12 languages, MIT)
- TTS: AI4Bharat Indic Parler-TTS (Apache 2.0)
- Translation: Sarvam-Translate or IndicTrans2
- LLM: Claude (main), Sarvam-M (fallback)
- Gap detection: Gemma 3 4B with LoRA

## Rules
- Evaluate before pushing any model
- Use synthetic data first, real data only with consent
- Never train on raw student audio
- Track experiments with W&B or MLflow
- Version data with DVC
- For hackathon demo: use hosted APIs for ASR/TTS
