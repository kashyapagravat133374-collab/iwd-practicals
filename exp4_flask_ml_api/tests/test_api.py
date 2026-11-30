"""
Automated tests for the Iris REST API using Flask's built-in test client.
Run from the project folder:  python -m pytest -v tests
"""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app import app  # noqa: E402


@pytest.fixture()
def client():
    app.config["TESTING"] = True
    with app.test_client() as test_client:
        yield test_client


def test_home(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.get_json()["message"] == "Iris ML REST API is running"


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.get_json()["status"] == "healthy"


def test_model_info(client):
    data = client.get("/model-info").get_json()
    assert data["classes"] == ["Iris-setosa", "Iris-versicolor", "Iris-virginica"]
    assert data["train_rows"] == 120 and data["test_rows"] == 30


@pytest.mark.parametrize("features, expected", [
    ([5.1, 3.5, 1.4, 0.2], "Iris-setosa"),
    ([6.0, 2.9, 4.5, 1.5], "Iris-versicolor"),
    ([6.7, 3.0, 5.2, 2.3], "Iris-virginica"),
])
def test_predict_valid(client, features, expected):
    response = client.post("/predict", json={"features": features})
    data = response.get_json()
    assert response.status_code == 200
    assert data["status"] == "success"
    assert data["prediction"] == expected
    assert 0 <= data["confidence"] <= 1
    assert abs(sum(data["probabilities"].values()) - 1) < 1e-3


@pytest.mark.parametrize("body, message", [
    ({"features": [5.1, 3.5]}, "Exactly 4 features are required"),
    ({"features": [5.1, 3.5, 1.4, "abc"]}, "PetalWidthCm must be a number"),
    ({"features": [5.1, 3.5, 1.4, -1]}, "PetalWidthCm must be greater than 0 and at most 30 cm"),
    ({"values": [5.1, 3.5, 1.4, 0.2]}, "Missing 'features' field"),
    ({"features": "5.1, 3.5, 1.4, 0.2"}, "'features' must be a list of 4 numbers"),
])
def test_predict_invalid(client, body, message):
    response = client.post("/predict", json=body)
    assert response.status_code == 400
    assert response.get_json() == {"status": "error", "error": message}


def test_predict_not_json(client):
    response = client.post("/predict", data="hello", content_type="text/plain")
    assert response.status_code == 400
    assert response.get_json()["status"] == "error"


def test_wrong_method_and_unknown_route(client):
    assert client.get("/predict").status_code == 405
    assert client.get("/nope").status_code == 404


def test_frontend_served(client):
    response = client.get("/app/")
    assert response.status_code == 200
    assert b"Iris Species Predictor" in response.data
