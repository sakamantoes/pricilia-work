// src/pages/History.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  X,
  FileText,
  User,
  TrendingUp,  // Add this import
  ArrowRight 
} from 'lucide-react';
import {api} from '../services/api';

const History = () => {
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    riskLevel: 'all',
    prediction: 'all',
    dateRange: 'all'
  });
  const [expandedRow, setExpandedRow] = useState(null);
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    filterHistory();
  }, [history, searchTerm, selectedFilters]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const [historyData, statsData] = await Promise.all([
        api.getHistory(),
        api.getStats()
      ]);
      setHistory(historyData);
      setFilteredHistory(historyData);
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterHistory = () => {
    let filtered = [...history];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        JSON.stringify(item.input).toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Risk level filter
    if (selectedFilters.riskLevel !== 'all') {
      filtered = filtered.filter(item => 
        item.result.risk_level === selectedFilters.riskLevel.toUpperCase()
      );
    }

    // Prediction filter
    if (selectedFilters.prediction !== 'all') {
      const predictionValue = selectedFilters.prediction === 'icu' ? 1 : 0;
      filtered = filtered.filter(item => 
        item.result.prediction === predictionValue
      );
    }

    // Date range filter (simplified)
    if (selectedFilters.dateRange !== 'all') {
      const now = new Date();
      let cutoffDate = new Date();
      
      switch (selectedFilters.dateRange) {
        case 'today':
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          cutoffDate.setMonth(now.getMonth() - 1);
          break;
        default:
          break;
      }

      if (selectedFilters.dateRange !== 'all') {
        filtered = filtered.filter(item => 
          new Date(item.timestamp) >= cutoffDate
        );
      }
    }

    setFilteredHistory(filtered);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this prediction?')) {
      try {
        await api.deletePrediction(id);
        setHistory(prev => prev.filter(item => item.id !== id));
        setSelectedRows(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      } catch (error) {
        console.error('Error deleting prediction:', error);
      }
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedRows.size === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedRows.size} selected predictions?`)) {
      try {
        const promises = Array.from(selectedRows).map(id => api.deletePrediction(id));
        await Promise.all(promises);
        setHistory(prev => prev.filter(item => !selectedRows.has(item.id)));
        setSelectedRows(new Set());
      } catch (error) {
        console.error('Error deleting predictions:', error);
      }
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to delete all predictions? This action cannot be undone.')) {
      try {
        await api.clearHistory();
        setHistory([]);
        setSelectedRows(new Set());
      } catch (error) {
        console.error('Error clearing history:', error);
      }
    }
  };

  const toggleRowSelection = (id) => {
    const newSet = new Set(selectedRows);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedRows(newSet);
  };

  const toggleAllSelection = () => {
    if (selectedRows.size === filteredHistory.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredHistory.map(item => item.id)));
    }
  };

  const exportData = () => {
    const dataToExport = selectedRows.size > 0 
      ? history.filter(item => selectedRows.has(item.id))
      : history;
    
    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `icu-predictions-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getRiskBadge = (riskLevel) => {
    const colors = {
      HIGH: 'bg-red-100 text-red-800 border-red-200',
      MODERATE: 'bg-orange-100 text-orange-800 border-orange-200',
      LOW: 'bg-green-100 text-green-800 border-green-200'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${colors[riskLevel]}`}>
        {riskLevel}
      </span>
    );
  };

  const getPredictionIcon = (prediction) => {
    return prediction === 1 ? (
      <AlertTriangle className="w-4 h-4 text-red-500" />
    ) : (
      <CheckCircle className="w-4 h-4 text-green-500" />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Prediction History</h1>
          <p className="text-gray-600 mt-2">
            View and manage all ICU admission predictions
          </p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <button
            onClick={exportData}
            disabled={history.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            Export {selectedRows.size > 0 ? `(${selectedRows.size})` : ''}
          </button>
          
          <button
            onClick={fetchHistory}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Predictions</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {stats?.total_predictions || 0}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-xl">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">ICU Cases</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {stats?.icu_admissions || 0}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Average Confidence</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {stats?.average_probability ? (stats.average_probability * 100).toFixed(1) : 0}%
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-xl">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">ICU Rate</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {stats?.icu_rate || '0%'}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-xl">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg p-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search predictions by ID or patient data..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-4 py-2">
              <Filter className="w-4 h-4 text-gray-600" />
              <select
                value={selectedFilters.riskLevel}
                onChange={(e) => setSelectedFilters(prev => ({ ...prev, riskLevel: e.target.value }))}
                className="bg-transparent border-none focus:outline-none focus:ring-0"
              >
                <option value="all">All Risk Levels</option>
                <option value="high">High Risk</option>
                <option value="moderate">Moderate Risk</option>
                <option value="low">Low Risk</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-4 py-2">
              <Filter className="w-4 h-4 text-gray-600" />
              <select
                value={selectedFilters.prediction}
                onChange={(e) => setSelectedFilters(prev => ({ ...prev, prediction: e.target.value }))}
                className="bg-transparent border-none focus:outline-none focus:ring-0"
              >
                <option value="all">All Predictions</option>
                <option value="icu">ICU Required</option>
                <option value="non-icu">Non-ICU</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-4 py-2">
              <Calendar className="w-4 h-4 text-gray-600" />
              <select
                value={selectedFilters.dateRange}
                onChange={(e) => setSelectedFilters(prev => ({ ...prev, dateRange: e.target.value }))}
                className="bg-transparent border-none focus:outline-none focus:ring-0"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
              </select>
            </div>

            {(searchTerm || selectedFilters.riskLevel !== 'all' || selectedFilters.prediction !== 'all' || selectedFilters.dateRange !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedFilters({
                    riskLevel: 'all',
                    prediction: 'all',
                    dateRange: 'all'
                  });
                }}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
              >
                <X className="w-4 h-4" />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Selected Actions */}
        {selectedRows.size > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 pt-4 border-t border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-700">
                  {selectedRows.size} predictions selected
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleDeleteSelected}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Selected
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* History Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg overflow-hidden"
      >
        {filteredHistory.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No predictions found</h3>
            <p className="text-gray-600 mb-6">
              {history.length === 0 
                ? "You haven't made any predictions yet. Start by making an assessment."
                : "No predictions match your current filters."
              }
            </p>
            {history.length === 0 ? (
              <a
                href="/predict"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              >
                Make First Prediction
                <ArrowRight className="w-4 h-4" />
              </a>
            ) : (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedFilters({
                    riskLevel: 'all',
                    prediction: 'all',
                    dateRange: 'all'
                  });
                }}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
              >
                Clear Filters
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <input
                        type="checkbox"
                        checked={filteredHistory.length > 0 && selectedRows.size === filteredHistory.length}
                        onChange={toggleAllSelection}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Patient Info
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Prediction
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Risk Level
                    </th>
                    <th className="px6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Confidence
                    </th>
                    <th className="px6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Timestamp
                    </th>
                    <th className="px6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <AnimatePresence>
                    {filteredHistory.map((item) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className={`hover:bg-gray-50 ${
                          expandedRow === item.id ? 'bg-blue-50' : ''
                        }`}
                      >
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedRows.has(item.id)}
                            onChange={() => toggleRowSelection(item.id)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                PT-{item.id.slice(-8).toUpperCase()}
                              </div>
                              <div className="text-sm text-gray-500">
                                Age: {item.input?.age || 'N/A'} | Gender: {item.input?.gender === 1 ? 'Male' : 'Female'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {getPredictionIcon(item.result.prediction)}
                            <span className={`font-medium ${
                              item.result.prediction === 1 ? 'text-red-700' : 'text-green-700'
                            }`}>
                              {item.result.prediction === 1 ? 'ICU Required' : 'Regular Care'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {getRiskBadge(item.result.risk_level)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  item.result.probability > 0.7 ? 'bg-red-500' :
                                  item.result.probability > 0.4 ? 'bg-orange-500' :
                                  'bg-green-500'
                                }`}
                                style={{ width: `${item.result.probability * 100}%` }}
                              />
                            </div>
                            <span className="font-medium text-gray-900">
                              {(item.result.probability * 100).toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm text-gray-900">
                              <Calendar className="w-3 h-3" />
                              {new Date(item.timestamp).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <Clock className="w-3 h-3" />
                              {new Date(item.timestamp).toLocaleTimeString()}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setExpandedRow(expandedRow === item.id ? null : item.id)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                              title="View Details"
                            >
                              {expandedRow === item.id ? (
                                <ChevronUp className="w-4 h-4 text-gray-600" />
                              ) : (
                                <Eye className="w-4 h-4 text-gray-600" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing <span className="font-medium">{filteredHistory.length}</span> of{' '}
                  <span className="font-medium">{history.length}</span> predictions
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Scroll to Top
                  </button>
                  
                  {history.length > 100 && (
                    <button
                      onClick={handleClearAll}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Clear All History
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </motion.div>

      {/* Expanded Row Details */}
      <AnimatePresence>
        {expandedRow && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            {(() => {
              const item = history.find(h => h.id === expandedRow);
              if (!item) return null;

              return (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-800">Prediction Details</h3>
                    <button
                      onClick={() => setExpandedRow(null)}
                      className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                      <X className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Patient Information */}
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-4">Patient Information</h4>
                      <div className="space-y-3">
                        {Object.entries(item.input).map(([key, value]) => (
                          <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                            <span className="text-gray-600 capitalize">
                              {key.replace('_', ' ')}
                            </span>
                            <span className="font-medium text-gray-800">
                              {typeof value === 'number' && key !== 'gender' 
                                ? value.toFixed(key === 'age' || key === 'comorbidities' ? 0 : 1)
                                : key === 'gender' 
                                  ? value === 1 ? 'Male' : 'Female'
                                  : value
                              }
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Prediction Details */}
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-4">Prediction Results</h4>
                      <div className="space-y-4">
                        <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-700">Risk Assessment</span>
                            {getRiskBadge(item.result.risk_level)}
                          </div>
                          <div className="text-2xl font-bold text-gray-800 mb-1">
                            {item.result.prediction === 1 ? 'ICU Admission Required' : 'Regular Monitoring'}
                          </div>
                          <p className="text-gray-600">{item.result.message}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-gray-50 rounded-xl">
                            <div className="text-sm text-gray-600 mb-1">Confidence Score</div>
                            <div className="text-2xl font-bold text-gray-800">
                              {(item.result.probability * 100).toFixed(1)}%
                            </div>
                          </div>
                          
                          <div className="p-4 bg-gray-50 rounded-xl">
                            <div className="text-sm text-gray-600 mb-1">Severity</div>
                            <div className={`text-lg font-semibold ${
                              item.result.severity === 'critical' ? 'text-red-600' :
                              item.result.severity === 'warning' ? 'text-orange-600' :
                              'text-green-600'
                            }`}>
                              {item.result.severity?.toUpperCase()}
                            </div>
                          </div>
                        </div>

                        <div className="p-4 border border-gray-200 rounded-xl">
                          <h5 className="font-medium text-gray-800 mb-2">Recommendation</h5>
                          <p className="text-gray-600">{item.result.details?.recommendation}</p>
                          <div className="mt-3 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              Created: {new Date(item.timestamp).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          // Navigate to predict page with this data
                          window.location.href = `/predict`;
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Create Similar Assessment
                      </button>
                      <button
                        onClick={() => {
                          const dataStr = JSON.stringify(item, null, 2);
                          const dataBlob = new Blob([dataStr], { type: 'application/json' });
                          const url = URL.createObjectURL(dataBlob);
                          const link = document.createElement('a');
                          link.href = url;
                          link.download = `prediction-${item.id}.json`;
                          link.click();
                        }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                      >
                        Export This Record
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default History;