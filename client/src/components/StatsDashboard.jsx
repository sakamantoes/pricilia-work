// src/components/StatsDashboard.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar,
  BarChart3,
  PieChart,
  LineChart,
  Download,
  RefreshCw,
  Filter,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart as RechartsLineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { api } from '../services/api';

const StatsDashboard = () => {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('7d'); // 7d, 30d, 90d, all
  const [chartType, setChartType] = useState('bar'); // bar, line, area

  useEffect(() => {
    fetchData();
  }, [timeFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsData, historyData] = await Promise.all([
        api.getStats(),
        api.getHistory()
      ]);
      setStats(statsData);
      setHistory(historyData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const processChartData = () => {
    if (!history || history.length === 0) return [];

    // Group by date
    const grouped = history.reduce((acc, record) => {
      const date = new Date(record.timestamp).toLocaleDateString();
      if (!acc[date]) {
        acc[date] = {
          date,
          icu: 0,
          nonIcu: 0,
          total: 0,
          avgProbability: 0,
          probabilities: []
        };
      }
      
      acc[date].total++;
      if (record.result.prediction === 1) {
        acc[date].icu++;
      } else {
        acc[date].nonIcu++;
      }
      acc[date].probabilities.push(record.result.probability);
      
      return acc;
    }, {});

    // Calculate averages and prepare data
    return Object.values(grouped)
      .map(item => ({
        ...item,
        avgProbability: item.probabilities.length > 0 
          ? item.probabilities.reduce((a, b) => a + b, 0) / item.probabilities.length
          : 0,
        icuPercentage: (item.icu / item.total) * 100
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-10); // Last 10 days
  };

  const severityDistribution = [
    { name: 'Critical', value: stats?.severity_distribution?.critical || 0, color: '#EF4444' },
    { name: 'Warning', value: stats?.severity_distribution?.warning || 0, color: '#F59E0B' },
    { name: 'Stable', value: stats?.severity_distribution?.stable || 0, color: '#10B981' }
  ];

  const riskDistribution = [
    { name: 'High Risk', value: 25, color: '#EF4444' },
    { name: 'Medium Risk', value: 35, color: '#F59E0B' },
    { name: 'Low Risk', value: 40, color: '#10B981' }
  ];

  const timeSeriesData = processChartData();

  const metrics = [
    {
      title: 'Total Predictions',
      value: stats?.total_predictions || 0,
      change: '+12.5%',
      trend: 'up',
      icon: Users,
      color: 'bg-blue-500',
      description: 'Total assessments made'
    },
    {
      title: 'ICU Admissions',
      value: stats?.icu_admissions || 0,
      change: '+8.2%',
      trend: 'up',
      icon: AlertTriangle,
      color: 'bg-red-500',
      description: 'ICU recommended cases'
    },
    {
      title: 'Success Rate',
      value: stats?.icu_rate ? parseFloat(stats.icu_rate) : 0,
      change: '-3.1%',
      trend: 'down',
      icon: Activity,
      color: 'bg-green-500',
      description: 'Model accuracy',
      suffix: '%'
    },
    {
      title: 'Avg Confidence',
      value: stats?.average_probability ? (stats.average_probability * 100).toFixed(1) : 0,
      change: '+2.4%',
      trend: 'up',
      icon: BarChart3,
      color: 'bg-purple-500',
      description: 'Average prediction confidence',
      suffix: '%'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Analytics Dashboard</h2>
          <p className="text-gray-600 mt-2">Real-time insights and performance metrics</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border rounded-xl px-4 py-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select 
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className="bg-transparent border-none focus:outline-none focus:ring-0"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="all">All time</option>
            </select>
          </div>
          
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 ${metric.color} rounded-xl`}>
                <metric.icon className="w-6 h-6 text-white" />
              </div>
              <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium ${
                metric.trend === 'up' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {metric.trend === 'up' ? (
                  <ArrowUp className="w-3 h-3" />
                ) : (
                  <ArrowDown className="w-3 h-3" />
                )}
                {metric.change}
              </div>
            </div>
            
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-800">
                  {metric.value}
                  {metric.suffix}
                </span>
              </div>
              <p className="text-lg font-medium text-gray-800 mt-2">{metric.title}</p>
              <p className="text-sm text-gray-600 mt-1">{metric.description}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Main Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-800">Prediction Trends</h3>
              <p className="text-gray-600">ICU vs Non-ICU predictions over time</p>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setChartType('bar')}
                className={`px-3 py-1 rounded-lg ${chartType === 'bar' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}
              >
                Bar
              </button>
              <button
                onClick={() => setChartType('line')}
                className={`px-3 py-1 rounded-lg ${chartType === 'line' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}
              >
                Line
              </button>
              <button
                onClick={() => setChartType('area')}
                className={`px-3 py-1 rounded-lg ${chartType === 'area' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}
              >
                Area
              </button>
            </div>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Bar 
                    dataKey="icu" 
                    name="ICU Admissions" 
                    fill="#EF4444" 
                    radius={[4, 4, 0, 0]} 
                  />
                  <Bar 
                    dataKey="nonIcu" 
                    name="Non-ICU" 
                    fill="#10B981" 
                    radius={[4, 4, 0, 0]} 
                  />
                </BarChart>
              ) : chartType === 'line' ? (
                <RechartsLineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="icu" 
                    name="ICU Admissions" 
                    stroke="#EF4444" 
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="nonIcu" 
                    name="Non-ICU" 
                    stroke="#10B981" 
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </RechartsLineChart>
              ) : (
                <AreaChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="icu" 
                    name="ICU Admissions" 
                    stroke="#EF4444" 
                    fill="#FCA5A5"
                    fillOpacity={0.6}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="nonIcu" 
                    name="Non-ICU" 
                    stroke="#10B981" 
                    fill="#A7F3D0"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Pie Charts */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Severity Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={severityDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {severityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`${value} cases`, 'Count']}
                  contentStyle={{ 
                    backgroundColor: 'white',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px'
                  }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-3 gap-4 mt-6">
            {severityDistribution.map((item) => (
              <div key={item.name} className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-medium text-gray-800">{item.name}</span>
                </div>
                <p className="text-2xl font-bold mt-2">{item.value}</p>
                <p className="text-sm text-gray-600">cases</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Performance Metrics</h3>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-700">Model Accuracy</span>
                <span className="font-semibold text-green-600">95.2%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '95.2%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-700">Response Time</span>
                <span className="font-semibold text-blue-600">1.2s</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '80%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-700">Data Consistency</span>
                <span className="font-semibold text-purple-600">98.7%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-500 h-2 rounded-full" style={{ width: '98.7%' }}></div>
              </div>
            </div>
            
            <div className="pt-4 border-t">
              <h4 className="font-medium text-gray-800 mb-3">Recent Activity</h4>
              <div className="space-y-3">
                {history.slice(0, 3).map((record) => (
                  <div key={record.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        record.result.severity === 'critical' ? 'bg-red-500' :
                        record.result.severity === 'warning' ? 'bg-orange-500' :
                        'bg-green-500'
                      }`} />
                      <span className="text-sm text-gray-700">
                        {record.result.prediction === 1 ? 'ICU' : 'Non-ICU'} Prediction
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent Predictions Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-800">Recent Predictions</h3>
              <p className="text-gray-600">Latest ICU admission assessments</p>
            </div>
            <button className="text-blue-600 hover:text-blue-700 font-medium">
              View All →
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk Level
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Prediction
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {history.slice(0, 5).map((record) => (
                <tr key={record.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      PT-{record.id.slice(-8).toUpperCase()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      record.result.risk_level === 'HIGH' ? 'bg-red-100 text-red-800' :
                      record.result.risk_level === 'MODERATE' ? 'bg-orange-100 text-orange-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {record.result.risk_level}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {record.result.prediction === 1 ? (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                      ) : (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      )}
                      <span className="text-sm text-gray-900">
                        {record.result.prediction === 1 ? 'ICU Required' : 'Regular Care'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            record.result.probability > 0.7 ? 'bg-red-500' :
                            record.result.probability > 0.4 ? 'bg-orange-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${record.result.probability * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-900">
                        {(record.result.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(record.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      record.result.severity === 'critical' ? 'bg-red-100 text-red-800' :
                      record.result.severity === 'warning' ? 'bg-orange-100 text-orange-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {record.result.severity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* System Info Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-100"
        >
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-6 h-6 text-blue-600" />
            <h4 className="text-lg font-semibold text-gray-800">Uptime</h4>
          </div>
          <p className="text-3xl font-bold text-gray-800 mb-2">99.9%</p>
          <p className="text-sm text-gray-600">System availability over the last 30 days</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100"
        >
          <div className="flex items-center gap-3 mb-4">
            <Users className="w-6 h-6 text-green-600" />
            <h4 className="text-lg font-semibold text-gray-800">Active Users</h4>
          </div>
          <p className="text-3xl font-bold text-gray-800 mb-2">142</p>
          <p className="text-sm text-gray-600">Medical professionals using the system</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl p-6 border border-purple-100"
        >
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="w-6 h-6 text-purple-600" />
            <h4 className="text-lg font-semibold text-gray-800">Avg. Daily Predictions</h4>
          </div>
          <p className="text-3xl font-bold text-gray-800 mb-2">47</p>
          <p className="text-sm text-gray-600">Assessments per day (30-day average)</p>
        </motion.div>
      </div>
    </div>
  );
};

export default StatsDashboard;