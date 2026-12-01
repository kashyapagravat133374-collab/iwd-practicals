"""
Re-evaluate the Practical 4 Iris model (Random Forest) on its 30-row test split
so that it appears on the performance dashboard next to the other models.

  python -m evaluation.evaluate_iris [path/to/exp4_flask_ml_api]
"""
import sys
import time
from pathlib import Path

import joblib
import pandas as pd
from sklearn.model_selection import train_test_split

from .common import build_report, save

FEATURES = ["SepalLengthCm", "SepalWidthCm", "PetalLengthCm", "PetalWidthCm"]


def main(folder):
    folder = Path(folder)
    df = pd.read_csv(folder / "Iris.csv").drop("Id", axis=1)
    bundle = joblib.load(folder / "iris_model.pkl")
    model, encoder = bundle["model"], bundle["encoder"]
    y = encoder.transform(df["Species"])
    # the same split as train_model.py in Practical 4
    _, X_test, _, y_test = train_test_split(df[FEATURES], y, test_size=0.2, random_state=42, stratify=y)
    started = time.perf_counter()
    proba = model.predict_proba(X_test)
    runtime = time.perf_counter() - started
    report = build_report(
        metric_id="iris-random-forest", name="Iris Random Forest (Practical 4)", task="tabular classification",
        model="RandomForestClassifier(n_estimators=100, random_state=42)",
        dataset={"name": "Iris Species (Kaggle schema, UCI data)", "split": "test (20 %, stratified, random_state=42)",
                 "size": int(len(X_test)), "url": "https://www.kaggle.com/datasets/uciml/iris",
                 "note": "Same held-out rows as Practical 4."},
        labels=list(encoder.classes_), y_true=list(y_test), y_pred=list(proba.argmax(axis=1)),
        confidences=list(proba.max(axis=1)), runtime_s=runtime)
    save(report)


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[3] / "exp4_flask_ml_api"
    main(sys.argv[1] if len(sys.argv) > 1 else default)
