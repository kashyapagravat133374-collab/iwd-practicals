"""Health and prediction history endpoints."""
from flask import Blueprint, current_app, jsonify, request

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
