"""Image classification endpoint (Practical 8)."""
from flask import Blueprint, current_app, jsonify, request
from werkzeug.utils import secure_filename

from services.vision import InvalidImage

from .common import error

bp = Blueprint("image", __name__)


@bp.post("/api/classify")
def classify():
    file = request.files.get("image")
    if file is None or not file.filename:
        return error("Image file is required (form field 'image')")
    filename = secure_filename(file.filename) or "upload"
    data = file.read()
    if not data:
        return error("Uploaded file is empty")
    limit_mb = current_app.config["MAX_UPLOAD_MB"]
    if len(data) > limit_mb * 1024 * 1024:
        return error(f"Image must be at most {limit_mb:g} MB", 413)
    try:
        top_k = int(request.form.get("top_k", 5))
    except ValueError:
        return error("top_k must be a number between 1 and 10")
    if not 1 <= top_k <= 10:
        return error("top_k must be a number between 1 and 10")

    model = current_app.extensions["vision_model"]
    try:
        img = model.open_image(data, filename)
    except InvalidImage as exc:
        return error(str(exc))
    result = model.predict(img, top_k)

    save = request.form.get("save", "true").lower() != "false"
    record_id = None
    if save:
        record_id = current_app.extensions["store"].insert({
            "type": "image", "input": filename, "label": result["label"],
            "confidence": result["confidence"], "top_k": result["top_k"],
            "size_bytes": len(data), "time_ms": result["time_ms"],
        })["id"]
    return jsonify({"filename": filename, "size_bytes": len(data), **result,
                    "saved": save, "id": record_id, "status": "success"})
