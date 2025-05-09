import axios from 'axios';
import { TOKEN_EXP } from './types/types';

// Create axios instance with baseURL from environment variables
const instance = axios.create({
  baseURL: import.meta.env.VITE_URL,
  headers: {
    timeout: 1000,
  },
});

// Store reference to be set from the Redux store initialization
let storeRef = null;

// Function to set the store reference
export const setStoreRef = store => {
  storeRef = store;
};

instance.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    console.log('API Error:', error);

    // Check if error response exists and has status code 401 (Unauthorized)
    if (error.response && error.response.status === 401) {
      // Get the error message from response data
      const errorMessage = error.response.data?.message || '';

      // Check for common token expiration messages
      if (
        errorMessage.includes('expired') ||
        errorMessage.includes('jwt expired') ||
        errorMessage.includes('invalid token') ||
        errorMessage.includes('unauthorized')
      ) {
        console.log('Token expired - logging out user');

        // Clear auth data from localStorage
        localStorage.removeItem('authToken');
        localStorage.removeItem('peer-object');
        localStorage.removeItem('group-peer-object');

        // Dispatch the TOKEN_EXP action if store is available
        if (storeRef) {
          storeRef.dispatch({
            type: 'LOGOUT_SUCCESS',
          });
        }

        // Redirect to login page
        window.location.href = '/login';
      }
    }

    // Return the error to be handled by the caller
    return Promise.reject(error);
  }
);

export default instance;
