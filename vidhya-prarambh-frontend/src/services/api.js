// src/services/api.js

import axios from 'axios';

// Create Axios instance pointing to the LIVE backend
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000', // ✅ FIXED PORT
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Attach JWT token automatically to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
