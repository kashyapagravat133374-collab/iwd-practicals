import pytest


def test_health(client):
    data = client.get("/api/health").get_json()
    assert data["status"] == "ok" and data["message"] == "Flask API is running"
    assert data["storage"] == "memory"
    assert "sentiment" in data["models"]


@pytest.mark.parametrize("text, label", [
    ("I love this application.", "Positive"),
    ("The service was very poor.", "Negative"),
    ("The meeting is scheduled for 3 pm.", "Neutral"),
])
def test_sentiment(client, text, label):
    response = client.post("/api/sentiment", json={"text": text})
    data = response.get_json()
    assert response.status_code == 200
    assert data["sentiment"] == label and data["source"] == "text"
    assert set(data["scores"]) == {"Positive", "Negative", "Neutral"}


def test_voice_source_is_saved(client):
    data = client.post("/api/sentiment", json={"text": "I am very happy today", "source": "voice"}).get_json()
    items = client.get("/api/predictions?type=sentiment").get_json()["items"]
    assert items[0]["id"] == data["id"] and items[0]["source"] == "voice"


@pytest.mark.parametrize("body, message", [
    ({}, "Text is required"),
    ({"text": "  "}, "Text is required"),
    ({"text": 5}, "Text is required"),
    ({"text": "x" * 1001}, "Text must be at most 1000 characters"),
    ({"text": "ok", "source": "fax"}, "source must be 'text' or 'voice'"),
    ({"text": "ok", "save": "yes"}, "save must be true or false"),
])
def test_sentiment_invalid(client, body, message):
    response = client.post("/api/sentiment", json=body)
    assert response.status_code == 400
    assert response.get_json() == {"status": "error", "error": message}


def test_invalid_json(client):
    response = client.post("/api/sentiment", data="{bad", content_type="application/json")
    assert response.status_code == 400 and response.get_json()["error"] == "Invalid JSON request"


def test_cors_only_for_frontend_origin(client):
    ok = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert ok.headers.get("Access-Control-Allow-Origin") == "http://localhost:5173"
    other = client.get("/api/health", headers={"Origin": "http://evil.example"})
    assert "Access-Control-Allow-Origin" not in other.headers


def test_history_delete(client):
    created = client.post("/api/sentiment", json={"text": "Great work"}).get_json()
    assert client.delete(f"/api/predictions/{created['id']}").status_code == 200
    assert client.delete(f"/api/predictions/{created['id']}").status_code == 404


def test_unknown_and_wrong_method(client):
    assert client.get("/api/nope").status_code == 404
    assert client.get("/api/sentiment").status_code == 405


def test_live_preview_is_not_saved(client):
    before = client.get("/api/predictions").get_json()["count"]
    data = client.post("/api/sentiment", json={"text": "So good", "save": False}).get_json()
    assert data["saved"] is False and data["id"] is None
    assert client.get("/api/predictions").get_json()["count"] == before
