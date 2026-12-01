# 🔬 Saathi: Google Colab & Agentic Self-Improving Guide

This guide details how Saathi's **self-improving agentic feedback loop** bridges your local app with Google Colab (free T4 GPU) and Hugging Face Hub.

---

## ⚡ 1-Click Launch on Google Colab

Click the badge below to open the complete self-improving pipeline in Google Colab:

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/shuryansmishra/wisper_scaler_hack-2026/blob/main/ml/notebooks/05_saathi_colab_self_improving_agent.ipynb)

Direct link: [`ml/notebooks/05_saathi_colab_self_improving_agent.ipynb`](file:///Users/shuryansmishra/Desktop/wisper_scaler_hack-2026/ml/notebooks/05_saathi_colab_self_improving_agent.ipynb)

---

## 🔄 The Self-Improving Architecture

```
┌─────────────────────────────────────────────────────────┐
│              Local Machine (or Oracle ARM)              │
│                                                         │
│   Student teaches back concept ──▶ Voice Orb + Whisper  │
│                                           │             │
│   Misconception detected & logged ────────▼             │
│      [POST /ml/feedback]                                │
│      - Topic & Student Explanation                      │
│      - Teach-Back Understanding Score (0.0 to 1.0)      │
│      - Pedagogical Style used (Analogy/Steps/Visual)    │
│      - Student Helpful affirmation                      │
│                                           │             │
│   Export Endpoint: [GET /ml/export-training-data]       │
└──────────────────────────┬──────────────────────────────┘
                           │ 
                           │ Pulls live feedback or
                           │ curated synthetic pairs
                           ▼
┌─────────────────────────────────────────────────────────┐
│             Google Colab (Free T4 GPU Tier)             │
│                                                         │
│ 1. Agentic Synthetic Data Augmentation                 │
│ 2. Unsloth QLoRA 4-bit fine-tuning (Gemma-3-4B / Qwen)   │
│ 3. Thompson Sampling Contextual Bandit policy update    │
│ 4. Evaluation (F1 > 0.85 & WER < 14%)                   │
│ 5. Push lightweight adapter to Hugging Face Hub        │
└──────────────────────────┬──────────────────────────────┘
                           │
                           │ push_to_hub("username/saathi-gap-lora")
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   Hugging Face Hub                      │
│               (Private Adapter Weights)                 │
└──────────────────────────┬──────────────────────────────┘
                           │
                           │ bash ml/serving/pull_model.sh
                           ▼
┌─────────────────────────────────────────────────────────┐
│        Server / Local Instance Runtime Updated          │
│            Continuous Self-Improving Loop               │
└─────────────────────────────────────────────────────────┘
```

---

## 🔗 Connecting Your Local Machine to Google Colab

If your backend is running locally at `http://127.0.0.1:8001`, expose it temporarily so Google Colab can pull live feedback:

### Option A: Cloudflare Tunnel (Quickest, No Account Needed)
```bash
npx cloudflared tunnel --url http://127.0.0.1:8001
```
Copy the generated `https://<random>.trycloudflare.com` URL into Cell 3 of the Colab notebook!

### Option B: Built-in Synthetic Data Fallback
If you are running offline, the notebook automatically loads [`ml/data/synthetic_gaps.jsonl`](file:///Users/shuryansmishra/Desktop/wisper_scaler_hack-2026/ml/data/synthetic_gaps.jsonl), which contains 15 curated multilingual misconception examples.

---

## 🔑 Required Secrets in Google Colab

In Google Colab, go to the left sidebar **🔑 Secrets** and add:
- `HF_TOKEN`: Your Hugging Face write token (get it from [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)).

That's it! Everything else is automated.
