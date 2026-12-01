# Running with Docker (Practical 11)

```bash
docker compose up --build -d        # MongoDB + Flask/gunicorn + React/nginx
open http://localhost:8080
docker compose logs -f backend
docker compose down                 # add -v to delete the database and model cache
```

| Service  | Image                        | Notes |
|----------|------------------------------|-------|
| mongo    | mongo:8.0                    | data in the `mongo-data` volume, not published to the host |
| backend  | built from `backend/`        | python:3.13-slim, CPU PyTorch, gunicorn on 5000, non-root user, health check `/api/health` |
| frontend | built from `frontend/`       | multi-stage: node:24-alpine builds, nginx:1.29-alpine serves and proxies `/api` to the backend |

The models (about 0.5 GB) are downloaded on the first start into the `model-cache`
volume, so later restarts are fast. Without internet access, copy an existing
Hugging Face / torch cache into that volume and start with `HF_HUB_OFFLINE=1`.

No secrets are baked into the images; configuration comes from environment
variables in `docker-compose.yml`.
