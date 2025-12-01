// src/components/ResultsDisplay.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { 
  AlertTriangle, 
  CheckCircle, 
  Activity, 
  TrendingUp, 
  Clock, 
  Download,
  Share2,
  User,
  Heart,
  Thermometer,
  Droplets,
  Brain
} from 'lucide-react';

const ResultsDisplay = ({ result, patientData }) => {
  if (!result) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
        <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No Results Yet</h3>
        <p className="text-gray-500">Submit patient data to get risk assessment results.</p>
      </div>
    );
  }

  // Default data structure based on your screenshot
  const defaultResult = {
    risk_level: 'LOW',
    severity: 'stable',
    prediction: 0, // 0 = not required, 1 = recommended
    probability: 0.85,
    message: 'Patient is stable. Monitor regularly.',
    timestamp: new Date().toISOString(),
    details: {
      recommendation: 'Continue current treatment plan',
      urgency: 'Non-urgent',
      confidence: 'High'
    },
    // New detailed sections
    vitals: {
      heart_rate: { value: 72, unit: 'bpm', status: 'normal' },
      blood_pressure: { value: '120/80', unit: 'mmHg', status: 'normal' },
      temperature: { value: 36.8, unit: '°C', status: 'normal' },
      oxygen_saturation: { value: 98, unit: '%', status: 'normal' },
      respiratory_rate: { value: 16, unit: 'breaths/min', status: 'normal' }
    },
    factors: {
      contributing: ['Normal vitals', 'No comorbidities'],
      risk_factors: ['Age > 65', 'History of hypertension'],
      protective_factors: ['Regular exercise', 'Non-smoker']
    },
    metrics: {
      score: 0.15, // Risk score 0-1
      percentile: 25, // Lower percentile = lower risk
      trend: 'stable'
    }
  };

  // Merge provided result with defaults
  const displayResult = { ...defaultResult, ...result };

  const getRiskColor = (risk) => {
    switch(risk) {
      case 'HIGH': return 'from-red-500 to-orange-500';
      case 'MODERATE': return 'from-orange-500 to-yellow-500';
      case 'LOW': return 'from-green-500 to-emerald-500';
      default: return 'from-blue-500 to-cyan-500';
    }
  };

  const getSeverityIcon = (severity) => {
    switch(severity) {
      case 'critical': return AlertTriangle;
      case 'warning': return AlertTriangle;
      case 'stable': return CheckCircle;
      default: return Activity;
    }
  };

  const SeverityIcon = getSeverityIcon(displayResult.severity);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl shadow-xl overflow-hidden"
    >
      {/* Result Header */}
      <div className={`bg-gradient-to-r ${getRiskColor(displayResult.risk_level)} p-6`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <SeverityIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Risk Assessment Result</h2>
              <p className="text-white/90">AI-powered prediction analysis</p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-2">
            <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
              <Download className="w-5 h-5 text-white" />
            </button>
            <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
              <Share2 className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Patient Info */}
        {patientData && (
          <div className="mb-6 p-4 bg-blue-50 rounded-xl">
            <div className="flex items-center space-x-3">
              <User className="w-5 h-5 text-blue-600" />
              <div>
                <h4 className="font-medium text-gray-800">
                  Patient: {patientData.name || 'Not specified'}
                </h4>
                <p className="text-sm text-gray-600">
                  Age: {patientData.age || 'N/A'} • ID: {patientData.id || 'N/A'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Result Card */}
        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          <motion.div 
            initial={{ x: -20 }}
            animate={{ x: 0 }}
            className="lg:col-span-2 p-6 border rounded-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Prediction Summary</h3>
                <p className="text-gray-600">Based on patient vitals assessment</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                displayResult.severity === 'critical' ? 'bg-red-100 text-red-800' :
                displayResult.severity === 'warning' ? 'bg-orange-100 text-orange-800' :
                'bg-green-100 text-green-800'
              }`}>
                {displayResult.risk_level} RISK
              </span>
            </div>

            <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-gray-700">ICU Admission</span>
          <motion.span 
            animate={displayResult.prediction === 1 ? {
              scale: [1, 1.05, 1],
              boxShadow: [
                '0 0 0px rgba(220, 38, 38, 0.5)',
                '0 0 20px rgba(220, 38, 38, 0.8)',
                '0 0 0px rgba(220, 38, 38, 0.5)'
              ]
            } : {}}
            transition={displayResult.prediction === 1 ? {
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            } : {}}
            className={`font-bold text-lg px-4 py-2 rounded-xl transition-all ${
              displayResult.prediction === 1 
                ? 'text-white bg-gradient-to-r from-red-600 via-red-500 to-red-600 border-2 border-red-400' 
                : 'text-white bg-gradient-to-r from-green-600 via-emerald-500 to-green-600 border-2 border-emerald-400'
            }`}
          >
            {displayResult.prediction === 1 ? 'RECOMMENDED' : 'NOT REQUIRED'}
          </motion.span>
        </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Confidence Level</span>
                        <span className="font-semibold">{(displayResult.probability * 100).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${displayResult.probability * 100}%` }}
                          transition={{ duration: 1 }}
                          className={`h-full rounded-full ${
                            displayResult.probability > 0.7 ? 'bg-red-500' :
                            displayResult.probability > 0.4 ? 'bg-orange-500' :
                            'bg-green-500'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Risk Score */}
                    <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-700 font-medium">Risk Score</span>
                        <span className="text-xl font-bold text-blue-600">
                          {displayResult.metrics?.score?.toFixed(2) || 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Percentile: {displayResult.metrics?.percentile || 'N/A'}%</span>
                        <span>Trend: {displayResult.metrics?.trend || 'N/A'}</span>
                      </div>
                    </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ x: 20 }}
            animate={{ x: 0 }}
            className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl border"
          >
            <h3 className="font-semibold text-gray-800 mb-4">Recommendation</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <Activity className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-800">{displayResult.message}</p>
                  <p className="text-sm text-gray-600 mt-1">{displayResult.details?.recommendation}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-800">Urgency Level</p>
                  <p className="text-sm text-gray-600 mt-1">{displayResult.details?.urgency}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-800">Timestamp</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {new Date(displayResult.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Vitals Details */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Vital Signs</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {displayResult.vitals && Object.entries(displayResult.vitals).map(([key, vital]) => (
              <motion.div
                key={key}
                whileHover={{ scale: 1.02 }}
                className="p-4 bg-white border rounded-xl hover:shadow-md transition-shadow"
              >
                <div className="flex items-center space-x-2 mb-2">
                  {key === 'heart_rate' && <Heart className="w-4 h-4 text-red-500" />}
                  {key === 'blood_pressure' && <Activity className="w-4 h-4 text-blue-500" />}
                  {key === 'temperature' && <Thermometer className="w-4 h-4 text-orange-500" />}
                  {key === 'oxygen_saturation' && <Droplets className="w-4 h-4 text-cyan-500" />}
                  {key === 'respiratory_rate' && <Brain className="w-4 h-4 text-purple-500" />}
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {key.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-2xl font-bold text-gray-800">
                  {vital.value} <span className="text-sm text-gray-500">{vital.unit}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  vital.status === 'normal' ? 'bg-green-100 text-green-800' :
                  vital.status === 'warning' ? 'bg-orange-100 text-orange-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {vital.status}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Factors Analysis */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <div className="p-4 bg-green-50 rounded-xl border border-green-100">
            <h4 className="font-semibold text-green-800 mb-3">Protective Factors</h4>
            <ul className="space-y-2">
              {(displayResult.factors?.protective_factors || []).map((factor, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700">{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 bg-orange-50 rounded-xl border border-orange-100">
            <h4 className="font-semibold text-orange-800 mb-3">Risk Factors</h4>
            <ul className="space-y-2">
              {(displayResult.factors?.risk_factors || []).map((factor, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-orange-600" />
                  <span className="text-sm text-orange-700">{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
            <h4 className="font-semibold text-blue-800 mb-3">Contributing Factors</h4>
            <ul className="space-y-2">
              {(displayResult.factors?.contributing || []).map((factor, index) => (
                <li key={index} className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-700">{factor}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 pt-6 border-t">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            Export Report
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
          >
            Schedule Follow-up
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 bg-orange-600 text-white rounded-xl font-medium hover:bg-orange-700 transition-colors"
          >
            Request Second Opinion
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 bg-gray-200 text-gray-800 rounded-xl font-medium hover:bg-gray-300 transition-colors"
          >
            View Details
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default ResultsDisplay;