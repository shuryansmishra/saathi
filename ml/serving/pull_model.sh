#!/usr/bin/env bash
# Script to download fine-tuned LoRA adapter from Hugging Face Hub onto Oracle ARM instance
set -euo pipefail

MODEL_DIR="${MODEL_DIR:-/data/models/gap-lora}"
REPO_ID="${1:-username/saathi-gap-lora}"

echo "=== Pulling Saathi LoRA Adapter from Hugging Face Hub ==="
echo "Target Directory: ${MODEL_DIR}"
echo "Repository: ${REPO_ID}"

mkdir -p "${MODEL_DIR}"

if command -v huggingface-cli &> /dev/null; then
    huggingface-cli download "${REPO_ID}" --local-dir "${MODEL_DIR}"
    echo "✅ Model successfully synchronized to ${MODEL_DIR}"
else
    echo "⚠️ huggingface-cli not found. Installing via pip..."
    pip install -q huggingface_hub
    huggingface-cli download "${REPO_ID}" --local-dir "${MODEL_DIR}"
fi
