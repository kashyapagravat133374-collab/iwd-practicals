# Practical 4 – Flask REST API serving a Machine Learning model

Intelligent Web Designing (01AL0501) · Kashyap Agravat · 92400193036 · 5EQ1 · Marwadi University

A Random Forest classifier is trained on the Iris dataset, saved with `joblib`, and served by a
Flask REST API. Clients send four flower measurements as JSON to `POST /predict` and receive the
predicted species, its confidence and the probability of every class. A small web page
(`/app/`) uses the same API.

> The REST API is not the ML model. The model is the trained file `iris_model.pkl`;
> the API is the Flask layer that receives HTTP requests, validates them, calls the model
> and returns JSON.

## Dataset

`Iris.csv` uses the column layout of the Kaggle "Iris Species" file:
`Id, SepalLengthCm, SepalWidthCm, PetalLengthCm, PetalWidthCm, Species` (150 rows, 3 classes,
50 rows each, no missing values).

Kaggle needs a login to download, so `make_iris_csv.py` builds the file from the UCI Machine
Learning Repository copy of the Iris data, which is the source of the Kaggle file. If UCI is
not reachable it falls back to the copy bundled with scikit-learn (that copy differs in rows 35
and 38). You can replace `Iris.csv` with the Kaggle download; the columns are the same.

## Files

```
Iris.csv                     dataset (Kaggle schema)
make_iris_csv.py             builds Iris.csv from the UCI copy
explore_data.py              shape, columns, class counts, missing values
train_model.py               trains, evaluates and saves the model
iris_model.pkl               saved model + label encoder (joblib)
model_info.json              metrics written by train_model.py
app.py                       Flask REST API
requirements.txt             pinned dependencies
tests/test_api.py            pytest tests using Flask's test client
tests/curl_tests.sh          manual cURL requests for every endpoint
exp4_postman_collection.json Postman collection (v2.1) with test scripts
frontend/                    optional web page served at /app/
```

## Run

```bash
python3 -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -r requirements.txt

python make_iris_csv.py             # only if Iris.csv is missing
python explore_data.py
python train_model.py               # writes iris_model.pkl and model_info.json
python app.py                       # http://127.0.0.1:5000
```

Then open <http://127.0.0.1:5000/app/> for the web page, or call the API directly.

`app.py` listens on `127.0.0.1:5000` with debug off. The faculty guide uses
`app.run(host="0.0.0.0", port=5000, debug=True)`; set `HOST=0.0.0.0` to allow other devices on
the network. Do not use `debug=True` outside the lab.

## Endpoints

| Method | Path          | Purpose                                   | Success |
|--------|---------------|-------------------------------------------|---------|
| GET    | `/`           | API message and list of endpoints         | 200 |
| GET    | `/health`     | Server status and whether the model loaded | 200 |
| GET    | `/model-info`  | Algorithm, classes and test metrics       | 200 |
| POST   | `/predict`    | Predict the species from 4 measurements   | 200 |
| GET    | `/app/`       | Optional frontend                         | 200 |

Request:

```json
{ "features": [5.1, 3.5, 1.4, 0.2] }
```

Order: SepalLengthCm, SepalWidthCm, PetalLengthCm, PetalWidthCm (centimetres).

Response:

```json
{
  "prediction": "Iris-setosa",
  "confidence": 1.0,
  "probabilities": {"Iris-setosa": 1.0, "Iris-versicolor": 0.0, "Iris-virginica": 0.0},
  "input": {"SepalLengthCm": 5.1, "SepalWidthCm": 3.5, "PetalLengthCm": 1.4, "PetalWidthCm": 0.2},
  "status": "success"
}
```

Invalid input returns HTTP 400 with `{"status": "error", "error": "<reason>"}`: body not JSON,
missing `features`, not exactly 4 values, a value that is not a number, or a value outside
0 < x ≤ 30 cm. Unknown paths return 404 and wrong methods return 405, both as JSON.
Responses carry `Access-Control-Allow-Origin: *` so a page on another origin can call the API.

## Results (this run)

`train_model.py`, 80/20 stratified split (`random_state=42`), 120 training rows, 30 test rows:

| Class | Precision | Recall | F1 | Support |
|-------|-----------|--------|----|---------|
| Iris-setosa | 1.00 | 1.00 | 1.00 | 10 |
| Iris-versicolor | 0.82 | 0.90 | 0.86 | 10 |
| Iris-virginica | 0.89 | 0.80 | 0.84 | 10 |

Test accuracy **0.9** (27 of 30). Confusion matrix (rows = actual, columns = predicted,
order setosa, versicolor, virginica): `[[10,0,0],[0,9,1],[0,2,8]]`.
The faculty guide's sample output shows 0.9667; the exact value depends on the split and the
library versions, and the number above is what this code produced.

Predictions from the running API:

| Test | Input | Predicted class | Confidence |
|------|-------|-----------------|------------|
| 1 | 5.1, 3.5, 1.4, 0.2 | Iris-setosa | 1.00 |
| 2 | 6.0, 2.9, 4.5, 1.5 | Iris-versicolor | 0.98 |
| 3 | 6.7, 3.0, 5.2, 2.3 | Iris-virginica | 1.00 |
| 4 | 5.9, 3.0, 5.1, 1.8 | Iris-virginica | 0.94 |
| 5 | 5.7, 2.8, 4.1, 1.3 | Iris-versicolor | 1.00 |

## Tests

```bash
pytest -v                           # 14 tests, Flask test client (no server needed)
bash tests/curl_tests.sh            # server must be running
npx newman run exp4_postman_collection.json   # Postman's command-line runner
```

To use Postman itself: Import → `exp4_postman_collection.json`, keep `base_url` as
`http://127.0.0.1:5000`, and send the requests (Body → raw → JSON for `/predict`).

`iris_model.pkl` should be loaded with the same scikit-learn version that saved it (1.9.1 here);
if versions differ, run `python train_model.py` again.
