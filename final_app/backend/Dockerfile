# Flask + Transformer + MobileNetV2 backend (Practical 11)
FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    HF_HOME=/models/hf \
    TORCH_HOME=/models/torch \
    PORT=5000

WORKDIR /app

# CPU-only PyTorch first (much smaller than the CUDA build), then the rest
RUN pip install torch==2.15.0 torchvision==0.29.2 --index-url https://download.pytorch.org/whl/cpu
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
RUN useradd --create-home appuser && mkdir -p /models && chown appuser /models
USER appuser

EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=180s \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:5000/api/health')"
CMD ["gunicorn", "-c", "gunicorn.conf.py", "app:create_app()"]
