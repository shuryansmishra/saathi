---
name: saathi-colab
description: Create or update Colab notebooks that train or evaluate Saathi models and push results to Hugging Face. Use for fine-tuning, LoRA, evals, bandit simulation.
---

# Saathi Colab Workflow

## Goal
Produce runnable Colab notebooks in /ml/notebooks, and scripts to pull results to the server.

## Instructions
1. Install deps in first cell: unsloth, datasets, huggingface_hub, jiwer, wandb
2. Read HF_TOKEN from Colab Secrets (Runtime → Manage secrets). NEVER write tokens in cells
3. Use only synthetic or consented, anonymized data from ml/data/
4. Train on T4 GPU (free Colab tier)
5. Log metrics to W&B or print to notebook
6. Evaluate before pushing. Push ONLY if it beats prompting baseline
7. push_to_hub to a PRIVATE repo
8. Write metrics report to docs/

## Notebook Template
```python
# Cell 1: Setup
!pip install -q unsloth datasets huggingface_hub jiwer wandb

# Cell 2: Auth
from huggingface_hub import login
from google.colab import userdata
login(token=userdata.get('HF_TOKEN'))

# Cell 3: Load model
from unsloth import FastLanguageModel
model, tokenizer = FastLanguageModel.from_pretrained(
    "unsloth/gemma-3-4b-bnb-4bit",
    max_seq_length=2048, load_in_4bit=True,
)

# Cell 4: Add LoRA
model = FastLanguageModel.get_peft_model(
    model, r=16, target_modules=["q_proj", "v_proj"],
    lora_alpha=16, lora_dropout=0,
)

# Cell 5: Load data, train, evaluate, push
```

## Pull Script (on server)
```bash
#!/bin/bash
pip install huggingface_hub
huggingface-cli download yourname/saathi-gap-lora \
    --local-dir /data/models/gap-lora \
    --token "$HF_TOKEN"
```

## Constraints
- Do NOT train speech models (IndicConformer, Parler-TTS) on free Colab
- Do NOT store raw student audio
- Do NOT run long jobs without checkpoints (sessions expire after ~12h)
- Do NOT use Colab as a live server
