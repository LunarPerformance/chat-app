import axios from 'axios';

// Create axios instance with base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/admin';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect to login if unauthorized
      localStorage.removeItem('adminToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication service
export const authService = {
  // Login function
  login: async (username, password) => {
    try {
      // Fixed endpoint path to match backend routes
      const response = await api.post('/login', { username, password });
      if (response.data.token) {
        localStorage.setItem('adminToken', response.data.token);
      }
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Login failed'
        }
      };
    }
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    const token = localStorage.getItem('adminToken');
    return !!token;
  },

  // Logout function
  logout: async () => {
    try {
      // Fixed endpoint path to match backend routes
      await api.post('/logout');
      localStorage.removeItem('adminToken');
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      // Remove token even if API call fails
      localStorage.removeItem('adminToken');
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Logout failed'
        }
      };
    }
  },


};

// User management service
export const userService = {
  getAllUsers: async (page = 1, limit = 10, search = '', status = 'all') => {
    try {
      const response = await api.get('/admin/users', {
        params: { page, limit, search, status }
      });
      return response.data;
    } catch (error) {
      console.error('Get users error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to fetch users'
        }
      };
    }
  },

  getUserById: async (id) => {
    try {
      const response = await api.get(`/admin/users/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get user error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to fetch user'
        }
      };
    }
  },

  createUser: async (userData) => {
    try {
      // Check if userData is FormData or regular object
      const isFormData = userData instanceof FormData;
      const config = isFormData ? {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      } : {};
      
      const response = await api.post('/admin/users', userData, config);
      return response.data;
    } catch (error) {
      console.error('Create user error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to create user'
        }
      };
    }
  },

  updateUser: async (id, userData) => {
    try {
      // Check if userData is FormData or regular object
      const isFormData = userData instanceof FormData;
      const config = isFormData ? {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      } : {};
      
      const response = await api.put(`/admin/users/${id}`, userData, config);
      return response.data;
    } catch (error) {
      console.error('Update user error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to update user'
        }
      };
    }
  },

  deleteUser: async (id) => {
    try {
      const response = await api.delete(`/admin/users/${id}`);
      return response.data;
    } catch (error) {
      console.error('Delete user error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to delete user'
        }
      };
    }
  },

  toggleAdminStatus: async (id) => {
    try {
      const response = await api.patch(`/admin/users/${id}/toggle-admin`);
      return response.data;
    } catch (error) {
      console.error('Toggle admin status error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to toggle admin status'
        }
      };
    }
  },
  
  deactivateUser: async (id) => {
    try {
      const response = await api.patch(`/admin/users/${id}/deactivate`);
      return response.data;
    } catch (error) {
      console.error('Deactivate user error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to deactivate user account'
        }
      };
    }
  },
  
  reactivateUser: async (id) => {
    try {
      const response = await api.patch(`/admin/users/${id}/reactivate`);
      return response.data;
    } catch (error) {
      console.error('Reactivate user error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to reactivate user account'
        }
      };
    }
  },

  updateUserImage: async (id, imageData) => {
    try {
      const response = await api.post(`/admin/users/${id}/update-image`, imageData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Update user image error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to update user image'
        }
      };
    }
  },
};

// Group management service
export const groupService = {
  getAllGroups: async (page = 1, limit = 10, search = '') => {
    try {
      const response = await api.get('/admin/groups', {
        params: { page, limit, search }
      });
      return response.data;
    } catch (error) {
      console.error('Get groups error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to fetch groups'
        }
      };
    }
  },

  getGroupById: async (id) => {
    try {
      const response = await api.get(`/admin/groups/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get group error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to fetch group'
        }
      };
    }
  },

  createGroup: async (groupData) => {
    try {
      const response = await api.post('/admin/groups', groupData);
      return response.data;
    } catch (error) {
      console.error('Create group error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to create group'
        }
      };
    }
  },

  updateGroup: async (id, groupData) => {
    try {
      const response = await api.put(`/admin/groups/${id}`, groupData);
      return response.data;
    } catch (error) {
      console.error('Update group error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to update group'
        }
      };
    }
  },

  deleteGroup: async (id) => {
    try {
      const response = await api.delete(`/admin/groups/${id}`);
      return response.data;
    } catch (error) {
      console.error('Delete group error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to delete group'
        }
      };
    }
  },

  addGroupMember: async (groupId, userId) => {
    try {
      const response = await api.post(`/admin/groups/${groupId}/members`, { userId });
      return response.data;
    } catch (error) {
      console.error('Add group member error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to add member'
        }
      };
    }
  },

  removeGroupMember: async (groupId, userId) => {
    try {
      const response = await api.delete(`/admin/groups/${groupId}/members/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Remove group member error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to remove member'
        }
      };
    }
  }
};

// Dashboard statistics service
export const dashboardService = {
  getStatistics: async () => {
    try {
      const response = await api.get('/dashboard/statistics');
      return response.data;
    } catch (error) {
      console.error('Get statistics error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to fetch statistics'
        }
      };
    }
  },
  
  getUserGrowth: async (period = 'month') => {
    try {
      const response = await api.get('/dashboard/users/growth', {
        params: { period }
      });
      return response.data;
    } catch (error) {
      console.error('Get user growth error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to fetch user growth data'
        }
      };
    }
  },
  
  getMessageActivity: async (period = 'week') => {
    try {
      const response = await api.get('/dashboard/messages/activity', {
        params: { period }
      });
      return response.data;
    } catch (error) {
      console.error('Get message activity error:', error);
      return {
        success: false,
        error: {
          errorMessage: error.response?.data?.error?.errorMessage || 'Failed to fetch message activity data'
        }
      };
    }
  }
};

export default api;