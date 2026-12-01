"""Tests for the Flask sentiment API (Flask test client; the model loads once)."""
import pytest

from app import app

POSITIVE = ["I really enjoyed this product.", "I love this application.",
            "The service was excellent.", "This product is wonderful.",
            "The application is very useful."]
NEGATIVE = ["I am very disappointed.", "The application is terrible.",
            "I hate this product.", "The service was very poor.",
            "I am extremely unhappy with this service."]
NEUTRAL = ["The meeting is scheduled for 3 pm.",
           "The app has a settings page and a search bar."]


@pytest.fixture(scope="module")
def client():
    app.config["TESTING"] = True
    with app.test_client() as test_client:
        yield test_client


def test_home(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.get_json()["message"] == "Sentiment Analysis API is running"


def test_health(client):
    data = client.get("/health").get_json()
    assert data["status"] == "healthy"
    assert data["labels"] == ["Negative", "Neutral", "Positive"]


@pytest.mark.parametrize("text, expected",
                         [(t, "Positive") for t in POSITIVE]
                         + [(t, "Negative") for t in NEGATIVE]
                         + [(t, "Neutral") for t in NEUTRAL])
def test_predict(client, text, expected):
    response = client.post("/predict", json={"text": text})
    data = response.get_json()
    assert response.status_code == 200
    assert data["sentiment"] == expected
    assert data["text"] == text
    assert 0 <= data["confidence"] <= 1
    assert abs(sum(data["scores"].values()) - 1) < 1e-3


@pytest.mark.parametrize("kwargs, message", [
    ({"json": {}}, "Text is required"),
    ({"json": {"text": "   "}}, "Text is required"),
    ({"json": {"text": 42}}, "Text must be a string"),
    ({"json": {"text": "a" * 1001}}, "Text must be at most 1000 characters"),
    ({"json": ["not", "an", "object"]}, "JSON body must be an object such as {\"text\": \"...\"}"),
    ({"data": "hello", "content_type": "text/plain"}, "Invalid JSON request"),
])
def test_invalid(client, kwargs, message):
    response = client.post("/predict", **kwargs)
    assert response.status_code == 400
    assert response.get_json() == {"status": "error", "error": message}


def test_errors_are_json(client):
    assert client.get("/predict").status_code == 405
    assert client.get("/nope").get_json()["error"] == "Endpoint not found"
