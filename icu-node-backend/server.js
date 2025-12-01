// server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();
app.use(cors());
app.use(express.json());

const historyPath = path.join(process.cwd(), "data", "history.json");
fs.mkdirSync(path.dirname(historyPath), { recursive: true });

let history = [];
if (fs.existsSync(historyPath)) {
  try {
    history = JSON.parse(fs.readFileSync(historyPath, "utf8"));
  } catch (e) {
    history = [];
  }
}

// Save history to file
const saveHistory = () => {
  fs.writeFileSync(historyPath, JSON.stringify(history, null, 2));
};

// Flask API base URL
const FLASK_API = "http://127.0.0.1:5000";

// Health check endpoint
app.get("/api/health", async (req, res) => {
  try {
    const response = await fetch(`${FLASK_API}/health`);
    const data = await response.json();
    res.json({
      node_server: "healthy",
      flask_api: data.status,
      total_predictions: history.length,
      model_features: data.features_count || "unknown"
    });
  } catch (err) {
    res.status(500).json({ 
      node_server: "healthy", 
      flask_api: "unavailable",
      error: err.message 
    });
  }
});

// Get model features
app.get("/api/features", async (req, res) => {
  try {
    const response = await fetch(`${FLASK_API}/features`);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch features", details: err.message });
  }
});

// Make prediction
app.post("/api/predict", async (req, res) => {
  try {
    // Forward request to Flask API
    const response = await fetch(`${FLASK_API}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
    
    if (!response.ok) {
      const error = await response.json();
      return res.status(response.status).json({ 
        error: "Prediction failed", 
        details: error.error || "Unknown error" 
      });
    }
    
    const data = await response.json();
    
    // Create record
    const record = {
      id: data.id || Date.now().toString(),
      input: req.body,
      result: {
        prediction: data.prediction,
        probability: data.probability,
        risk_level: data.risk_level,
        severity: data.severity,
        message: data.message,
        details: data.details
      },
      timestamp: data.timestamp || new Date().toISOString(),
    };
    
    // Add to history
    history.push(record);
    saveHistory();
    
    res.json(record);
  } catch (err) {
    console.error("Prediction error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// Get all predictions
app.get("/api/history", (req, res) => {
  res.json(history);
});

// Get prediction statistics
app.get("/api/stats", (req, res) => {
  if (history.length === 0) {
    return res.json({
      total_predictions: 0,
      icu_admissions: 0,
      non_icu: 0,
      average_probability: 0,
      icu_rate: "0.0%",
      recent_predictions: 0
    });
  }
  
  const total = history.length;
  const icuCount = history.filter(h => h.result.prediction === 1).length;
  const nonIcuCount = total - icuCount;
  const avgProb = history.reduce((sum, h) => sum + h.result.probability, 0) / total;
  
  // Get recent predictions (last 24 hours)
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recent = history.filter(h => new Date(h.timestamp) > oneDayAgo).length;
  
  res.json({
    total_predictions: total,
    icu_admissions: icuCount,
    non_icu: nonIcuCount,
    average_probability: parseFloat(avgProb.toFixed(3)),
    icu_rate: `${((icuCount / total) * 100).toFixed(1)}%`,
    recent_predictions: recent,
    severity_distribution: {
      critical: history.filter(h => h.result.severity === "critical").length,
      warning: history.filter(h => h.result.severity === "warning").length,
      stable: history.filter(h => h.result.severity === "stable").length
    }
  });
});

// Delete a prediction
app.delete("/api/history/:id", (req, res) => {
  const id = req.params.id;
  const initialLength = history.length;
  
  history = history.filter(h => h.id !== id);
  
  if (history.length < initialLength) {
    saveHistory();
    res.json({ 
      success: true, 
      message: `Prediction ${id} deleted successfully`,
      remaining_predictions: history.length 
    });
  } else {
    res.status(404).json({ 
      success: false, 
      error: `Prediction ${id} not found` 
    });
  }
});

// Clear all predictions
app.delete("/api/history/clear", (req, res) => {
  const count = history.length;
  history = [];
  saveHistory();
  
  res.json({ 
    success: true, 
    message: `All ${count} predictions cleared successfully` 
  });
});

// Get specific prediction by ID
app.get("/api/history/:id", (req, res) => {
  const id = req.params.id;
  const prediction = history.find(h => h.id === id);
  
  if (prediction) {
    res.json(prediction);
  } else {
    res.status(404).json({ error: `Prediction ${id} not found` });
  }
});

// Example data endpoint
app.get("/api/example", (req, res) => {
  res.json({
    age: 65,
    gender: 1,
    heart_rate: 120.5,
    bp_sys: 145.0,
    bp_dia: 90.0,
    respiratory_rate: 22.0,
    oxygen_saturation: 92.0,
    temperature: 37.8,
    wbc: 12.0,
    crp: 45.0,
    comorbidities: 2
  });
});

// Server status
app.get("/api/status", (req, res) => {
  res.json({
    server: "running",
    port: 8000,
    flask_endpoint: FLASK_API,
    uptime: process.uptime(),
    memory_usage: process.memoryUsage(),
    total_predictions_stored: history.length
  });
});

// Start server
const PORT = 8000;
app.listen(PORT, () => {
  console.log(`🚀 Node.js server running on port ${PORT}`);
  console.log(`📊 Endpoints:`);
  console.log(`   GET  /api/health           - Health check`);
  console.log(`   GET  /api/features         - Model features`);
  console.log(`   POST /api/predict          - Make prediction`);
  console.log(`   GET  /api/history          - All predictions`);
  console.log(`   GET  /api/history/:id      - Specific prediction`);
  console.log(`   GET  /api/stats            - Prediction statistics`);
  console.log(`   DELETE /api/history/:id    - Delete prediction`);
  console.log(`   DELETE /api/history/clear  - Clear all predictions`);
  console.log(`   GET  /api/example          - Example patient data`);
  console.log(`   GET  /api/status           - Server status`);
  console.log(`\n📈 Flask API: ${FLASK_API}`);
  console.log(`💾 History file: ${historyPath}`);
  console.log(`📁 Total predictions loaded: ${history.length}`);
});