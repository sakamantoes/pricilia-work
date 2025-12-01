// src/services/api.js
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

const api = {
  // Health check
  async health() {
    const response = await axios.get(`${API_BASE}/health`);
    return response.data;
  },

  // Make prediction
  async predict(data) {
    const response = await axios.post(`${API_BASE}/predict`, data);
    return response.data;
  },

  // Get all history
  async getHistory() {
    const response = await axios.get(`${API_BASE}/history`);
    return response.data;
  },

  // Get specific prediction
  async getPrediction(id) {
    const response = await axios.get(`${API_BASE}/history/${id}`);
    return response.data;
  },

  // Get statistics
  async getStats() {
    const response = await axios.get(`${API_BASE}/stats`);
    return response.data;
  },

  // Delete prediction
  async deletePrediction(id) {
    const response = await axios.delete(`${API_BASE}/history/${id}`);
    return response.data;
  },

  // Clear all predictions
  async clearHistory() {
    const response = await axios.delete(`${API_BASE}/history/clear`);
    return response.data;
  },

  // Get features
  async getFeatures() {
    const response = await axios.get(`${API_BASE}/features`);
    return response.data;
  },

  // Get example data
  async getExample() {
    const response = await axios.get(`${API_BASE}/example`);
    return response.data;
  },

  // Get server status
  async getStatus() {
    const response = await axios.get(`${API_BASE}/status`);
    return response.data;
  }
};

export { api };