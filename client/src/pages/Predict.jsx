// src/pages/Predict.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import PatientForm from '../components/PatientForm';
import ResultsDisplay from '../components/ResultsDisplay';
import { api } from '../services/api';
import { Brain, Shield, Zap } from 'lucide-react';

const Predict = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.predict(formData);
      setResult(response);
    } catch (err) {
      setError(err.message || 'An error occurred during prediction');
      console.error('Prediction error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-gray-800 mb-4">ICU Admission Predictor</h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Advanced AI-powered tool for predicting ICU admission requirements based on patient vitals
          and clinical parameters with 95% accuracy.
        </p>
      </motion.div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 bg-white rounded-2xl shadow-lg"
        >
          <div className="p-3 bg-blue-100 rounded-xl w-fit mb-4">
            <Brain className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">AI-Powered</h3>
          <p className="text-gray-600">
            Machine learning model trained on thousands of clinical cases for accurate predictions.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 bg-white rounded-2xl shadow-lg"
        >
          <div className="p-3 bg-green-100 rounded-xl w-fit mb-4">
            <Shield className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Real-time Analysis</h3>
          <p className="text-gray-600">
            Instant assessment and risk stratification for timely clinical decision-making.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-6 bg-white rounded-2xl shadow-lg"
        >
          <div className="p-3 bg-purple-100 rounded-xl w-fit mb-4">
            <Zap className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Evidence-Based</h3>
          <p className="text-gray-600">
            Based on clinical guidelines and validated against real-world ICU admission data.
          </p>
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <PatientForm onSubmit={handleSubmit} loading={loading} />
          
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl"
            >
              <p className="text-red-700 font-medium">{error}</p>
            </motion.div>
          )}
        </div>

        <div>
          {result && <ResultsDisplay result={result} />}
          
          {!result && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex items-center justify-center p-8 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border-2 border-dashed border-gray-300"
            >
              <div className="text-center">
                <div className="inline-block p-4 bg-blue-100 rounded-2xl mb-4">
                  <Brain className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  No Assessment Yet
                </h3>
                <p className="text-gray-600 max-w-sm">
                  Enter patient vitals on the left to get an AI-powered ICU admission prediction.
                  Results will appear here automatically.
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Predict;