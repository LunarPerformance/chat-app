import instance from '../RestClient';
import store from '../index';
import {
  FRIEND_GET_SUCCESS,
  MESSAGE_GET_SUCCESS,
  MESSAGE_SEND_SUCCESS,
  THEME_GET_SUCCESS,
  THEME_SET_SUCCESS,
  MESSAGE_RESET,
} from '../types/messengerTypes';

// get a data friends
export const getFriends = dispatch => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };
  try {
    const response = await instance.get('/api/messenger/get-friends', config);
    // console.log('this is display');
    // console.log((await response).data);
    dispatch({
      type: FRIEND_GET_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    // console.log(error);
    //   dispatch({
    //     error: error.response.data
    //   })
  }
};

export const messageSend = data => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };
  try {
    const response = await instance.post('/api/messenger/send-message', data, config);
    console.log(response.data);
    // console.log((await response).data);
    dispatch({
      type: MESSAGE_SEND_SUCCESS,
      payload: { message: response.data.message },
    });
  } catch (error) {
    // console.log(error);
    //   dispatch({
    //     error: error.response.data
    //   })
  }
};
// Get message from friends
export const getMessage = id => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };
  try {
    const response = await instance.get(`/api/messenger/get-message/${id}`, config);
    // console.log('this is display');
    dispatch({
      type: MESSAGE_GET_SUCCESS,
      payload: {
        message: response.data.message,
      },
    });
  } catch (error) {
    // console.log(error);
    dispatch({
      error: error.response.data,
    });
  }
};

export const imageMessageSend = data => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };
  try {
    const response = await instance.post('/api/messenger/image-message-send', data, config);
    console.log(response.data);
    // console.log((await response).data);
    dispatch({
      type: MESSAGE_SEND_SUCCESS,
      payload: { message: response.data.message },
    });
  } catch (error) {
    console.log(error);
    dispatch({
      error: error.response.data,
    });
  }
};
export const seenMessage = msg => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };
  try {
    const response = await instance.post('/api/messenger/seen-message', msg, config);
    console.log(response.data);

    // console.log((await response).data);
    // dispatch({
    //   type: MESSAGE_SEND_SUCCESS,
    //   payload: { message: response.data.message },
    // });
  } catch (error) {
    console.log(error.response.message);
    console.log(error);
    dispatch({
      error: error.response.data,
    });
  }
};

export const deliverMessage = msg => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };
  try {
    const response = await instance.post('/api/messenger/deliver-message', msg, config);
    console.log(response.data);
  } catch (error) {
    console.log(error.response.message);
    console.log(error);
    dispatch({
      error: error.response.data,
    });
  }
};

export const logOutAccount = data => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };
  try {
    const response = await instance.post('/api/messenger/logout-user', data, config);
    console.log(response.data);
    if (response.data.success === true) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('peer-object');
      localStorage.removeItem('group-peer-object');
      dispatch({
        type: 'LOGOUT_SUCCESS',
      });
    }
    // console.log((await response).data);
    // dispatch({
    //   type: MESSAGE_SEND_SUCCESS,
    //   payload: { message: response.data.message },
    // });
  } catch (error) {
    console.log(error.response.message);
    console.log(error);
    dispatch({
      error: error.response.data,
    });
  }
};

export const themeSet = theme => async dispatch => {
  localStorage.setItem('theme', theme);
  dispatch({
    type: 'THEME_SET_SUCCESS',
    payload: { theme: theme },
  });
};
export const getTheme = () => async dispatch => {
  const theme = localStorage.getItem('theme');

  dispatch({
    type: 'THEME_GET_SUCCESS',
    payload: { theme: theme ? theme : 'white' },
  });
};
export async function updateUserInfo(formData) {
  try {
    const token = localStorage.getItem('authToken');
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        // Don't set content-type here - FormData will set it automatically with the boundary
      },
    };

    // Log form data for debugging (optional)
    console.log('Form data being sent:', {
      userId: formData.get('userId'),
      userName: formData.get('userName'),
      email: formData.get('email'),
      hasPassword: !!formData.get('password'),
      hasImage: !!formData.get('image'),
    });

    const response = await instance.post('/api/messenger/user-edit', formData, config);
    console.log('Update response:', response.data);

    if (response.data && response.data.success) {
      // Safely dispatch to store if it exists
      try {
        if (store && typeof store.dispatch === 'function') {
          store.dispatch({
            type: 'USER_PROFILE_UPDATE',
            payload: {
              user: response.data.user,
              message: response.data.message,
            },
          });
        } else {
          console.warn('Store not available for dispatch - profile will update on next page load');
        }
      } catch (storeError) {
        console.error('Error dispatching to Redux store:', storeError);
        // Continue with the rest of the function even if store dispatch fails
      }

      // Update local storage cache of user data if it exists
      try {
        const authData = JSON.parse(localStorage.getItem('auth'));
        if (authData && authData.userInfo) {
          authData.userInfo.image = response.data.user.image;
          authData.userInfo.userName = response.data.user.username;
          authData.userInfo.email = response.data.user.email;
          // Add timestamp to force image refresh on page reload
          authData.userInfo.imageTimestamp = Date.now();
          localStorage.setItem('auth', JSON.stringify(authData));
        }
      } catch (e) {
        console.error('Error updating local storage:', e);
      }

      return response.data;
    }
    
    return response.data;
  } catch (error) {
    console.error('Error updating user:', error.response?.data || error.message || error);
    throw error;
  }
}

export const resetMessage = () => async dispatch => {
  dispatch({
    type: MESSAGE_RESET,
  });
};
