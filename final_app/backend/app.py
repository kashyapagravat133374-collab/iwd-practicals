"""
Intelligent Web App - Flask backend (Practicals 6-12).
Intelligent Web Designing (01AL0501), Kashyap Agravat (92400193036)

Development:  flask --app app run --port 5000      (or: python app.py)
Production:   gunicorn -c gunicorn.conf.py "app:create_app()"
"""
from pathlib import Path

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from config import Config
from db import make_store
from routes import core, image, metrics, sentiment
from routes.common import error
from services.sentiment import SentimentModel
from services.vision import VisionModel


def create_app(config=Config, store=None, load_models=True):
    app = Flask(__name__)
    app.config.from_object(config)
    app.json.sort_keys = False

    # Only the configured frontend origins may call /api/* from a browser
    CORS(app, resources={r"/api/*": {"origins": config.FRONTEND_ORIGINS}})

    app.extensions["store"] = store or make_store(config)
    if load_models:
        app.extensions["sentiment_model"] = SentimentModel(config.SENTIMENT_MODEL or None)
        app.extensions["vision_model"] = VisionModel()
    # hard cap on the request body; the route gives a friendlier message below it
    app.config["MAX_CONTENT_LENGTH"] = int((config.MAX_UPLOAD_MB + 1) * 1024 * 1024)

    app.register_blueprint(core.bp)
    app.register_blueprint(sentiment.bp)
    app.register_blueprint(metrics.bp)
    app.register_blueprint(image.bp)

    @app.errorhandler(404)
    def not_found(_):
        return error("Endpoint not found", 404)

    @app.errorhandler(405)
    def not_allowed(_):
        return error("Method not allowed for this endpoint", 405)

    @app.errorhandler(413)
    def too_large(_):
        return error(f"Image must be at most {config.MAX_UPLOAD_MB:g} MB", 413)

    @app.errorhandler(500)
    def server_error(_):
        # never send a traceback to the browser; it is in the server log
        return error("Internal server error", 500)

    _serve_frontend(app, config.FRONTEND_DIST)
    return app


def _serve_frontend(app, dist):
    """Serve the built React app (npm run build) when FRONTEND_DIST is set."""
    if not dist or not (Path(dist) / "index.html").exists():
        @app.get("/")
        def root():
            return jsonify({"message": "Intelligent Web App API", "health": "/api/health"})
        return

    dist = Path(dist).resolve()

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def spa(path):
        if path.startswith("api/"):
            return error("Endpoint not found", 404)
        if path and (dist / path).is_file():
            return send_from_directory(dist, path)
        return send_from_directory(dist, "index.html")   # client-side routes


if __name__ == "__main__":
    import os

    create_app().run(host=os.environ.get("HOST", "127.0.0.1"),
                     port=int(os.environ.get("PORT", "5000")), debug=False)
