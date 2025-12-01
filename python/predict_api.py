# predict_api.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib, os, pandas as pd
import json
from datetime import datetime
import uuid

app = Flask(__name__)
CORS(app)

MODEL_PATH = os.path.join("models","icu_rf_model.pkl")
FEATURES_PATH = os.path.join("models","features.pkl")
HISTORY_PATH = "predictions_history.json"

# Load model and features
model = joblib.load(MODEL_PATH)
features = joblib.load(FEATURES_PATH)

# Load history from JSON file
def load_history():
    try:
        with open(HISTORY_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"predictions": []}

# Save history to JSON file
def save_history(history):
    with open(HISTORY_PATH, 'w') as f:
        json.dump(history, f, indent=2)

# Get all predictions
@app.route("/predictions", methods=["GET"])
def get_predictions():
    history = load_history()
    return jsonify(history)

# Clear all predictions
@app.route("/predictions/clear", methods=["DELETE"])
def clear_predictions():
    save_history({"predictions": []})
    return jsonify({"message": "All predictions cleared successfully"})

# Delete specific prediction
@app.route("/predictions/<prediction_id>", methods=["DELETE"])
def delete_prediction(prediction_id):
    history = load_history()
    predictions = history["predictions"]
    
    # Find and remove prediction
    initial_length = len(predictions)
    history["predictions"] = [p for p in predictions if p["id"] != prediction_id]
    
    if len(history["predictions"]) < initial_length:
        save_history(history)
        return jsonify({"message": f"Prediction {prediction_id} deleted successfully"})
    else:
        return jsonify({"error": f"Prediction {prediction_id} not found"}), 404

# Get prediction statistics
@app.route("/predictions/stats", methods=["GET"])
def get_stats():
    history = load_history()
    predictions = history["predictions"]
    
    if not predictions:
        return jsonify({
            "total_predictions": 0,
            "icu_admissions": 0,
            "non_icu": 0,
            "average_probability": 0,
            "icu_rate": "0.0%"
        })
    
    total = len(predictions)
    icu_count = sum(1 for p in predictions if p["prediction"] == 1)
    non_icu_count = total - icu_count
    avg_prob = sum(p["probability"] for p in predictions) / total
    
    return jsonify({
        "total_predictions": total,
        "icu_admissions": icu_count,
        "non_icu": non_icu_count,
        "average_probability": round(avg_prob, 3),
        "icu_rate": f"{(icu_count/total)*100:.1f}%"
    })

# Main prediction endpoint
@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    try:
        # Validate required fields
        required_fields = ['age', 'gender', 'heart_rate', 'bp_sys', 'bp_dia', 
                          'respiratory_rate', 'oxygen_saturation', 'temperature',
                          'wbc', 'crp', 'comorbidities']
        
        missing_fields = [field for field in required_fields if field not in data]
        if missing_fields:
            return jsonify({
                "error": f"Missing required fields: {', '.join(missing_fields)}"
            }), 400
        
        # Convert gender and comorbidities to int if they're strings
        if isinstance(data.get('gender'), str):
            data['gender'] = 1 if data['gender'].lower() in ['male', 'm', '1'] else 0
        
        if isinstance(data.get('comorbidities'), str):
            try:
                data['comorbidities'] = int(data['comorbidities'])
            except ValueError:
                data['comorbidities'] = 0
        
        # Build input row in same order as training features
        row = []
        for f in features:
            value = data.get(f, 0)
            try:
                row.append(float(value))
            except (ValueError, TypeError):
                return jsonify({
                    "error": f"Invalid value for {f}: {value}. Must be a number."
                }), 400

    except Exception as e:
        return jsonify({"error": f"Invalid input: {str(e)}"}), 400

    # Make prediction
    try:
        arr = pd.DataFrame([row], columns=features)
        proba = model.predict_proba(arr)[:,1][0]
        pred = int(model.predict(arr)[0])
        
        # Determine risk level
        if proba > 0.7:
            risk_level = "HIGH"
            severity = "critical"
        elif proba > 0.4:
            risk_level = "MODERATE"
            severity = "warning"
        else:
            risk_level = "LOW"
            severity = "stable"
        
        # Create prediction result
        prediction_id = str(uuid.uuid4())
        timestamp = datetime.now().isoformat()
        
        result = {
            "id": prediction_id,
            "timestamp": timestamp,
            "input_data": {field: data.get(field) for field in required_fields},
            "prediction": pred,
            "probability": float(proba),
            "risk_level": risk_level,
            "severity": severity,
            "message": "ICU admission recommended" if pred == 1 else "Regular monitoring recommended"
        }
        
        # Save to history
        history = load_history()
        history["predictions"].append(result)
        save_history(history)
        
        # Return enhanced response
        return jsonify({
            "id": prediction_id,
            "prediction": pred,
            "probability": float(proba),
            "risk_level": risk_level,
            "severity": severity,
            "message": "ICU admission recommended" if pred == 1 else "Regular monitoring recommended",
            "timestamp": timestamp,
            "details": {
                "confidence": f"{proba*100:.1f}%",
                "recommendation": "Immediate ICU transfer" if proba > 0.7 else 
                                 "Close monitoring advised" if proba > 0.4 else 
                                 "Continue regular monitoring",
                "urgency": "High" if proba > 0.7 else "Medium" if proba > 0.4 else "Low"
            }
        })
        
    except Exception as e:
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500

# Health check endpoint
@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "model_loaded": True,
        "features_count": len(features),
        "service": "ICU Prediction API",
        "version": "1.0.0"
    })

# Get available features
@app.route("/features", methods=["GET"])
def get_features():
    return jsonify({
        "features": features,
        "description": "List of features expected by the model",
        "example_request": {
            "age": 65,
            "gender": 1,
            "heart_rate": 120.5,
            "bp_sys": 145.0,
            "bp_dia": 90.0,
            "respiratory_rate": 22.0,
            "oxygen_saturation": 92.0,
            "temperature": 37.8,
            "wbc": 12.0,
            "crp": 45.0,
            "comorbidities": 2
        }
    })

if __name__ == "__main__":
    # Create predictions file if it doesn't exist
    if not os.path.exists(HISTORY_PATH):
        save_history({"predictions": []})
    
    print(f"Model loaded with {len(features)} features")
    print("Available endpoints:")
    print("  GET  /health            - Health check")
    print("  GET  /features          - List model features")
    print("  POST /predict           - Make prediction")
    print("  GET  /predictions       - Get all predictions")
    print("  GET  /predictions/stats - Get prediction statistics")
    print("  DELETE /predictions/clear - Clear all predictions")
    print("  DELETE /predictions/<id> - Delete specific prediction")
    print("\nServer running on http://localhost:5000")
    app.run(port=5000, debug=True)