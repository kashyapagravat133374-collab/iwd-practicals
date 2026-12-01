"""Integration test against a real MongoDB server (set TEST_MONGO_URI)."""
from db import MongoStore


def test_mongo_store_crud(mongo_uri):
    store = MongoStore(mongo_uri, "iwd_test")
    store.collection.delete_many({})
    assert store.ping()
    a = store.insert({"type": "sentiment", "input": "hello", "label": "Neutral", "confidence": 0.9})
    b = store.insert({"type": "image", "input": "cat.jpg", "label": "tabby", "confidence": 0.8})
    assert isinstance(a["id"], str) and len(a["id"]) == 24      # ObjectId as string
    assert [d["id"] for d in store.list()] == [b["id"], a["id"]]   # newest first
    assert store.list(kind="image")[0]["label"] == "tabby"
    assert store.delete(a["id"]) and not store.delete(a["id"])
    assert not store.delete("not-an-object-id")
    store.client.drop_database("iwd_test")
