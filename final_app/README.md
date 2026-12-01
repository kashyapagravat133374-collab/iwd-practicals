# Intelligent Web App (Practicals 6-12)

Final lab project for **Intelligent Web Designing (01AL0501)**, Marwadi University.
Author: Kashyap Agravat (92400193036), 5EQ1, Semester 5.

React + Vite frontend, Flask REST API, MongoDB, and three AI features:

| Feature | Model | Practical |
|---|---|---|
| Sentiment analysis (Positive / Negative / Neutral) | cardiffnlp/twitter-roberta-base-sentiment-latest | 5, 6 |
| Model performance dashboard (real test-set metrics) | evaluation scripts in `backend/evaluation` | 7 |
| Image classification (top-k) | torchvision MobileNetV2, ImageNet weights | 8 |
| Voice input | browser Web Speech API (Chrome / Edge) | 9 |
| Deployment configuration | Render blueprint, Vercel, gunicorn | 10 |
| Docker | Dockerfiles + docker-compose | 11 |
| Dashboard + MongoDB history | `/api/stats`, `/api/predictions` | 12 |

## Run locally

```bash
# MongoDB (optional; without MONGO_URI an in-memory store is used)
docker run -d --name mongo -p 27017:27017 mongo:8.0

cd backend
python -m venv venv && source venv/bin/activate
pip install torch==2.15.0 torchvision==0.29.2 --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
cp .env.example .env            # set MONGO_URI=mongodb://localhost:27017
python app.py                   # http://127.0.0.1:5000  (models download on first start)

cd ../frontend
npm install
npm run dev                     # http://127.0.0.1:5173
```

Tests: `cd backend && pytest` (set `TEST_MONGO_URI` to also run the MongoDB test).

## API

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | status, storage, loaded models |
| POST | /api/sentiment | `{text, source: text|voice, save}` → sentiment, confidence, scores |
| POST | /api/classify | multipart `image` (JPG/PNG/WEBP, max 5 MB), `top_k` → top-k classes |
| GET | /api/metrics, /api/metrics/<id> | evaluation results (Practical 7) |
| GET | /api/predictions?type=&limit= | saved predictions, newest first |
| DELETE | /api/predictions/<id> | delete one prediction |
| GET | /api/stats | dashboard numbers |

## Docker and deployment

See [DOCKER.md](DOCKER.md) and [DEPLOYMENT.md](DEPLOYMENT.md).
Live URL: _not deployed yet_.

## Credits

Sample images: Wikimedia Commons, see [samples/SOURCES.md](samples/SOURCES.md).
Datasets used for evaluation: TweetEval (sentiment), SST-2, Iris.
