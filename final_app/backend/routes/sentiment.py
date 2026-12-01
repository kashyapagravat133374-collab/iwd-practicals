"""Sentiment endpoints (Practicals 5, 6 and 9)."""
import time

from flask import Blueprint, current_app, jsonify, request

from services.sentiment import MAX_CHARS

from .common import error

bp = Blueprint("sentiment", __name__)
SOURCES = {"text", "voice"}


@bp.post("/api/sentiment")
def sentiment():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return error("Invalid JSON request")
    text = data.get("text")
    if not isinstance(text, str) or not text.strip():
        return error("Text is required")
    text = text.strip()
    if len(text) > MAX_CHARS:
        return error(f"Text must be at most {MAX_CHARS} characters")
    source = data.get("source", "text")
    if source not in SOURCES:
        return error("source must be 'text' or 'voice'")
    save = data.get("save", True)          # live preview while typing sends save=false
    if not isinstance(save, bool):
        return error("save must be true or false")

    started = time.perf_counter()
    result = current_app.extensions["sentiment_model"].predict(text)
    elapsed = round((time.perf_counter() - started) * 1000, 1)

    record_id = None
    if save:
        record_id = current_app.extensions["store"].insert({
            "type": "sentiment", "input": text, "source": source,
            "label": result["sentiment"], "confidence": result["confidence"],
            "scores": result["scores"], "time_ms": elapsed,
        })["id"]
    return jsonify({"text": text, **result, "source": source, "time_ms": elapsed,
                    "saved": save, "id": record_id, "status": "success"})
