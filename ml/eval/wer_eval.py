"""WER eval scaffold: 6 languages x quiet/noisy x clear/strong accent.
Run inside ml/notebooks/02_wer_eval.ipynb on Colab with IndicVoices samples."""
import jiwer


def wer(reference: str, hypothesis: str) -> float:
    return jiwer.wer(reference, hypothesis)


# Test matrix template — fill with your recordings / IndicVoices subsets
MATRIX = [
    # (language, condition, accent, reference_file, hypothesis_file)
    ("hi", "quiet", "clear", "refs/hi_q_c.txt", "hyps/hi_q_c.txt"),
    ("gu", "noisy", "strong", "refs/gu_n_s.txt", "hyps/gu_n_s.txt"),
    # ... fill all 24 cells + 10 Hinglish sentences
]

if __name__ == "__main__":
    for lang, cond, accent, ref, hyp in MATRIX:
        r, h = open(ref).read(), open(hyp).read()
        print(f"{lang:4} {cond:6} {accent:7} WER={wer(r, h):.3f}")
