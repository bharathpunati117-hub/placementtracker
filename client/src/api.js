import axios from 'axios';

const http = axios.create({ baseURL: '/api/applications' });

export const setToken = (token) => {
  if (token) http.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete http.defaults.headers.common.Authorization;
};

export const signup = (data) => axios.post('/api/auth/signup', data).then((r) => r.data);
export const login = (data) => axios.post('/api/auth/login', data).then((r) => r.data);
export const getMe = () => {
  const token = localStorage.getItem('placement_token');
  if (!token) return Promise.reject(new Error('No session'));
  return axios.get('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.data);
};

export const getApplications = (status) =>
  http.get('/', { params: status ? { status } : {} }).then((r) => r.data);
export const getStats = () => http.get('/stats').then((r) => r.data);
export const createApplication = (data) => http.post('/', data).then((r) => r.data);
export const updateApplication = (id, data) => http.put(`/${id}`, data).then((r) => r.data);
export const deleteApplication = (id) => http.delete(`/${id}`).then((r) => r.data);

export const errorMessage = (err) =>
  err.response?.data?.message || 'Cannot reach the server. Is it running on port 5000?';
