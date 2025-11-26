# train_model.py
import pandas as pd
import os
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score, roc_auc_score

DATA_PATH = os.path.join("data", "icu_admission_dataset.csv")
MODEL_DIR = "models"
os.makedirs(MODEL_DIR, exist_ok=True)

df = pd.read_csv(DATA_PATH)

X = df.drop(columns=["icu_admission"])
y = df["icu_admission"]

# Keep column order for inference
feature_names = list(X.columns)

X_train, X_test, y_train, y_test = train_test_split(X, y, stratify=y, test_size=0.2, random_state=42)

model = RandomForestClassifier(n_estimators=150, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
y_proba = model.predict_proba(X_test)[:,1]

print("Accuracy:", accuracy_score(y_test, y_pred))
print("ROC AUC:", roc_auc_score(y_test, y_proba))
print("Classification report:\\n", classification_report(y_test, y_pred))

joblib.dump(model, os.path.join(MODEL_DIR, "icu_rf_model.pkl"))
joblib.dump(feature_names, os.path.join(MODEL_DIR, "features.pkl"))
print("Saved model to models/icu_rf_model.pkl and features list to models/features.pkl")
