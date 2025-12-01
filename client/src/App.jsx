// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Predict from './pages/Predict';
import History from './pages/History';
import Analytics from './pages/Analytics';
import { Activity, Shield, TrendingUp, Database } from 'lucide-react';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [systemStatus, setSystemStatus] = useState({ healthy: false });

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Activity, color: 'text-blue-600' },
    { name: 'Predict', href: '/predict', icon: Shield, color: 'text-green-600' },
    { name: 'Analytics', href: '/analytics', icon: TrendingUp, color: 'text-purple-600' },
    { name: 'History', href: '/history', icon: Database, color: 'text-orange-600' },
  ];

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        
        <div className="flex">
          <Sidebar 
            navigation={navigation} 
            sidebarOpen={sidebarOpen} 
            setSidebarOpen={setSidebarOpen}
            systemStatus={systemStatus}
          />
          
          <main className="flex-1 p-6 lg:p-8">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/predict" element={<Predict />} />
                <Route path="/history" element={<History />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;