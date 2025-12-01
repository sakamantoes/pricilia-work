// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Activity,
  TrendingUp,
  AlertTriangle,
  Users,
  Clock,
  Calendar,
  Heart,
  Thermometer,
  Wind,
  Shield,
  Brain,
  Zap,
  ArrowRight,
  RefreshCw,
  Download,
  Bell,
  Cpu
} from 'lucide-react';
import { api } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentPredictions, setRecentPredictions] = useState([]);
  const [systemHealth, setSystemHealth] = useState({ healthy: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    
    // Refresh data every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsData, historyData, healthData] = await Promise.all([
        api.getStats(),
        api.getHistory(),
        api.health()
      ]);
      
      setStats(statsData);
      setRecentPredictions(historyData.slice(0, 5));
      setSystemHealth(healthData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'New Assessment',
      description: 'Predict ICU admission risk',
      icon: Activity,
      color: 'bg-blue-500',
      link: '/predict',
      action: 'Start'
    },
    {
      title: 'View History',
      description: 'Check previous predictions',
      icon: Clock,
      color: 'bg-purple-500',
      link: '/history',
      action: 'Browse'
    },
    {
      title: 'Analytics',
      description: 'View performance metrics',
      icon: TrendingUp,
      color: 'bg-green-500',
      link: '/analytics',
      action: 'Analyze'
    },
    {
      title: 'Export Data',
      description: 'Download reports',
      icon: Download,
      color: 'bg-orange-500',
      link: '#',
      action: 'Export'
    }
  ];

  const healthMetrics = [
    {
      name: 'Heart Rate',
      value: '85',
      unit: 'bpm',
      status: 'normal',
      icon: Heart,
      trend: 'stable'
    },
    {
      name: 'Temperature',
      value: '37.2',
      unit: '°C',
      status: 'normal',
      icon: Thermometer,
      trend: 'stable'
    },
    {
      name: 'O₂ Saturation',
      value: '97',
      unit: '%',
      status: 'good',
      icon: Wind,
      trend: 'up'
    },
    {
      name: 'BP',
      value: '120/80',
      unit: 'mmHg',
      status: 'normal',
      icon: Activity,
      trend: 'stable'
    }
  ];

  const systemMetrics = [
    {
      label: 'Model Accuracy',
      value: '95.2%',
      progress: 95,
      color: 'bg-green-500'
    },
    {
      label: 'Response Time',
      value: '1.2s',
      progress: 80,
      color: 'bg-blue-500'
    },
    {
      label: 'Uptime',
      value: '99.9%',
      progress: 99,
      color: 'bg-purple-500'
    },
    {
      label: 'Data Accuracy',
      value: '98.7%',
      progress: 98,
      color: 'bg-orange-500'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-8 text-white"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold mb-2">
              Welcome back, Dr. Medical Staff
            </h1>
            <p className="text-blue-100">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-blue-100">System Status</p>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${systemHealth.healthy ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                <p className="font-semibold text-lg">
                  {systemHealth.healthy ? 'All Systems Operational' : 'System Warning'}
                </p>
              </div>
            </div>
            <button className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors">
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats?.total_predictions || 0}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">Total Predictions</h3>
          <p className="text-gray-600 text-sm mt-1">Lifetime assessments</p>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center text-green-600 text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+12.5% from last month</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-100 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats?.icu_admissions || 0}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">ICU Admissions</h3>
          <p className="text-gray-600 text-sm mt-1">High-risk predictions</p>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center text-red-600 text-sm">
              <TrendingUp className="w-4 h-4 mr-1" />
              <span>+8.2% from last month</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-xl">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats?.recent_predictions || 0}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">Today's Assessments</h3>
          <p className="text-gray-600 text-sm mt-1">Last 24 hours</p>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center text-blue-600 text-sm">
              <Clock className="w-4 h-4 mr-1" />
              <span>Updated just now</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats?.icu_rate || '0%'}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">ICU Rate</h3>
          <p className="text-gray-600 text-sm mt-1">Admission percentage</p>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center text-purple-600 text-sm">
              <Calendar className="w-4 h-4 mr-1" />
              <span>This month</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions & Recent Predictions */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2"
        >
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">Quick Actions</h2>
              <button
                onClick={fetchDashboardData}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.title}
                    to={action.link}
                    className="group"
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group-hover:shadow-md"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className={`p-2 ${action.color} rounded-lg`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                      </div>
                      <h3 className="font-semibold text-gray-800 mb-1">{action.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{action.description}</p>
                      <span className="inline-block text-sm font-medium text-blue-600 group-hover:text-blue-700">
                        {action.action} →
                      </span>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* System Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 bg-white rounded-2xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-6">System Performance</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {systemMetrics.map((metric, index) => (
                <div key={metric.label}>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-700">{metric.label}</span>
                    <span className="font-semibold">{metric.value}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${metric.progress}%` }}
                      transition={{ delay: index * 0.1 + 0.5, duration: 1 }}
                      className={`h-2 rounded-full ${metric.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Recent Predictions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">Recent Predictions</h2>
            <Link 
              to="/history"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View All →
            </Link>
          </div>
          
          <div className="space-y-4">
            {recentPredictions.length > 0 ? (
              recentPredictions.map((prediction, index) => (
                <motion.div
                  key={prediction.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 border border-gray-200 rounded-xl hover:border-blue-200 hover:bg-blue-50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {prediction.result.prediction === 1 ? (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                      ) : (
                        <Shield className="w-4 h-4 text-green-500" />
                      )}
                      <span className={`text-sm font-medium ${
                        prediction.result.severity === 'critical' ? 'text-red-700' :
                        prediction.result.severity === 'warning' ? 'text-orange-700' :
                        'text-green-700'
                      }`}>
                        {prediction.result.risk_level}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(prediction.timestamp).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                  </div>
                  
                  <div className="mb-2">
                    <p className="text-sm text-gray-800 font-medium">
                      {prediction.result.prediction === 1 ? 'ICU Admission Recommended' : 'Regular Monitoring'}
                    </p>
                    <p className="text-xs text-gray-600">
                      Confidence: {(prediction.result.probability * 100).toFixed(1)}%
                    </p>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className={`h-1.5 rounded-full ${
                        prediction.result.probability > 0.7 ? 'bg-red-500' :
                        prediction.result.probability > 0.4 ? 'bg-orange-500' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${prediction.result.probability * 100}%` }}
                    />
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Activity className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No recent predictions</p>
                <p className="text-sm mt-1">Start by making a new assessment</p>
              </div>
            )}
          </div>

          {/* Health Metrics */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="font-semibold text-gray-800 mb-4">Average Health Metrics</h3>
            <div className="space-y-3">
              {healthMetrics.map((metric) => {
                const Icon = metric.icon;
                return (
                  <div key={metric.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-gray-600" />
                      <span className="text-sm text-gray-700">{metric.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-gray-800">
                        {metric.value}
                        <span className="text-gray-600 ml-1">{metric.unit}</span>
                      </span>
                      <span className={`text-xs ml-2 ${
                        metric.trend === 'up' ? 'text-green-600' :
                        metric.trend === 'down' ? 'text-red-600' :
                        'text-gray-500'
                      }`}>
                        {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* AI Features */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl p-8 border border-blue-100"
      >
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Advanced AI-Powered Predictions
            </h2>
            <p className="text-gray-600 mb-6">
              Our machine learning model is trained on thousands of clinical cases to provide 
              accurate ICU admission predictions with 95% confidence. Real-time analysis helps 
              medical professionals make informed decisions faster.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Deep Learning Model</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                <span className="font-medium">HIPAA Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-orange-600" />
                <span className="font-medium">Real-time Processing</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 border">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl mb-4">
                <Cpu className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">95.2% Accuracy</h3>
              <p className="text-gray-600">
                Model performance score based on validation data
              </p>
              <button className="mt-4 w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                Learn About Our AI
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;