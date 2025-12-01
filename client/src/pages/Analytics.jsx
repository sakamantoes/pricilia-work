// src/pages/Analytics.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Shield, Cpu } from 'lucide-react';
import StatsDashboard from '../components/StatsDashboard';

const Analytics = () => {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-4xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full text-white mb-6">
          <BarChart3 className="w-5 h-5" />
          <span className="font-medium">Real-time Analytics</span>
        </div>
        
        <h1 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-4">
          Advanced Performance Insights
        </h1>
        <p className="text-xl text-gray-600">
          Comprehensive analytics dashboard showing prediction trends, model performance,
          and system metrics for data-driven decision making.
        </p>
      </motion.div>

      {/* Key Benefits */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 bg-white rounded-2xl shadow-lg text-center"
        >
          <div className="inline-block p-3 bg-blue-100 rounded-xl mb-4">
            <BarChart3 className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Visual Analytics</h3>
          <p className="text-gray-600">
            Interactive charts and graphs for easy data interpretation
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 bg-white rounded-2xl shadow-lg text-center"
        >
          <div className="inline-block p-3 bg-green-100 rounded-xl mb-4">
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Trend Analysis</h3>
          <p className="text-gray-600">
            Track prediction patterns and identify emerging trends
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-6 bg-white rounded-2xl shadow-lg text-center"
        >
          <div className="inline-block p-3 bg-red-100 rounded-xl mb-4">
            <Shield className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Risk Monitoring</h3>
          <p className="text-gray-600">
            Monitor high-risk cases and severity distribution in real-time
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-6 bg-white rounded-2xl shadow-lg text-center"
        >
          <div className="inline-block p-3 bg-purple-100 rounded-xl mb-4">
            <Cpu className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">AI Performance</h3>
          <p className="text-gray-600">
            Track model accuracy, confidence scores, and system metrics
          </p>
        </motion.div>
      </div>

      {/* Main Dashboard */}
      <StatsDashboard />

      {/* Data Disclaimer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 border border-gray-200"
      >
        <div className="flex items-start gap-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Shield className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Data Privacy & Security</h3>
            <p className="text-gray-600">
              All patient data is anonymized and encrypted. Analytics are presented in aggregate form
              to protect patient privacy while providing valuable insights for clinical decision-making.
              The system complies with HIPAA and GDPR regulations.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Analytics;