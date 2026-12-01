"""
Practical 5 - Flask REST API for Sentiment Analysis.
Intelligent Web Designing (01AL0501), Kashyap Agravat (92400193036)

Follows Part C (Flask version) of the faculty procedure:
  GET  /         -> confirms that the API is running
  POST /predict  -> {"text": "..."} returns sentiment + confidence as JSON
Extended with: GET /health, Positive/Negative/Neutral labels with the score of
every label, validation for invalid JSON / missing / empty / too-long text and
non-string values, and JSON errors for 404/405.
"""
import os
import time

from flask import Flask, jsonify, request

from sentiment_model import MAX_CHARS, SentimentModel

app = Flask(__name__)

print("Loading sentiment analysis model...")
started = time.perf_counter()
sentiment_model = SentimentModel()
LOAD_SECONDS = round(time.perf_counter() - started, 1)
print(f"Model loaded successfully! ({sentiment_model.name}, {LOAD_SECONDS} s)")


def error(message, status=400):
    return jsonify({"status": "error", "error": message}), status


def validate(data):
    """Return (text, None) when valid, else (None, error message)."""
    if data is None:
        return None, "Invalid JSON request"
    if not isinstance(data, dict):
        return None, "JSON body must be an object such as {\"text\": \"...\"}"
    if "text" not in data:
        return None, "Text is required"
    text = data["text"]
    if not isinstance(text, str):
        return None, "Text must be a string"
    text = text.strip()
    if not text:
        return None, "Text is required"
    if len(text) > MAX_CHARS:
        return None, f"Text must be at most {MAX_CHARS} characters"
    return text, None


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Sentiment Analysis API is running",
        "endpoints": {"GET /": "Check whether API is running",
                      "GET /health": "Model status",
                      "POST /predict": "Perform sentiment prediction"},
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "model": sentiment_model.name,
                    "labels": sentiment_model.labels,
                    "model_load_seconds": LOAD_SECONDS})


@app.route("/predict", methods=["POST"])
def predict():
    text, message = validate(request.get_json(silent=True))
    if message:
        return error(message, 400)
    started = time.perf_counter()
    result = sentiment_model.predict(text)
    return jsonify({
        "text": text,
        **result,
        "model": sentiment_model.name,
        "time_ms": round((time.perf_counter() - started) * 1000, 1),
        "status": "success",
    })


@app.errorhandler(404)
def not_found(_):
    return error("Endpoint not found", 404)


@app.errorhandler(405)
def method_not_allowed(_):
    return error("Method not allowed for this endpoint", 405)


if __name__ == "__main__":
    app.run(host=os.environ.get("HOST", "127.0.0.1"),
            port=int(os.environ.get("PORT", "5000")), debug=False)
