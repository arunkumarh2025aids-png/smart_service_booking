import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ssb_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export const checkApiHealth = async () => (await api.get('/health')).data;

export const authApi = {
  register: async (payload) => (await api.post('/auth/register', payload)).data,
  login: async (payload) => (await api.post('/auth/login', payload)).data,
  getMe: async () => (await api.get('/auth/me')).data,
};

export const usersApi = {
  getProfile: async () => (await api.get('/users/profile')).data,
  updateProfile: async (payload) => (await api.put('/users/profile', payload)).data,
  updateAvailability: async (payload) => (await api.put('/users/availability', payload)).data,
};

export const categoriesApi = {
  getAll: async (params) => (await api.get('/categories', { params })).data,
  create: async (payload) => (await api.post('/categories', payload)).data,
  update: async (id, payload) => (await api.put(`/categories/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/categories/${id}`)).data,
};

export const servicesApi = {
  getAll: async (params) => (await api.get('/services', { params })).data,
  getById: async (id) => (await api.get(`/services/${id}`)).data,
  create: async (payload) => (await api.post('/services', payload)).data,
  update: async (id, payload) => (await api.put(`/services/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`/services/${id}`)).data,
};

export const bookingsApi = {
  create: async (payload) => (await api.post('/bookings', payload)).data,
  getMy: async (params) => (await api.get('/bookings/my', { params })).data,
  getAll: async (params) => (await api.get('/bookings', { params })).data,
  getById: async (id) => (await api.get(`/bookings/${id}`)).data,
  update: async (id, payload) => (await api.put(`/bookings/${id}`, payload)).data,
  updateStatus: async (id, payload) => (await api.put(`/bookings/${id}/status`, payload)).data,
  cancel: async (id, reason) => (await api.put(`/bookings/${id}/cancel`, { reason })).data,
  remove: async (id) => (await api.delete(`/bookings/${id}`)).data,
};

export const aiApi = {
  health: async () => (await api.get('/ai/health')).data,
  classify: async (payload) => (await api.post('/ai/classify', payload)).data,
  recommend: async (payload) => (await api.post('/ai/recommend', payload)).data,
  assistant: async (payload) => (await api.post('/ai/assistant', payload)).data,
  bookingAssistant: async (payload) => (await api.post('/ai/booking-assistant', payload)).data,
};

export const notificationsApi = {
  getAll: async () => (await api.get('/notifications')).data,
  markRead: async (id) => (await api.put(`/notifications/${id}/read`)).data,
  markAllRead: async () => (await api.put('/notifications/read-all')).data,
};

export const reviewsApi = {
  getByService: async (serviceId) => (await api.get(`/reviews/${serviceId}`)).data,
  create: async (payload) => (await api.post('/reviews', payload)).data,
};

export const adminApi = {
  getDashboard: async () => (await api.get('/admin/dashboard')).data,
  getAnalytics: async () => (await api.get('/admin/analytics')).data,
  getBookings: async (params) => (await api.get('/admin/bookings', { params })).data,
  getUsers: async (params) => (await api.get('/admin/users', { params })).data,
  updateUser: async (id, payload) => (await api.put(`/admin/users/${id}`, payload)).data,
};

export default api;
