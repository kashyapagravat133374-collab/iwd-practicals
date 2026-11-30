"""
Practical 4 - Train the Iris classifier and save it for the Flask API.
Intelligent Web Designing (01AL0501), Kashyap Agravat (92400193036)

Follows Part 4 of the faculty guide (RandomForest, 80/20 stratified split,
random_state=42). Also writes model_info.json with the measured test metrics,
which the API returns from GET /model-info.
"""
import json

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

FEATURES = ["SepalLengthCm", "SepalWidthCm", "PetalLengthCm", "PetalWidthCm"]

# Load dataset
df = pd.read_csv("Iris.csv")

print("First 5 records:")
print(df.head())

print("\nDataset shape:")
print(df.shape)

# Remove unnecessary Id column
df = df.drop("Id", axis=1)

# Separate features and target
X = df[FEATURES]
y = df["Species"]

# Encode target labels (Iris-setosa -> 0, Iris-versicolor -> 1, Iris-virginica -> 2)
encoder = LabelEncoder()
y = encoder.fit_transform(y)

# Split dataset: 80 % training, 20 % testing
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print("\nTraining rows:", len(X_train), " Testing rows:", len(X_test))

# Create and train the model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Test the model
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

print("\nAccuracy:", accuracy)

print("\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=encoder.classes_))

matrix = confusion_matrix(y_test, y_pred)
print("Confusion Matrix (rows = actual, columns = predicted):")
print(matrix)

# Save model and encoder together
joblib.dump({"model": model, "encoder": encoder}, "iris_model.pkl")
print("\nModel saved as iris_model.pkl")

# Save the measured metrics for the API / frontend
report = classification_report(
    y_test, y_pred, target_names=encoder.classes_, output_dict=True
)
info = {
    "algorithm": "RandomForestClassifier(n_estimators=100, random_state=42)",
    "features": FEATURES,
    "classes": encoder.classes_.tolist(),
    "train_rows": int(len(X_train)),
    "test_rows": int(len(X_test)),
    "test_accuracy": round(float(accuracy), 4),
    "macro_f1": round(float(report["macro avg"]["f1-score"]), 4),
    "confusion_matrix": matrix.tolist(),
}
with open("model_info.json", "w") as f:
    json.dump(info, f, indent=2)
print("Metrics saved as model_info.json")
