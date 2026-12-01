def test_metrics_list(client):
    data = client.get("/api/metrics").get_json()
    ids = {m["id"] for m in data["models"]}
    assert {"iris-random-forest", "sentiment-sst2-default"} <= ids
    for m in data["models"]:
        assert 0 <= m["accuracy"] <= 1


def test_metrics_detail_is_consistent(client):
    report = client.get("/api/metrics/iris-random-forest").get_json()
    matrix = report["confusion_matrix"]
    assert len(matrix) == len(report["labels"])
    correct = sum(matrix[i][i] for i in range(len(matrix)))
    total = sum(map(sum, matrix))
    assert total == report["n_samples"]
    assert round(correct / total, 4) == report["accuracy"]          # 27 / 30 = 0.9


def test_metrics_not_found(client):
    assert client.get("/api/metrics/nope").status_code == 404
