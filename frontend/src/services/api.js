import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

// Teacher APIs
export const teacherApi = {
  getAll: (page = 1, limit = 10) =>
    api.get(`/teachers?page=${page}&limit=${limit}`),
  create: (data) =>
    api.post('/teachers', data)
};

// Teacher Position APIs
export const teacherPositionApi = {
  getAll: () => api.get('/teacher-positions'),
  create: (data) => api.post('/teacher-positions', data)
};

export default api;
