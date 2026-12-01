"""
Practical 5 (Part A of the faculty procedure) - the same API with FastAPI.
Run:  uvicorn fastapi_app:app --port 8000      Docs: http://127.0.0.1:8000/docs
"""
import time

from fastapi import FastAPI
from pydantic import BaseModel, Field, field_validator

from sentiment_model import MAX_CHARS, SentimentModel

app = FastAPI(title="Sentiment Analysis API",
              description="Practical 5 - Kashyap Agravat (92400193036)")

# Load sentiment analysis model once
sentiment_model = SentimentModel()


class TextInput(BaseModel):
    text: str = Field(..., examples=["I really enjoyed this product."])

    @field_validator("text")
    @classmethod
    def not_empty(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Text is required")
        if len(value) > MAX_CHARS:
            raise ValueError(f"Text must be at most {MAX_CHARS} characters")
        return value


@app.get("/")
def home():
    return {"message": "Sentiment Analysis API is running"}


@app.get("/health")
def health():
    return {"status": "healthy", "model": sentiment_model.name,
            "labels": sentiment_model.labels}


@app.post("/predict")
def predict_sentiment(data: TextInput):
    started = time.perf_counter()
    result = sentiment_model.predict(data.text)
    return {"text": data.text, **result, "model": sentiment_model.name,
            "time_ms": round((time.perf_counter() - started) * 1000, 1),
            "status": "success"}
