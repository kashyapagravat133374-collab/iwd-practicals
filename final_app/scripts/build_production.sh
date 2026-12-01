#!/usr/bin/env bash
# Build and smoke-test the production image locally (Practical 10).
# Usage: scripts/build_production.sh [port]
set -euo pipefail
cd "$(dirname "$0")/.."
PORT="${1:-10000}"
docker build -t intelligent-web-app:prod .
docker rm -f iwa-prod >/dev/null 2>&1 || true
docker run -d --name iwa-prod -p "$PORT:10000" \
  -e MONGO_URI="${MONGO_URI:-}" -e HF_HUB_OFFLINE="${HF_HUB_OFFLINE:-0}" \
  -v final_app_model-cache:/models intelligent-web-app:prod
echo "Waiting for http://localhost:$PORT/api/health ..."
for _ in $(seq 1 60); do
  if curl -fs "http://localhost:$PORT/api/health"; then echo; exit 0; fi
  sleep 3
done
echo "Service did not become healthy"; docker logs iwa-prod | tail -20; exit 1
