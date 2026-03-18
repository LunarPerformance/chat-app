import instance from '../RestClient';
import {
  GROUP_CREATE_SUCCESS,
  GROUP_GET_SUCCESS,
  GROUP_MESSAGE_GET_SUCCESS,
  GROUP_MESSAGE_SEND_SUCCESS,
} from '../types/messengerTypes';
export const createGroup = data => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };
  try {
    const payload = {
      groupName: data.groupName,
      members: data.selectedFriends,
    };
    console.log(data);
    const response = await instance.post('/api/messenger/create-group', payload, config);
    console.log(response.data);
    dispatch({
      type: GROUP_CREATE_SUCCESS,
      payload: {
        success: true,
        payload: { group: response.data.group },
      },
    });
    // console.log((await response).data);
  } catch (error) {
    console.log(error);
    //   dispatch({
    //     error: error.response.data
    //   })
  }
};
export const getUserGroups = () => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };

  try {
    const response = await instance.get('/api/messenger/user-groups', config);
    dispatch({
      type: GROUP_GET_SUCCESS,
      payload: {
        groups: response.data.groups,
      },
    });
  } catch (error) {
    console.log(error);
  }
};
export const sendGroupMessage = data => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };

  try {
    const response = await instance.post('/api/messenger/send-message-group', data, config);

    dispatch({
      type: GROUP_MESSAGE_SEND_SUCCESS,
      payload: { message: response.data.message },
    });
  } catch (error) {
    console.log(error);
  }
};
export const getGroupMessages = id => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };

  try {
    const response = await instance.get(`/api/messenger/get-messages-group/${id}`, config);
    // console.log(response.data);
    dispatch({
      type: GROUP_MESSAGE_GET_SUCCESS,
      payload: { messages: response.data.messages },
    });
  } catch (error) {
    console.log(error);
  }
};

export const imageMessageSendGroup = data => async dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };
  try {
    const response = await instance.post('/api/messenger/image-message-send-group', data, config);
    console.log(response.data);
    // console.log((await response).data);
    dispatch({
      type: GROUP_MESSAGE_SEND_SUCCESS,
      payload: { message: response.data.message },
    });
  } catch (error) {
    console.log(error);
    dispatch({
      error: error.response.data,
    });
  }
};

export const markGroupMessagesSeen = data => async _dispatch => {
  const token = localStorage.getItem('authToken');
  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };

  try {
    await instance.post('/api/messenger/mark-seen', data, config);
  } catch (error) {
    console.log(error);
  }
};
