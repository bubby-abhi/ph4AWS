// ═══════════════════════════════════════════════════════════
// API SERVICE — Frontend talks to Self-Service BFF (:4001) ONLY
// ═══════════════════════════════════════════════════════════
// The customer portal NEVER calls Customer Core or Policy Backend directly.
// It calls the Self-Service BFF, which handles auth + orchestration.
// In dev, Vite proxies /api to localhost:4001.
// In production, this becomes your CloudFront/ALB URL.
// ═══════════════════════════════════════════════════════════

import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({ baseURL: API_BASE });

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 (token expired) globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login:    (data) => api.post('/api/auth/login', data),
};

// ── Profile ──
export const profileAPI = {
  getMe:        ()     => api.get('/api/customers/me'),
  updateMe:     (data) => api.put('/api/customers/me', data),
  updateAddress: (data) => api.patch('/api/customers/me/address', data),
};

// ── Quotes & Policies ──
export const insuranceAPI = {
  requestQuote: (data) => api.post('/api/customers/me/quotes', data),
  getQuotes:    ()     => api.get('/api/customers/me/quotes'),
  getPolicies:  ()     => api.get('/api/customers/me/policies'),
};

export default api;
