def test_stats_counts_saved_predictions(client):
    before = client.get("/api/stats").get_json()
    client.post("/api/sentiment", json={"text": "I love this application."})
    client.post("/api/sentiment", json={"text": "I hate this product.", "source": "voice"})
    client.post("/api/sentiment", json={"text": "Preview only", "save": False})
    after = client.get("/api/stats").get_json()
    assert after["by_type"]["sentiment"] == before["by_type"]["sentiment"] + 2
    assert after["total"] == before["total"] + 2
    assert after["sentiment_labels"]["Positive"] >= 1 and after["sentiment_labels"]["Negative"] >= 1
    assert after["sentiment_sources"]["voice"] >= 1
    assert sum(after["per_day"].values()) == after["total"]
