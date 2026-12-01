"""Settings read from environment variables (and backend/.env in development)."""
import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


def _list(value):
    return [v.strip() for v in value.split(",") if v.strip()]


class Config:
    # Comma-separated list of browser origins allowed to call the API (CORS)
    FRONTEND_ORIGINS = _list(os.environ.get(
        "FRONTEND_ORIGIN", "http://localhost:5173,http://127.0.0.1:5173"))
    # MongoDB; when MONGO_URI is empty an in-memory store is used (not persistent)
    MONGO_URI = os.environ.get("MONGO_URI", "")
    DB_NAME = os.environ.get("DB_NAME", "ai_fullstack")
    # Built React app to serve from Flask (single-service deployment)
    FRONTEND_DIST = os.environ.get("FRONTEND_DIST", "")
    SENTIMENT_MODEL = os.environ.get("SENTIMENT_MODEL", "")
    MAX_UPLOAD_MB = float(os.environ.get("MAX_UPLOAD_MB", "5"))
    METRICS_DIR = Path(os.environ.get("METRICS_DIR", BASE_DIR / "metrics"))
