"""
Practical 4 - RESTful API that serves the trained Iris model with Flask.
Intelligent Web Designing (01AL0501), Kashyap Agravat (92400193036)

Based on Part 5 / Step 22 of the faculty guide, extended with:
  * stricter input validation (JSON body, 4 finite numbers, sensible range),
  * class probabilities in the /predict response,
  * GET /model-info (metrics measured by train_model.py),
  * JSON error responses for 400 / 404 / 405,
  * CORS headers so the frontend also works when opened as a local file,
  * the optional frontend (Step 32) served at /app/.
"""
import json
import math
import os
from pathlib import Path

import joblib
import pandas as pd
from flask import Flask, jsonify, redirect, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "frontend"
FEATURES = ["SepalLengthCm", "SepalWidthCm", "PetalLengthCm", "PetalWidthCm"]
MIN_CM, MAX_CM = 0.0, 30.0  # plausible range for a flower measurement

app = Flask(__name__)

# Load the trained model once, when the server starts
data = joblib.load(BASE_DIR / "iris_model.pkl")
model = data["model"]
encoder = data["encoder"]

info_file = BASE_DIR / "model_info.json"
MODEL_INFO = json.loads(info_file.read_text()) if info_file.exists() else {}


def error(message, status=400):
    """Return a JSON error with the given HTTP status code."""
    return jsonify({"status": "error", "error": message}), status


def validate_features(payload):
    """Return (features, None) if valid, otherwise (None, error message)."""
    if not isinstance(payload, dict):
        return None, "Request body must be JSON, for example {\"features\": [5.1, 3.5, 1.4, 0.2]}"
    if "features" not in payload:
        return None, "Missing 'features' field"
    features = payload["features"]
    if not isinstance(features, list):
        return None, "'features' must be a list of 4 numbers"
    if len(features) != 4:
        return None, "Exactly 4 features are required"
    values = []
    for name, value in zip(FEATURES, features):
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            return None, f"{name} must be a number"
        if not math.isfinite(value):
            return None, f"{name} must be a finite number"
        if not MIN_CM < value <= MAX_CM:
            return None, f"{name} must be greater than {MIN_CM:g} and at most {MAX_CM:g} cm"
        values.append(float(value))
    return values, None


@app.after_request
def add_cors_headers(response):
    # Allow the frontend to call the API even if index.html is opened directly.
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Iris ML REST API is running",
        "endpoints": {
            "GET /": "Check API",
            "GET /health": "Check server health",
            "GET /model-info": "Model details and test metrics",
            "POST /predict": "Generate ML prediction",
            "GET /app/": "Web frontend",
        },
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "model_loaded": model is not None})


@app.route("/model-info", methods=["GET"])
def model_info():
    return jsonify(MODEL_INFO)


@app.route("/predict", methods=["POST"])
def predict():
    try:
        payload = request.get_json(silent=True)
        features, message = validate_features(payload)
        if message:
            return error(message, 400)

        # One row with the same column names used during training
        # (the guide uses np.array(features).reshape(1, -1); a DataFrame
        # avoids scikit-learn's "X does not have valid feature names" warning)
        input_data = pd.DataFrame([features], columns=FEATURES)
        prediction = model.predict(input_data)
        predicted_class = encoder.inverse_transform(prediction)[0]

        probability = model.predict_proba(input_data)[0]
        confidence = float(max(probability))

        return jsonify({
            "prediction": str(predicted_class),
            "confidence": round(confidence, 4),
            "probabilities": {
                str(name): round(float(p), 4)
                for name, p in zip(encoder.classes_, probability)
            },
            "input": dict(zip(FEATURES, features)),
            "status": "success",
        })
    except Exception as exc:  # never crash the server
        return error(str(exc), 400)


# ----- Optional frontend (faculty guide Step 32) -----
@app.route("/app")
def frontend_redirect():
    return redirect("/app/", code=301)


@app.route("/app/")
@app.route("/app/<path:filename>")
def frontend(filename="index.html"):
    return send_from_directory(FRONTEND_DIR, filename)


@app.errorhandler(404)
def not_found(_):
    return error("Endpoint not found", 404)


@app.errorhandler(405)
def method_not_allowed(_):
    return error("Method not allowed for this endpoint", 405)


if __name__ == "__main__":
    # The guide uses host="0.0.0.0" (reachable from other devices on the LAN)
    # and debug=True. Here the defaults are 127.0.0.1 and debug off, which is
    # safer; set HOST=0.0.0.0 to share the API on a local network.
    app.run(
        host=os.environ.get("HOST", "127.0.0.1"),
        port=int(os.environ.get("PORT", "5000")),
        debug=False,
    )
