// src/components/History.jsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Trash2, 
  Calendar, 
  Clock,
  AlertTriangle,
  CheckCircle,
  Download,
  RefreshCw,
  Eye,
  ChevronDown,
  ChevronUp,
  X,
  User,
  Activity,
  Thermometer,
  Heart,
  Wind,
  TrendingUp,  // Add this import
  ArrowRight 
} from "lucide-react";

export default function History() {
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  const API_BASE = "http://localhost:8000/api";

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/history`);
      const data = await res.json();
      setRecords(data);
    } catch (error) {
      console.error("Error fetching history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const deleteRecord = async (id) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      try {
        await fetch(`${API_BASE}/history/${id}`, { 
          method: "DELETE" 
        });
        fetchHistory();
      } catch (error) {
        console.error("Error deleting record:", error);
      }
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(records, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `icu-predictions-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearAllHistory = async () => {
    if (window.confirm("Are you sure you want to delete ALL history records? This action cannot be undone.")) {
      try {
        const response = await fetch(`${API_BASE}/history/clear`, {
          method: 'DELETE'
        });
        if (response.ok) {
          setRecords([]);
        }
      } catch (error) {
        console.error("Error clearing history:", error);
      }
    }
  };

  const filteredRecords = records.filter(record => {
    // Search filter
    const searchMatch = searchTerm === "" || 
      record.id.toString().includes(searchTerm) ||
      JSON.stringify(record.input).toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.result.risk_level.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Prediction filter
    const filterMatch = selectedFilter === "all" || 
      (selectedFilter === "icu" && record.result.prediction === 1) ||
      (selectedFilter === "non-icu" && record.result.prediction === 0);
    
    return searchMatch && filterMatch;
  });

  const getRiskBadge = (prediction, riskLevel) => {
    if (prediction === 1) {
      return (
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 border border-red-200">
          <AlertTriangle className="w-4 h-4" />
          <span>High Risk</span>
        </div>
      );
    } else {
      const color = riskLevel === "MODERATE" 
        ? "bg-orange-100 text-orange-800 border-orange-200"
        : "bg-green-100 text-green-800 border-green-200";
      
      return (
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${color}`}>
          <CheckCircle className="w-4 h-4" />
          <span>{riskLevel === "MODERATE" ? "Medium Risk" : "Low Risk"}</span>
        </div>
      );
    }
  };

  const getConfidenceBar = (probability) => {
    const percentage = (probability * 100).toFixed(1);
    let color = "bg-green-500";
    if (probability > 0.7) color = "bg-red-500";
    else if (probability > 0.4) color = "bg-orange-500";

    return (
      <div className="flex items-center gap-3">
        <div className="w-32 bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full ${color}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="font-medium text-gray-900">{percentage}%</span>
      </div>
    );
  };

  const getVitalIcon = (type) => {
    switch(type) {
      case 'heart_rate': return Heart;
      case 'temperature': return Thermometer;
      case 'oxygen_saturation': return Wind;
      case 'bp_sys': return Activity;
      default: return Activity;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl p-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Clock className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Prediction History</h2>
            <p className="text-gray-600">Review and manage all patient assessments</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <svg className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Predictions</option>
            <option value="icu">ICU Required</option>
            <option value="non-icu">Non-ICU</option>
          </select>

          <motion.button
            onClick={exportData}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            disabled={records.length === 0}
          >
            <Download className="w-4 h-4" />
            Export
          </motion.button>

          <motion.button
            onClick={fetchHistory}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </motion.button>
        </div>
      </div>

      {/* Stats Bar */}
      {records.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-xl">
            <p className="text-sm text-gray-600">Total Records</p>
            <p className="text-2xl font-bold text-gray-800">{records.length}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-xl">
            <p className="text-sm text-gray-600">ICU Cases</p>
            <p className="text-2xl font-bold text-gray-800">
              {records.filter(r => r.result.prediction === 1).length}
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-xl">
            <p className="text-sm text-gray-600">Non-ICU Cases</p>
            <p className="text-2xl font-bold text-gray-800">
              {records.filter(r => r.result.prediction === 0).length}
            </p>
          </div>
          <div className="bg-purple-50 p-4 rounded-xl">
            <p className="text-sm text-gray-600">Avg Confidence</p>
            <p className="text-2xl font-bold text-gray-800">
              {records.length > 0 
                ? ((records.reduce((sum, r) => sum + r.result.probability, 0) / records.length) * 100).toFixed(1)
                : "0.0"
              }%
            </p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mb-4" />
          <p className="text-gray-600">Loading history...</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            {records.length === 0 ? "No prediction records yet" : "No matching records found"}
          </h3>
          <p className="text-gray-600 mb-6">
            {records.length === 0 
              ? "Patient predictions will appear here after assessment." 
              : "Try adjusting your search or filter criteria."}
          </p>
          {records.length === 0 ? (
            <a 
              href="/predict"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
            >
              Make First Prediction
              <Activity className="w-4 h-4" />
            </a>
          ) : (
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedFilter("all");
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors"
            >
              Clear Filters
              <X className="w-4 h-4" />
            </button>
          )}
        </motion.div>
      ) : (
        <>
          {/* Table */}
          <div className="overflow-hidden rounded-xl border border-gray-200">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Risk Assessment
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Confidence
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <AnimatePresence>
                  {filteredRecords.map((record, index) => (
                    <React.Fragment key={record.id}>
                      <motion.tr
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                Patient {record.id.slice(-6).toUpperCase()}
                              </div>
                              <div className="text-sm text-gray-500">
                                Age: {record.input?.age || 'N/A'} | {record.input?.gender === 1 ? 'Male' : 'Female'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {getRiskBadge(record.result.prediction, record.result.risk_level)}
                          <div className="text-sm text-gray-600 mt-1">
                            {record.result.prediction === 1 ? 'ICU Admission Required' : 'Regular Monitoring'}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {getConfidenceBar(record.result.probability)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm text-gray-900">
                              <Calendar className="w-4 h-4" />
                              {new Date(record.timestamp).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Clock className="w-3 h-3" />
                              {new Date(record.timestamp).toLocaleTimeString()}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <motion.button
                              onClick={() => setExpandedRow(expandedRow === record.id ? null : record.id)}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                              title="View Details"
                            >
                              {expandedRow === record.id ? (
                                <ChevronUp className="w-4 h-4 text-gray-600" />
                              ) : (
                                <Eye className="w-4 h-4 text-gray-600" />
                              )}
                            </motion.button>
                            <motion.button
                              onClick={() => deleteRecord(record.id)}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Record"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>

                      {/* Expanded Row */}
                      <AnimatePresence>
                        {expandedRow === record.id && (
                          <motion.tr
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-blue-50"
                          >
                            <td colSpan="5" className="px-6 py-4">
                              <div className="grid md:grid-cols-2 gap-6">
                                {/* Patient Details */}
                                <div>
                                  <h4 className="font-semibold text-gray-800 mb-4">Patient Details</h4>
                                  <div className="grid grid-cols-2 gap-4">
                                    {Object.entries(record.input).map(([key, value]) => {
                                      const Icon = getVitalIcon(key);
                                      return (
                                        <div key={key} className="bg-white p-3 rounded-lg border">
                                          <div className="flex items-center gap-2 mb-1">
                                            <Icon className="w-4 h-4 text-gray-600" />
                                            <span className="text-sm font-medium text-gray-700">
                                              {key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                            </span>
                                          </div>
                                          <div className="text-lg font-bold text-gray-900">
                                            {typeof value === 'number' 
                                              ? value.toFixed(key === 'age' || key === 'comorbidities' ? 0 : 1)
                                              : value === 1 ? 'Male' : 'Female'
                                            }
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Prediction Details */}
                                <div>
                                  <h4 className="font-semibold text-gray-800 mb-4">Prediction Results</h4>
                                  <div className="space-y-4">
                                    <div className="bg-white p-4 rounded-xl border">
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-gray-700">Risk Level</span>
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                          record.result.risk_level === 'HIGH' ? 'bg-red-100 text-red-800' :
                                          record.result.risk_level === 'MODERATE' ? 'bg-orange-100 text-orange-800' :
                                          'bg-green-100 text-green-800'
                                        }`}>
                                          {record.result.risk_level}
                                        </span>
                                      </div>
                                      <div className="text-xl font-bold text-gray-800 mb-2">
                                        {record.result.message}
                                      </div>
                                      <p className="text-gray-600 text-sm">
                                        {record.result.details?.recommendation || 'No additional recommendations provided.'}
                                      </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="bg-white p-4 rounded-xl border">
                                        <div className="text-sm text-gray-600 mb-1">Confidence Score</div>
                                        <div className="text-2xl font-bold text-gray-800">
                                          {(record.result.probability * 100).toFixed(1)}%
                                        </div>
                                      </div>
                                      <div className="bg-white p-4 rounded-xl border">
                                        <div className="text-sm text-gray-600 mb-1">Urgency Level</div>
                                        <div className="text-lg font-bold text-gray-800">
                                          {record.result.details?.urgency || 'Normal'}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </motion.tr>
                        )}
                      </AnimatePresence>
                    </React.Fragment>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Footer Actions */}
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {filteredRecords.length} of {records.length} records
              {searchTerm && ` matching "${searchTerm}"`}
            </div>
            
            <div className="flex gap-2">
              {records.length > 0 && (
                <motion.button
                  onClick={clearAllHistory}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                >
                  Clear All History
                </motion.button>
              )}
              
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm"
              >
                Scroll to Top
              </button>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}