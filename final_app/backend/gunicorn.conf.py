"""Gunicorn settings (production WSGI server, Practicals 10-12)."""
import os

bind = f"0.0.0.0:{os.environ.get('PORT', '5000')}"
# Each worker loads both models (~0.6 GB RAM), so one worker with threads.
workers = int(os.environ.get("WEB_CONCURRENCY", "1"))
threads = int(os.environ.get("GUNICORN_THREADS", "4"))
timeout = 180            # first start downloads the models
accesslog = "-"
errorlog = "-"
