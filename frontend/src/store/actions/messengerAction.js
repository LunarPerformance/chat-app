import instance from '../RestClient';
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
        'Content-Type': 'multipart/form-data' // Important for file uploads
      }
    };
    
    // Log FormData contents for debugging (optional)
    // for (let pair of formData.entries()) {
    //   console.log(pair[0] + ': ' + pair[1]);
    // }

    const response = await instance.post('/api/messenger/user-edit', formData, config);
    console.log('Update response:', response.data);
    
    // Handle the case where the server returns the updated user data
    if (response.data && response.data.success) {
      // Dispatch an action to update the state (optional)
      // store.dispatch({ type: 'USER_UPDATED', payload: response.data.user });
      
      // Return the response data so the component can use it
      return response.data;
    }
    
    return response.data;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error; // Rethrow so the component can handle it
  }
}

export const resetMessage = () => async dispatch => {
  dispatch({
    type: MESSAGE_RESET,
  });
};
