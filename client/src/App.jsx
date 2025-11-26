import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, 
  Heart, 
  Thermometer, 
  Gauge, 
  User, 
  Clock,
  Stethoscope,
  Trash2,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Loader2
} from "lucide-react";
import History from "./components/History";

export default function App() {
  const initial = {
    age: "", gender: 0, heart_rate: "", bp_sys: "", bp_dia: "",
    respiratory_rate: "", oxygen_saturation: "", temperature: "",
    wbc: "", crp: "", comorbidities: 0
  };

  const [form, setForm] = useState(initial);
  const [record, setRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Required field validation
    Object.keys(initial).forEach(key => {
      if (!form[key] && form[key] !== 0) {
        newErrors[key] = "This field is required";
      }
    });

    // Numeric validation
    const numericFields = ['age', 'heart_rate', 'bp_sys', 'bp_dia', 'respiratory_rate', 'oxygen_saturation', 'temperature', 'wbc', 'crp'];
    numericFields.forEach(field => {
      if (form[field] && isNaN(form[field])) {
        newErrors[field] = "Must be a number";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    const payload = {
      age: parseInt(form.age), gender: parseInt(form.gender),
      heart_rate: parseFloat(form.heart_rate), bp_sys: parseFloat(form.bp_sys),
      bp_dia: parseFloat(form.bp_dia), respiratory_rate: parseFloat(form.respiratory_rate),
      oxygen_saturation: parseFloat(form.oxygen_saturation), temperature: parseFloat(form.temperature),
      wbc: parseFloat(form.wbc), crp: parseFloat(form.crp), comorbidities: parseInt(form.comorbidities)
    };

    try {
      const res = await fetch("http://localhost:8000/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setRecord(data);
    } catch (error) {
      console.error("Prediction error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const inputFields = [
    { key: "age", label: "Age", icon: User, type: "number", placeholder: "Enter age" },
    { key: "gender", label: "Gender", icon: User, type: "select", options: ["Select Gender", "Male", "Female"] },
    { key: "heart_rate", label: "Heart Rate", icon: Heart, type: "number", placeholder: "bpm" },
    { key: "bp_sys", label: "BP Systolic", icon: Activity, type: "number", placeholder: "mmHg" },
    { key: "bp_dia", label: "BP Diastolic", icon: Activity, type: "number", placeholder: "mmHg" },
    { key: "respiratory_rate", label: "Respiratory Rate", icon: Gauge, type: "number", placeholder: "breaths/min" },
    { key: "oxygen_saturation", label: "O₂ Saturation", icon: Activity, type: "number", placeholder: "%" },
    { key: "temperature", label: "Temperature", icon: Thermometer, type: "number", placeholder: "°C" },
    { key: "wbc", label: "WBC Count", icon: Stethoscope, type: "number", placeholder: "x10⁹/L" },
    { key: "crp", label: "CRP Level", icon: Stethoscope, type: "number", placeholder: "mg/L" },
    { key: "comorbidities", label: "Comorbidities", icon: Stethoscope, type: "select", options: ["Select Count", "0", "1", "2", "3+"] }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-600 rounded-2xl">
              <Stethoscope className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800 font-['Inter']">
              ICU Admission Predictor
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Advanced machine learning tool to assess patient criticality and predict ICU admission requirements
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-800 font-['Inter']">
                Patient Assessment
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {inputFields.map(({ key, label, icon: Icon, type, placeholder, options }) => (
                  <motion.div
                    key={key}
                    whileHover={{ scale: 1.02 }}
                    className="space-y-2"
                  >
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Icon className="w-4 h-4" />
                      {label}
                    </label>
                    
                    {type === "select" ? (
                      <select
                        name={key}
                        value={form[key]}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                          errors[key] ? "border-red-500" : "border-gray-300"
                        }`}
                      >
                        {options?.map((option, index) => (
                          <option key={index} value={index - 1}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={type}
                        name={key}
                        value={form[key]}
                        onChange={handleChange}
                        placeholder={placeholder}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                          errors[key] ? "border-red-500" : "border-gray-300"
                        }`}
                      />
                    )}
                    
                    {errors[key] && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-500 text-xs flex items-center gap-1"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        {errors[key]}
                      </motion.p>
                    )}
                  </motion.div>
                ))}
              </div>

              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: isLoading ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing Patient Data...
                  </>
                ) : (
                  <>
                    <Stethoscope className="w-5 h-5" />
                    Predict ICU Admission
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* Results Section */}
          <div className="space-y-8">
            <AnimatePresence>
              {record && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white rounded-2xl shadow-xl p-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className={`p-2 rounded-lg ${
                      record.prediction === 1 ? "bg-red-100" : "bg-green-100"
                    }`}>
                      {record.prediction === 1 ? (
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800 font-['Inter']">
                      Prediction Result
                    </h2>
                  </div>

                  <div className={`p-6 rounded-xl border-2 ${
                    record.prediction === 1 
                      ? "border-red-200 bg-red-50" 
                      : "border-green-200 bg-green-50"
                  }`}>
                    <div className="text-center mb-4">
                      <div className={`text-4xl font-bold mb-2 ${
                        record.prediction === 1 ? "text-red-600" : "text-green-600"
                      }`}>
                        {record.prediction === 1 ? "CRITICAL" : "STABLE"}
                      </div>
                      <p className={`text-lg font-medium ${
                        record.prediction === 1 ? "text-red-700" : "text-green-700"
                      }`}>
                        {record.prediction === 1 
                          ? "ICU Admission Recommended" 
                          : "Regular Monitoring Recommended"
                        }
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center p-3 bg-white rounded-lg">
                        <div className="font-semibold text-gray-600">Confidence</div>
                        <div className="text-2xl font-bold text-blue-600">
                          {((record.probability || 0.5) * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div className="text-center p-3 bg-white rounded-lg">
                        <div className="font-semibold text-gray-600">Risk Level</div>
                        <div className={`text-2xl font-bold ${
                          record.prediction === 1 ? "text-red-600" : "text-green-600"
                        }`}>
                          {record.prediction === 1 ? "High" : "Low"}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* History Component */}
            <History />
          </div>
        </div>
      </div>
    </div>
  );
}