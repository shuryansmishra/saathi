"""Automated Word Error Rate (WER) scoring script."""

import sys
from jiwer import wer, cer

def compute_metrics(ref_path: str, hyp_path: str):
    with open(ref_path, "r", encoding="utf-8") as f:
        refs = [line.strip() for line in f if line.strip()]
    with open(hyp_path, "r", encoding="utf-8") as f:
        hyps = [line.strip() for line in f if line.strip()]

    total_wer = wer(refs, hyps)
    total_cer = cer(refs, hyps)

    print(f"Dataset Evaluation:")
    print(f"Total Sentences: {len(refs)}")
    print(f"WER: {total_wer * 100:.2f}%")
    print(f"CER: {total_cer * 100:.2f}%")
    return total_wer

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python wer_report.py <references.txt> <hypotheses.txt>")
    else:
        compute_metrics(sys.argv[1], sys.argv[2])
