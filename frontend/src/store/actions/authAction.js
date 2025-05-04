import axios from 'axios';
import instance from '../RestClient';
import {
  REGISTER_FAIL,
  REGISTER_SUCCESS,
  USER_LOGIN_FAIL,
  USER_LOGIN_SUCCESS,
  TOKEN_EXP,
} from '../types/types';

// Register user
export const userRegister = data => {
  console.log(data);
  return async dispatch => {
    try {
      const response = await instance.post('/api/messenger/user-register', data);
      console.log(response);
      dispatch({
        type: REGISTER_SUCCESS,
        payload: {
          success: response.data.success,
          message: response.data.message,
        },
      });
    } catch (error) {
      dispatch({
        type: REGISTER_FAIL,
        payload: {
          error: error.response.data.error.errorMessage,
        },
      });
    }
  };
};

// Login user
export const userLogin = data => {
  return async dispatch => {
    try {
      const response = await instance.post('/api/messenger/user-login', data);
      localStorage.setItem('authToken', response.data.token);
      dispatch({
        type: USER_LOGIN_SUCCESS,
        payload: {
          success: response.data.success,
          message: response.data.message,
          token: response.data.token,
        },
      });
    } catch (error) {
      dispatch({
        type: USER_LOGIN_FAIL,
        payload: {
          error: error.response.data.error.errorMessage,
        },
      });
    }
  };
};

// Handle token expiration
