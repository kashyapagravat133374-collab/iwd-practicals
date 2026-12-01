"""Tests for the FastAPI version (Part A of the procedure)."""
import pytest
from fastapi.testclient import TestClient

from fastapi_app import app


@pytest.fixture(scope="module")
def client():
    return TestClient(app)


def test_home(client):
    assert client.get("/").json() == {"message": "Sentiment Analysis API is running"}


def test_predict_positive_negative(client):
    assert client.post("/predict", json={"text": "I love this application."}).json()["sentiment"] == "Positive"
    assert client.post("/predict", json={"text": "The application is terrible."}).json()["sentiment"] == "Negative"


def test_validation_422(client):
    response = client.post("/predict", json={"text": "  "})
    assert response.status_code == 422          # FastAPI/pydantic validation error
    assert "Text is required" in response.text
    assert client.post("/predict", json={}).status_code == 422


def test_openapi_docs(client):
    assert client.get("/docs").status_code == 200
    assert "/predict" in client.get("/openapi.json").json()["paths"]
