"""Health, prediction history and dashboard statistics endpoints."""
from collections import Counter

from flask import Blueprint, current_app, jsonify, request

from db import label_counts

from .common import error

bp = Blueprint("core", __name__)


@bp.get("/api/health")
def health():
    ext = current_app.extensions
    store = ext["store"]
    return jsonify({
        "status": "ok",
        "message": "Flask API is running",
        "storage": store.kind,
        "storage_ok": store.ping(),
        "models": {name: ext[key].name for name, key in
                   (("sentiment", "sentiment_model"), ("image", "vision_model"))
                   if key in ext},
    })


@bp.get("/api/predictions")
def predictions():
    kind = request.args.get("type")
    if kind not in (None, "sentiment", "image"):
        return error("type must be 'sentiment' or 'image'")
    try:
        limit = min(max(int(request.args.get("limit", 50)), 1), 200)
    except ValueError:
        return error("limit must be a number")
    items = current_app.extensions["store"].list(kind=kind, limit=limit)
    return jsonify({"items": items, "count": len(items)})


@bp.delete("/api/predictions/<item_id>")
def delete_prediction(item_id):
    if not current_app.extensions["store"].delete(item_id):
        return error("Prediction not found", 404)
    return jsonify({"status": "deleted", "id": item_id})


@bp.get("/api/stats")
def stats():
    """Live usage numbers for the dashboard (Practical 12), computed from the
    predictions saved in the database."""
    items = current_app.extensions["store"].all()
    sentiment = [d for d in items if d.get("type") == "sentiment"]
    images = [d for d in items if d.get("type") == "image"]
    per_day = Counter(str(d.get("created_at", ""))[:10] for d in items)
    avg = lambda rows: round(sum(r.get("confidence", 0) for r in rows) / len(rows), 4) if rows else None  # noqa: E731
    return jsonify({
        "total": len(items),
        "by_type": {"sentiment": len(sentiment), "image": len(images)},
        "sentiment_labels": label_counts(sentiment),
        "sentiment_sources": dict(Counter(d.get("source", "text") for d in sentiment)),
        "image_labels": dict(Counter(d["label"] for d in images).most_common(8)),
        "avg_confidence": {"sentiment": avg(sentiment), "image": avg(images)},
        "per_day": dict(sorted(per_day.items())[-14:]),
        "storage": current_app.extensions["store"].kind,
    })
