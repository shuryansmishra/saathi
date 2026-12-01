"""Latency benchmark: end-of-speech -> first TTS byte. Target < 1.5s."""
import time, statistics

samples = []  # append (t_eos, t_first_byte) from agent logs


def report():
    if not samples:
        print("no samples yet")
        return
    deltas = [b - a for a, b in samples]
    print(f"n={len(deltas)} p50={statistics.median(deltas):.3f}s "
          f"max={max(deltas):.3f}s  (target p50 < 1.5s)")


if __name__ == "__main__":
    report()
