"""
Create Iris.csv in the same schema as the Kaggle "Iris Species" file
(Id, SepalLengthCm, SepalWidthCm, PetalLengthCm, PetalWidthCm, Species).

Kaggle needs a login to download, so this script builds the same 150 rows
from the UCI Machine Learning Repository copy of the Iris data (the source
of the Kaggle file). If UCI cannot be reached, it falls back to the copy
bundled with scikit-learn, which differs from UCI in rows 35 and 38
(scikit-learn uses the values from Fisher's original paper).

Replace Iris.csv with the Kaggle download if you prefer; the columns match.
"""
import csv
import io
import urllib.request

UCI_URL = "https://archive.ics.uci.edu/ml/machine-learning-databases/iris/iris.data"
HEADER = ["Id", "SepalLengthCm", "SepalWidthCm", "PetalLengthCm", "PetalWidthCm", "Species"]


def rows_from_uci():
    with urllib.request.urlopen(UCI_URL, timeout=20) as response:
        text = response.read().decode("utf-8")
    rows = [line.split(",") for line in text.splitlines() if line.strip()]
    return [[float(v) for v in r[:4]] + [r[4]] for r in rows], "UCI"


def rows_from_sklearn():
    from sklearn.datasets import load_iris

    iris = load_iris()
    names = ["Iris-setosa", "Iris-versicolor", "Iris-virginica"]
    return [list(map(float, x)) + [names[t]] for x, t in zip(iris.data, iris.target)], "scikit-learn"


def main():
    try:
        rows, source = rows_from_uci()
    except Exception as error:  # offline: use the bundled copy
        print("UCI not reachable:", error)
        rows, source = rows_from_sklearn()

    with open("Iris.csv", "w", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(HEADER)
        for i, row in enumerate(rows, start=1):
            writer.writerow([i] + [f"{v:.1f}" for v in row[:4]] + [row[4]])

    species = sorted({r[4] for r in rows})
    print(f"Wrote Iris.csv from {source}: {len(rows)} rows, {len(species)} classes {species}")


if __name__ == "__main__":
    main()
