# Single-service production image (Practical 10 / 12): the React build is
# served by Flask, so the frontend and /api share one URL (no CORS needed).
FROM node:24-alpine AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ .
ENV VITE_API_URL=/api
RUN npm run build

FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 \
    HF_HOME=/models/hf TORCH_HOME=/models/torch \
    FRONTEND_DIST=/app/static PORT=10000
WORKDIR /app
RUN pip install torch==2.15.0 torchvision==0.29.2 --index-url https://download.pytorch.org/whl/cpu
COPY backend/requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ .
COPY --from=frontend /frontend/dist /app/static
RUN useradd --create-home appuser && mkdir -p /models && chown appuser /models
USER appuser
EXPOSE 10000
CMD ["gunicorn", "-c", "gunicorn.conf.py", "app:create_app()"]
