// src/services/ApiService.js

import axios from 'axios';

const ApiService = (() => {
  const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api.garudavahanam.org/',
    timeout: 10000,
  });

  // Request interceptor: attach token and set correct Content-Type
  axiosInstance.interceptors.request.use(
    (config) => {
      // Get token from localStorage
      const token = localStorage.getItem('adminToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Set Content-Type based on data type
      if (config.data instanceof FormData) {
        config.headers['Content-Type'] = 'multipart/form-data';
      } else {
        config.headers['Content-Type'] = 'application/json';
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor: normalize success and error responses
  axiosInstance.interceptors.response.use(
    (response) => {
      // Wrap successful responses in a consistent { success: true, data: ... } format
      // If backend already sends { success, message, data }, just pass it through
      if (response.data && typeof response.data === 'object' && 'success' in response.data) {
        return response.data;
      }
      // Otherwise, create a consistent wrapper
      return {
        success: true,
        data: response.data,
        message: response.statusText || 'Request successful',
      };
    },
    (error) => {
      // Normalize error responses
      let errorResponse = {
        success: false,
        message: 'Network or server error',
        statusCode: 500,
      };

      if (error.response) {
        // Server responded with a status other than 2xx
        const { status, data } = error.response;
        errorResponse.statusCode = status;
        errorResponse.message = data?.message || data?.error || error.response.statusText || `Request failed with status ${status}`;
        
        // If backend sends additional details, include them
        if (data && typeof data === 'object') {
          errorResponse = { ...errorResponse, ...data };
        }
      } else if (error.request) {
        // Request was made but no response received
        errorResponse.message = 'No response from server. Please check your network connection.';
      } else {
        // Something else happened
        errorResponse.message = error.message || 'An unexpected error occurred';
      }

      console.error('API Error:', errorResponse);
      return Promise.reject(errorResponse);
    }
  );

  return {
    get: (url, params = {}, config = {}) =>
      axiosInstance.get(url, { params, ...config }),
    post: (url, data, config = {}) =>
      axiosInstance.post(url, data, config),
    put: (url, data, config = {}) =>
      axiosInstance.put(url, data, config),
    patch: (url, data, config = {}) =>
      axiosInstance.patch(url, data, config),
    delete: (url, config = {}) =>
      axiosInstance.delete(url, config),
  };
})();

export default ApiService;