# Saathi ML Data Documentation

## Overview
This directory contains synthetic data for training and evaluating Saathi's pedagogical gap detection models and contextual bandits.

## Privacy & Ethical Compliance (DPDP-Aligned)
- **Zero Raw Audio**: Never store raw audio recordings of students.
- **Strict Anonymization**: No PII (names, Aadhaar, phone numbers, schools, locations) is included.
- **Consented Synthetic Generation**: Base datasets are synthetically generated using pedagogical expert prompts to capture common misconceptions observed in Indian secondary and higher secondary education (CBSE, ICSE, and State Boards).

## Datasets
1. `synthetic_gaps.jsonl`: 15 curated multilingual examples (Hindi, English, Gujarati, Tamil, Telugu, Punjabi, Hinglish) spanning core subjects (Physics, Biology, Chemistry, Mathematics).
   - Format:
     ```json
     {
       "id": 1,
       "topic": "Photosynthesis",
       "language": "hi",
       "student_explanation": "...",
       "has_gap": true,
       "concept": "Photosynthesis products",
       "misconception": "...",
       "correct_explanation": "...",
       "severity": 0.8
     }
     ```

## Versioning
This folder is tracked with DVC (`dvc.yaml`). Large raw training splits should be pushed to private cloud buckets, never committed to git.
