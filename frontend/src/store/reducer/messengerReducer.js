import {
  MESSAGE_GET_SUCCESS,
  FRIEND_GET_SUCCESS,
  SOCKET_MESSAGE,
  UPDATE_FRIEND_MESSAGE,
  MESSAGE_SEND_SUCCESS_CLEAR,
  MESSAGE_SEND_SUCCESS,
  SEEN_ALL,
  SEEN_MESSAGE,
  UPDATE,
  DELIVERED_MESSAGE,
  GROUP_MESSAGE_GET_SUCCESS,
  GET_SUCCESS_MESSAGE_CLEAR,
  LOGOUT_SUCCESS,
  THEME_GET_SUCCESS,
  GROUP_MESSAGE_SEND_SUCCESS,
  THEME_SET_SUCCESS,
  GROUP_CREATE_SUCCESS,
  GROUP_GET_SUCCESS,
  UPDATE_FRIEND_MESSAGE_GROUP,
  MESSAGE_RESET,
} from '../types/messengerTypes';

const messengerState = {
  friends: [],
  message: [],
  groups: [],
  messageSendSuccess: false,
  messageGetSuccess: false,
  themeMood: '',
  new_user_add: '',
};

export const messengerReducer = (state = messengerState, action) => {
  const { payload, type } = action;
  if (type === THEME_GET_SUCCESS || type === THEME_SET_SUCCESS) {
    console.log(payload.theme);
    return {
      ...state,
      themeMood: payload.theme,
    };
  }
  if (type === FRIEND_GET_SUCCESS) {
    return {
      ...state,
      friends: payload.friends,
    };
  }

  if (type === MESSAGE_GET_SUCCESS) {
    return {
      ...state,
      message: payload.message,
      messageGetSuccess: true,
    };
  }
  if (type === MESSAGE_SEND_SUCCESS) {
    return {
      ...state,
      messageSendSuccess: true,
      message: [...state.message, payload.message],
    };
  }
  if (type === SOCKET_MESSAGE) {
    return {
      ...state,
      message: [...state.message, payload.message],
    };
  }

  if (type === UPDATE_FRIEND_MESSAGE) {
    const index = state.friends.findIndex(
      f => f.fndInfo._id === payload.msgInfo.reverseId || f.fndInfo._id === payload.msgInfo.senderId
    );
    state.friends[index].msgInfo = payload.msgInfo;
    state.friends[index].msgInfo.status = payload.status;
    return state;
  }

  if (type === MESSAGE_SEND_SUCCESS_CLEAR) {
    return {
      ...state,
      messageSendSuccess: false,
    };
  }

  if (type === SEEN_MESSAGE) {
    const index = state.friends.findIndex(
      f => f.fndInfo._id === payload.msgInfo.reverseId || f.fndInfo._id === payload.msgInfo.senderId
    );
    state.friends[index].msgInfo.status = 'seen';
    return {
      ...state,
    };
  }
  if (type === DELIVERED_MESSAGE) {
    const index = state.friends.findIndex(
      f => f.fndInfo._id === payload.msgInfo.reverseId || f.fndInfo._id === payload.msgInfo.senderId
    );
    state.friends[index].msgInfo.status = 'delivered';
    return {
      ...state,
    };
  }

  if (type === UPDATE) {
    const index = state.friends.findIndex(f => f.fndInfo._id === payload.id);
    if (state.friends[index].msgInfo) {
      state.friends[index].msgInfo.status = 'seen';
    }
    return {
      ...state,
    };
  }

  if (type === GET_SUCCESS_MESSAGE_CLEAR) {
    return {
      ...state,
      messageGetSuccess: false,
    };
  }
  if (type === SEEN_ALL) {
    const index = state.friends.findIndex(f => f.fndInfo._id === payload.reverseId);
    state.friends[index].msgInfo.status = 'seen';
    return {
      ...state,
    };
  }

  if (type === 'GROUP_MESSAGE_SEEN') {
    // Update message seen status in the group
    const { viewerId, messageIds, groupId } = payload;

    // Update seen status for messages
    return {
      ...state,
      message: state.message.map(msg => {
        if (msg.groupId === groupId && messageIds.includes(msg._id)) {
          // Create or update seenBy array
          const seenBy = msg.seenBy || [];
          // Only add viewerId if not already in the array
          if (!seenBy.includes(viewerId)) {
            return {
              ...msg,
              seenBy: [...seenBy, viewerId],
            };
          }
        }
        return msg;
      }),
    };
  }

  if (type === UPDATE_FRIEND_MESSAGE_GROUP) {
    // Check if groups array exists and is not empty
    if (!state.groups || !state.groups.length || !payload.msgInfo) {
      return state;
    }

    // Find group by ID or by checking if sender is a member of the group
    const index = state.groups.findIndex(f => {
      // First check by group ID
      if (f.grdInfo._id === payload.msgInfo.groupId) {
        return true;
      }

      // If not found by ID, check if sender is a member of this group
      if (f.grdInfo.members && Array.isArray(f.grdInfo.members)) {
        return f.grdInfo.members.some(member => member.userId === payload.msgInfo.senderId);
      }

      return false;
    });

    // Only update if we found a matching group
    if (index !== -1) {
      return {
        ...state,
        groups: state.groups.map((group, i) =>
          i === index ? { ...group, msgInfo: payload.msgInfo } : group
        ),
      };
    }

    return state;
  }

  if (type === GROUP_CREATE_SUCCESS) {
    return {
      ...state,
      createGroupSuccess: true,
    };
  }
  if (type === GROUP_GET_SUCCESS) {
    return {
      ...state,
      groups: payload.groups,
    };
  }

  if (type === GROUP_MESSAGE_GET_SUCCESS) {
    return {
      ...state,
      message: payload.messages,
      messageGetSuccess: true,
    };
  }

  if (type === GROUP_MESSAGE_SEND_SUCCESS) {
    return {
      ...state,
      message: [...state.message, payload.message],
    };
  }

  if (type === MESSAGE_RESET) {
    return {
      ...state,
      message: [],
    };
  }

  if (type === LOGOUT_SUCCESS) {
    return {
      ...state,
      friends: [],
      message: [],
      messageSendSuccess: false,
      messageGetSuccess: false,
    };
  }
  if (type === 'NEW_USER_ADD') {
    return {
      ...state,
      new_user_add: payload.new_user_add,
    };
  }

  if (type === 'NEW_USER_ADD_CLEAR') {
    return {
      ...state,
      new_user_add: '',
    };
  }
  return state;
};
