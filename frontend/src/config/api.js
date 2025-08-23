import axios from 'axios';
import { auth } from './firebase';
import toast from 'react-hot-toast';

// Debug API configuration
console.log('🔧 API Configuration:');
console.log('REACT_APP_API_BASE_URL:', process.env.REACT_APP_API_BASE_URL);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('All env vars starting with REACT_APP:', Object.keys(process.env).filter(key => key.startsWith('REACT_APP')));

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL || 'http://localhost:5000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

console.log('📡 Axios base URL configured as:', api.defaults.baseURL);

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const user = auth.currentUser;
      if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;
    
    if (!response) {
      toast.error('Network error. Please check your connection.');
      return Promise.reject(error);
    }

    const { status, data } = response;

    // Handle different error status codes
    switch (status) {
      case 401:
        // Unauthorized - token expired or invalid
        if (auth.currentUser) {
          // Redirect to login or refresh token
          toast.error('Session expired. Please login again.');
          // You can dispatch a logout action here
        }
        break;
      
      case 403:
        // Forbidden
        toast.error(data.message || 'Access forbidden');
        break;
      
      case 404:
        // Not found - only show toast if it's not a profile fetch or logout
        if (!error.config.url.includes('/auth/profile') && !error.config.url.includes('/auth/logout')) {
          toast.error(data.message || 'Resource not found');
        }
        break;
      
      case 405:
        // Method not allowed - only show toast if it's not logout
        if (!error.config.url.includes('/auth/logout')) {
          toast.error(data.message || 'Method not allowed');
        }
        break;
      
      case 409:
        // Conflict
        toast.error(data.message || 'Conflict error');
        break;
      
      case 422:
        // Validation errors
        if (data.errors && Array.isArray(data.errors)) {
          data.errors.forEach(err => {
            toast.error(err.message || err.msg);
          });
        } else {
          toast.error(data.message || 'Validation error');
        }
        break;
      
      case 429:
        // Rate limiting
        toast.error('Too many requests. Please try again later.');
        break;
      
      case 500:
        // Server error
        toast.error('Server error. Please try again later.');
        break;
      
      default:
        // Generic error
        toast.error(data.message || `Error: ${status}`);
    }

    return Promise.reject(error);
  }
);

// API endpoints
export const endpoints = {
  // Authentication
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    profile: '/auth/profile',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    deleteAccount: '/auth/account',
  },
  
  // Matches
  matches: {
    list: '/matches',
    create: '/matches',
    getById: (id) => `/matches/${id}`,
    update: (id) => `/matches/${id}`,
    delete: (id) => `/matches/${id}`,
    join: (id) => `/matches/${id}/join`,
    leave: (id) => `/matches/${id}/leave`,
    start: (id) => `/matches/${id}/start`,
    complete: (id) => `/matches/${id}/complete`,
  },
  
  // Payments
  payments: {
    createPaymentLink: '/payments/create-payment-link',
    verify: '/payments/verify',
    markCash: '/payments/mark-cash-payment',
    byMatch: (matchId) => `/payments/match/${matchId}`,
    byUser: '/payments/user',
    refund: '/payments/refund',
  },
  
  // Users
  users: {
    matches: '/users/matches',
    payments: '/users/payments',
    stats: '/users/stats',
    search: '/users/search',
    notifications: '/users/notifications',
    publicProfile: (id) => `/users/${id}/public`,
  },
  
  // Admin
  admin: {
    dashboard: '/admin/dashboard',
    users: '/admin/users',
    updateUser: (id) => `/admin/users/${id}`,
    matches: '/admin/matches',
    deleteMatch: (id) => `/admin/matches/${id}`,
    payments: '/admin/payments',
    analytics: '/admin/analytics',
  },
};

// Helper functions for common API calls
export const apiHelpers = {
  // Generic GET request
  get: (url, params = {}) => api.get(url, { params }),
  
  // Generic POST request
  post: (url, data = {}) => api.post(url, data),
  
  // Generic PUT request
  put: (url, data = {}) => api.put(url, data),
  
  // Generic DELETE request
  delete: (url) => api.delete(url),
  
  // Upload file
  upload: (url, formData) => api.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  
  // Download file
  download: (url, filename) => {
    return api.get(url, { responseType: 'blob' })
      .then(response => {
        const blob = new Blob([response.data]);
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
      });
  },
};

export default api;
