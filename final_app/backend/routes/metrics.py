"""Model performance metrics (Practical 7).

The numbers come from the evaluation scripts in backend/evaluation, which run
each model on a labelled test set and save one JSON file per model in
backend/metrics. Nothing here is computed from made-up data.
"""
import json

from flask import Blueprint, current_app, jsonify

from .common import error

bp = Blueprint("metrics", __name__)
# Order on the dashboard: models used by the app first
ORDER = ["sentiment-tweeteval", "image-imagenette", "sentiment-sst2-default", "iris-random-forest"]
SUMMARY_KEYS = ("id", "name", "task", "model", "n_samples", "accuracy", "macro", "evaluated_at")


def _reports():
    folder = current_app.config["METRICS_DIR"]
    reports = []
    for path in sorted(folder.glob("*.json")):
        try:
            reports.append(json.loads(path.read_text()))
        except (OSError, ValueError):
            current_app.logger.warning("Skipping unreadable metrics file %s", path)
    rank = {key: i for i, key in enumerate(ORDER)}
    return sorted(reports, key=lambda r: (rank.get(r["id"], len(ORDER)), r["id"]))


@bp.get("/api/metrics")
def metrics_list():
    reports = _reports()
    return jsonify({"models": [{k: r.get(k) for k in SUMMARY_KEYS} | {"dataset": r["dataset"]["name"]}
                               for r in reports], "count": len(reports)})


@bp.get("/api/metrics/<metric_id>")
def metrics_detail(metric_id):
    for report in _reports():
        if report["id"] == metric_id:
            return jsonify(report)
    return error("Metrics not found", 404)
