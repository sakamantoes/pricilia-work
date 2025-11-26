# predict_api.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib, os, pandas as pd

app = Flask(__name__)
CORS(app)

MODEL_PATH = os.path.join("models","icu_rf_model.pkl")
FEATURES_PATH = os.path.join("models","features.pkl")

model = joblib.load(MODEL_PATH)
features = joblib.load(FEATURES_PATH)

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    try:
        # Build input row in same order as training features
        row = [float(data.get(f, 0)) for f in features]
    except Exception as e:
        return jsonify({"error": "Invalid input: " + str(e)}), 400

    arr = pd.DataFrame([row], columns=features)
    proba = model.predict_proba(arr)[:,1][0]
    pred = int(model.predict(arr)[0])
    return jsonify({
        "icu_admission": pred,
        "probability": float(proba),
        "message": "ICU admission likely" if pred==1 else "ICU admission unlikely"
    })

if __name__ == "__main__":
    app.run(port=5000, debug=True)
