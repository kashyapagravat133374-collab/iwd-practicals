import io
from pathlib import Path

from PIL import Image

SAMPLES = Path(__file__).resolve().parents[2] / "samples"


def post(client, name, data, **form):
    return client.post("/api/classify", data={"image": (io.BytesIO(data), name), **form},
                       content_type="multipart/form-data")


def test_classify_golden_retriever(client):
    r = post(client, "golden_retriever.jpg", (SAMPLES / "golden_retriever.jpg").read_bytes())
    body = r.get_json()
    assert r.status_code == 200, body
    assert body["label"] == "golden retriever"
    assert len(body["top_k"]) == 5
    assert body["top_k"][0]["confidence"] >= body["top_k"][1]["confidence"]
    assert body["id"]


def test_png_and_top_k(client):
    buf = io.BytesIO()
    Image.open(SAMPLES / "red_apple.jpg").save(buf, "PNG")
    r = post(client, "apple.png", buf.getvalue(), top_k="3", save="false")
    body = r.get_json()
    assert r.status_code == 200 and len(body["top_k"]) == 3 and body["id"] is None


def test_missing_file(client):
    r = client.post("/api/classify", data={}, content_type="multipart/form-data")
    assert r.status_code == 400 and "required" in r.get_json()["error"]


def test_wrong_extension(client):
    r = post(client, "notes.txt", b"hello")
    assert r.status_code == 400 and "JPG, PNG or WEBP" in r.get_json()["error"]


def test_fake_image(client):
    r = post(client, "fake.jpg", b"this is not an image")
    assert r.status_code == 400 and r.get_json()["error"] == "File is not a valid image"


def test_bad_top_k(client):
    r = post(client, "cat.jpg", (SAMPLES / "cat.jpg").read_bytes(), top_k="50")
    assert r.status_code == 400


def test_too_large(client):
    r = post(client, "big.jpg", b"\xff" * (6 * 1024 * 1024))
    assert r.status_code == 413 and "5 MB" in r.get_json()["error"]
