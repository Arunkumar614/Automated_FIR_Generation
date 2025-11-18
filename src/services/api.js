const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Helper function to get auth token
const getToken = () => {
  return localStorage.getItem('fir_token');
};

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
};

// Auth API
export const authAPI = {
  login: async (stationCode, password) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ stationCode, password }),
    });
    
    if (response.success && response.token) {
      localStorage.setItem('fir_token', response.token);
      localStorage.setItem('fir_user', JSON.stringify(response.user));
    }
    
    return response;
  },

  logout: async () => {
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('fir_token');
      localStorage.removeItem('fir_user');
    }
  },

  verify: async () => {
    return await apiRequest('/auth/verify');
  },
};

// FIRs API
export const firsAPI = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/firs${queryString ? `?${queryString}` : ''}`;
    return await apiRequest(endpoint);
  },

  getById: async (id) => {
    return await apiRequest(`/firs/${id}`);
  },

  create: async (firData) => {
    return await apiRequest('/firs', {
      method: 'POST',
      body: JSON.stringify(firData),
    });
  },

  update: async (id, firData) => {
    return await apiRequest(`/firs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(firData),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/firs/${id}`, {
      method: 'DELETE',
    });
  },
};

// Stats API
export const statsAPI = {
  getDashboardStats: async () => {
    return await apiRequest('/stats');
  },
};

