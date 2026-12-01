"""Precision, Recall, and F1 scoring for gap detection."""

def calculate_gap_f1(y_true: list[bool], y_pred: list[bool]) -> dict[str, float]:
    tp = sum(1 for yt, yp in zip(y_true, y_pred) if yt and yp)
    fp = sum(1 for yt, yp in zip(y_true, y_pred) if not yt and yp)
    fn = sum(1 for yt, yp in zip(y_true, y_pred) if yt and not yp)
    tn = sum(1 for yt, yp in zip(y_true, y_pred) if not yt and not yp)

    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0.0

    return {
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1": round(f1, 4),
        "accuracy": round((tp + tn) / len(y_true), 4) if y_true else 0.0,
    }

if __name__ == "__main__":
    true_labels = [True, False, True, True, False, False, True, False]
    pred_labels = [True, False, True, False, False, False, True, False]
    metrics = calculate_gap_f1(true_labels, pred_labels)
    print("Gap Detection F1 Evaluation:", metrics)
