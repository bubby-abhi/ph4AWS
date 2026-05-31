import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';
const api = axios.create({ baseURL: API_BASE });

export const customerAPI = {
  list:      (params) => api.get('/api/customers', { params }),
  getDetail: (id)     => api.get(`/api/customers/${id}`),
  update:    (id, d)  => api.put(`/api/customers/${id}`, d),
};

export const chatAPI = {
  getConversations: ()   => api.get('/api/chats'),
  getMessages: (convId)  => api.get(`/api/chats/${convId}`),
};

export const circuitAPI = {
  getStates: () => api.get('/api/circuits'),
};

export default api;
