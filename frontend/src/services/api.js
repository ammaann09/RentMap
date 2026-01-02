import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

export const houseApi = {
  getHouses: (params) => api.get('/houses', { params }),
  getHouse: (id) => api.get(`/houses/${id}`),
  createHouse: (data) => api.post('/houses', data),
  searchHouses: (params) => api.get('/houses/search', { params }),
  uploadImages: (id, formData) => {
    return api.post(`/houses/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const reviewApi = {
  createReview: (houseId, data) => api.post(`/houses/${houseId}/reviews`, data),
  getReviews: (houseId, params) => api.get(`/houses/${houseId}/reviews`, { params }),
  updateReview: (reviewId, data) => api.put(`/reviews/${reviewId}`, data),
  flagReview: (reviewId) => api.post(`/reviews/${reviewId}/flag`),
  markHelpful: (reviewId) => api.post(`/reviews/${reviewId}/helpful`),
};

export default api;