# Practical 5 – Sentiment Analysis REST API (Flask and FastAPI)

Intelligent Web Designing (01AL0501) · Kashyap Agravat · 92400193036 · 5EQ1 · Marwadi University

A REST API that accepts text as JSON and returns its sentiment as **Positive, Negative or
Neutral** with a confidence score, using a pretrained Transformer model from Hugging Face.
`app.py` is the Flask version (Part C of the procedure) and `fastapi_app.py` the FastAPI
version (Part A).

## Model

| | |
|---|---|
| Model | [`cardiffnlp/twitter-roberta-base-sentiment-latest`](https://huggingface.co/cardiffnlp/twitter-roberta-base-sentiment-latest) (RoBERTa-base, 3 labels, CC BY 4.0), pinned to commit `3216a57` |
| Labels | negative / neutral / positive → returned as `Negative` / `Neutral` / `Positive` |
| Runs on | CPU (PyTorch); downloaded (~500 MB) on first start into the Hugging Face cache |

The procedure's `pipeline("sentiment-analysis")` without a model name loads
`distilbert-base-uncased-finetuned-sst-2-english`, which has only `POSITIVE` and `NEGATIVE`
and therefore cannot return Neutral. `compare_models.py` shows the difference on the same
sentences (for example, "The meeting is scheduled for 3 pm." → default model POSITIVE 0.9673,
this API Neutral 0.9502). Set `SENTIMENT_MODEL=<model id>` to try another model.

## Run

```bash
python -m venv venv && source venv/bin/activate
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt

python app.py                           # Flask   → http://127.0.0.1:5000
uvicorn fastapi_app:app --port 8000     # FastAPI → http://127.0.0.1:8000/docs
```

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Check whether the API is running |
| GET | `/health` | Model name and labels |
| POST | `/predict` | Perform sentiment prediction |

```json
POST /predict
{"text": "I really enjoyed this product."}

200 OK
{"text": "I really enjoyed this product.", "sentiment": "Positive", "confidence": 0.9854,
 "scores": {"Negative": 0.0035, "Neutral": 0.0111, "Positive": 0.9854},
 "model": "cardiffnlp/twitter-roberta-base-sentiment-latest", "time_ms": 13.5, "status": "success"}
```

Errors return HTTP 400 `{"status": "error", "error": "..."}`: invalid JSON, `text` missing or
empty (`Text is required`), not a string, or longer than 1000 characters. The FastAPI version
returns its standard 422 validation error for the same cases.

## Tests

```bash
python -m pytest -v tests                       # 25 tests (Flask + FastAPI)
bash tests/curl_tests.sh                        # server must be running
npx newman run exp5_postman_collection.json     # 17 requests, 32 assertions
```

Result table (real run):

| No. | Input text | Predicted | Confidence |
|---|---|---|---|
| 1 | I really enjoyed this product. | Positive | 0.9854 |
| 2 | I love this application. | Positive | 0.9802 |
| 3 | The service was excellent. | Positive | 0.9695 |
| 4 | This product is wonderful. | Positive | 0.9852 |
| 5 | The application is very useful. | Positive | 0.9743 |
| 6 | I am very disappointed. | Negative | 0.9006 |
| 7 | The application is terrible. | Negative | 0.9320 |
| 8 | I hate this product. | Negative | 0.9378 |
| 9 | The service was very poor. | Negative | 0.9128 |
| 10 | I am extremely unhappy with this service. | Negative | 0.9416 |
| 11 | The meeting is scheduled for 3 pm. | Neutral | 0.9502 |
