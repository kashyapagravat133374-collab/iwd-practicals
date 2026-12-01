"""Shared helpers for the evaluation scripts (Practical 7)."""
import json
import platform
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from sklearn.metrics import accuracy_score, confusion_matrix, precision_recall_fscore_support

METRICS_DIR = Path(__file__).resolve().parents[1] / "metrics"
DATA_DIR = Path(__file__).resolve().parent / "data"


def build_report(*, metric_id, name, task, model, dataset, labels, y_true, y_pred,
                 confidences=None, runtime_s=None, extra=None):
    """Compute accuracy, precision, recall, F1 and the confusion matrix and
    return them as one JSON-serialisable dict (read by GET /api/metrics)."""
    idx = list(range(len(labels)))
    p, r, f, s = precision_recall_fscore_support(y_true, y_pred, labels=idx, zero_division=0)
    mp, mr, mf, _ = precision_recall_fscore_support(y_true, y_pred, labels=idx, average="macro", zero_division=0)
    wp, wr, wf, _ = precision_recall_fscore_support(y_true, y_pred, labels=idx, average="weighted", zero_division=0)
    report = {
        "id": metric_id, "name": name, "task": task, "model": model, "dataset": dataset,
        "labels": labels,
        "n_samples": int(len(y_true)),
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "macro": {"precision": round(float(mp), 4), "recall": round(float(mr), 4), "f1": round(float(mf), 4)},
        "weighted": {"precision": round(float(wp), 4), "recall": round(float(wr), 4), "f1": round(float(wf), 4)},
        "per_class": [{"label": labels[i], "precision": round(float(p[i]), 4), "recall": round(float(r[i]), 4),
                       "f1": round(float(f[i]), 4), "support": int(s[i])} for i in idx],
        "confusion_matrix": confusion_matrix(y_true, y_pred, labels=idx).tolist(),
        "evaluated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "runtime_s": round(runtime_s, 1) if runtime_s is not None else None,
        "environment": {"python": platform.python_version(), "machine": platform.machine()},
    }
    if confidences is not None:
        report["confidence_bins"] = confidence_bins(np.asarray(y_true) == np.asarray(y_pred), np.asarray(confidences))
    if extra:
        report.update(extra)
    return report


def confidence_bins(correct, conf, edges=(0.0, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0001)):
    """Accuracy of the predictions grouped by the model's confidence."""
    bins = []
    for lo, hi in zip(edges[:-1], edges[1:]):
        mask = (conf >= lo) & (conf < hi)
        n = int(mask.sum())
        bins.append({"range": f"{lo:.1f}-{min(hi, 1.0):.1f}", "count": n,
                     "accuracy": round(float(correct[mask].mean()), 4) if n else None})
    return bins


def save(report):
    METRICS_DIR.mkdir(exist_ok=True)
    path = METRICS_DIR / f"{report['id']}.json"
    path.write_text(json.dumps(report, indent=2))
    print(f"Saved {path.name}: accuracy {report['accuracy']}, macro F1 {report['macro']['f1']}, n={report['n_samples']}")
    return path
