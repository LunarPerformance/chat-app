import React, { useEffect, useRef, useState } from 'react';
import { HiDotsHorizontal } from 'react-icons/hi';
import { FaEdit } from 'react-icons/fa';
import { FaSistrix } from 'react-icons/fa6';
import { IoArrowBack } from 'react-icons/io5';
import { ActiveFriend } from './ActiveFriend';
import Friends from './Friends';
import Nofriend from './Nofriend';

import RightSide from './RightSide';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import toast, { Toaster } from 'react-hot-toast';
import { MdGroupAdd } from 'react-icons/md';
import { updateUserInfo } from '../store/actions/messengerAction';
import {
  getFriends,
  getMessage,
  imageMessageSend,
  seenMessage,
  messageSend,
  deliverMessage,
  logOutAccount,
  themeSet,
  getTheme,
  resetMessage,
} from '../store/actions/messengerAction';
import { Groups } from './Groups';
import {
  getGroupMessages,
  getUserGroups,
  imageMessageSendGroup,
  sendGroupMessage,
} from '../store/actions/messengerGroupAction';
import GroupUser from './GroupUser';
import GroupDisplay from './GroupDisplay';
import { UPDATE_FRIEND_MESSAGE_GROUP } from '../store/types/messengerTypes';
import UpdateUser from './UpdateUser';

const Messenger = () => {
  const [currentFriend, setCurrentFriend] = useState(' ');
  const [currentGroup, setCurrentGroup] = useState(' ');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectFriends, setSelectFriends] = useState(false);
  const [showGroup, setShowGroup] = useState(false);

  const [search, setSearch] = useState('');
  const [click, setClick] = useState(false);

  const [activeUser, setActiveUser] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socketMessage, setSocketMessage] = useState('');
  const [socketTypingMessage, setSocketTypingMessage] = useState('');
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showBackButton, setShowBackButton] = useState(false);
  const [viewMode, setViewMode] = useState('conversations'); // conversations, chat
  const dispatch = useDispatch();
  const scrollRef = useRef();
  const socket = useRef();
  const {
    friends,
    groups,
    message,
    messageSendSuccess,
    messageGetSuccess,
    themeMood,
    new_user_add,
  } = useSelector(state => state.messenger);
  const { myInfo } = useSelector(state => state.auth);

  const handleFriendClick = async friendInfo => {
    console.log(setSelectFriends);
    var friendChatCurrentId = localStorage.getItem('peer-object');
    if (friendChatCurrentId !== friendInfo._id || selectFriends === false) {
      setCurrentFriend(friendInfo);
      localStorage.setItem('peer-object', friendInfo._id);
      setCurrentGroup(' ');
      setSelectFriends(true);
      setClick(false);
      setSearch(' ');
      // On mobile, switch to chat view
      if (window.innerWidth <= 768) {
        setViewMode('chat');
        setShowBackButton(true);
      }
    }
  };

  const handleGroupClick = groupInfo => {
    var groupChatCurrentId = localStorage.getItem('group-peer-object');
    if (groupChatCurrentId !== groupInfo._id) {
      dispatch(resetMessage());
      localStorage.setItem('group-peer-object', groupInfo._id);
      setCurrentGroup(groupInfo);
      setCurrentFriend({ username: '' });
      setSelectFriends(true);
      // On mobile, switch to chat view
      if (window.innerWidth <= 768) {
        setViewMode('chat');
        setShowBackButton(true);
      }
    }
  };

  const handleBackClick = () => {
    setViewMode('conversations');
    setShowBackButton(false);
  };

  useEffect(() => {
    socket.current = io(import.meta.env.VITE_URL_SOCKET);

    socket.current.on('getMessage', data => {
      setSocketMessage(data);
    });

    socket.current.on('getGroupMessage', data => setSocketMessage(data));

    socket.current.on('typingMessageGet', data => {
      setSocketTypingMessage(data);
    });

    socket.current.on('msgSeenResponse', msg => {
      dispatch({
        type: 'SEEN_MESSAGE',
        payload: {
          msgInfo: msg,
        },
      });
    });

    socket.current.on('msgDeliveredResponse', msg => {
      dispatch({
        type: 'DELIVERED_MESSAGE',
        payload: {
          msgInfo: msg,
        },
      });
    });

    socket.current.on('seenSuccess', data => {
      dispatch({
        type: 'SEEN_ALL',
        payload: data,
      });
    });
    socket.current.on('new_user_add', data => {
      dispatch({
        type: 'NEW_USER_ADD',
        payload: {
          new_user_add: data,
        },
      });
    });

    return () => {
      socket.current.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socketMessage && currentGroup && currentGroup._id) {
      if (socketMessage.groupId === currentGroup._id) {
        dispatch({
          type: 'SOCKET_MESSAGE',
          payload: {
            message: socketMessage,
          },
        });
        dispatch({
          type: UPDATE_FRIEND_MESSAGE_GROUP,
          payload: {
            msgInfo: socketMessage,
          },
        });
      }
    }
    setSocketMessage('');
  }, [socketMessage, currentGroup]);

  useEffect(() => {
    if (
      socketMessage &&
      currentFriend &&
      currentFriend.username &&
      currentFriend.username !== ' '
    ) {
      if (socketMessage.senderId === currentFriend._id && socketMessage.reverseId === myInfo.id) {
        dispatch({
          type: 'SOCKET_MESSAGE',
          payload: {
            message: socketMessage,
          },
        });
        dispatch(seenMessage(socketMessage));
        socket.current.emit('seenMessage', socketMessage);

        dispatch({
          type: 'UPDATE_FRIEND_MESSAGE',
          payload: {
            msgInfo: socketMessage,
            status: 'seen',
          },
        });
      }
    }
    setSocketMessage('');
  }, [socketMessage, currentFriend, currentGroup]);

  useEffect(() => {
    socket.current.emit('addUser', myInfo.id, myInfo);
  }, [myInfo.id]);

  const imageSend = e => {
    if (!e.target.files || e.target.files.length === 0) return;

    const imageName = e.target.files[0].name;
    const newImageName = Date.now() + imageName;
    const formData = new FormData();

    socket.current.emit('sendMessage', {
      senderId: myInfo.id,
      senderName: myInfo.userName,
      reverseId: currentFriend._id,
      time: new Date(),
      message: {
        text: '',
        image: newImageName,
      },
    });

    formData.append('senderName', myInfo.userName);
    formData.append('reverseId', currentFriend._id);
    formData.append('imageName', newImageName);
    formData.append('image', e.target.files[0]);
    dispatch(imageMessageSend(formData));
  };

  const imageSendGroup = e => {
    if (!e.target.files || e.target.files.length === 0) return;

    const imageName = e.target.files[0].name;
    const newImageName = Date.now() + imageName;
    const formData = new FormData();

    socket.current.emit('sendGroupMessage', {
      senderName: myInfo.userName,
      senderImage: myInfo.image,
      groupId: currentGroup._id,
      message: {
        text: '',
        image: newImageName,
      },
      members: currentGroup.members.map(member => member.userId),
    });

    formData.append('senderName', myInfo.userName);
    formData.append('groupId', currentGroup._id);
    formData.append('imageName', newImageName);
    formData.append('image', e.target.files[0]);
    dispatch(imageMessageSendGroup(formData));
  };

  const sendEmojis = emu => {
    setNewMessage(`${newMessage}` + emu);

    if (currentFriend && currentFriend._id) {
      socket.current.emit('typingMessage', {
        senderId: myInfo.id,
        reverseId: currentFriend._id,
        msg: emu,
      });
    }
  };

  const handleSubmit = e => {
    setNewMessage(e.target.value);

    if (currentFriend && currentFriend._id) {
      socket.current.emit('typingMessage', {
        senderId: myInfo.id,
        reverseId: currentFriend._id,
      });
    }
  };

  const sendMessage = e => {
    e.preventDefault();

    const data = {
      senderName: myInfo.userName,
      reverseId: currentFriend._id,
      message: newMessage ? newMessage : '♥️',
    };

    if (currentFriend && currentFriend._id) {
      socket.current.emit('typingMessage', {
        senderId: myInfo.id,
        reverseId: currentFriend._id,
        msg: e.target.value,
      });
    }
    setClick(false);
    dispatch(messageSend(data));
    setNewMessage('');
  };

  const sendMessageToGroup = e => {
    e.preventDefault();

    const data = {
      senderName: myInfo.userName,
      groupId: currentGroup._id,
      message: newMessage ? newMessage : '♥️',
    };

    socket.current.emit('sendGroupMessage', {
      senderName: myInfo.userName,
      senderImage: myInfo.image,
      groupId: currentGroup._id,
      message: newMessage ? newMessage : '♥️',
      members: currentGroup.members.map(member => member.userId),
    });

    dispatch(sendGroupMessage(data));
    setNewMessage('');
  };

  useEffect(() => {
    if (messageSendSuccess === true) {
      socket.current.emit('sendMessage', message[message.length - 1]);
      dispatch({
        type: 'UPDATE_FRIEND_MESSAGE',
        payload: {
          msgInfo: message[message.length - 1],
        },
      });
      dispatch({
        type: 'MESSAGE_SEND_SUCCESS_CLEAR',
      });
    }
  }, [messageSendSuccess]);

  useEffect(() => {
    dispatch(getUserGroups());
  }, [dispatch, dialogVisible]);

  useEffect(() => {
    dispatch(getFriends());
    dispatch({ type: 'NEW_USER_ADD_CLEAR' });
  }, [dispatch, new_user_add]);

  useEffect(() => {
    try {
      socket.current.on('getUser', users => {
        const filterUsers = users.filter(u => u.userId !== myInfo.id);
        setActiveUser(filterUsers);
      });
    } catch (error) {
      console.log(error);
    }
  }, [myInfo.id]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [message]);

  useEffect(() => {
    if (currentFriend && currentFriend._id) {
      dispatch(getMessage(currentFriend._id));
    }
  }, [currentFriend?._id, dispatch]);

  useEffect(() => {
    if (currentGroup && currentGroup._id) {
      dispatch(getGroupMessages(currentGroup._id));
    }
  }, [currentGroup?._id, dispatch]);

  useEffect(() => {
    if (
      (messageGetSuccess && currentFriend && currentFriend._id && message && message.length > 0) ||
      (currentGroup && currentGroup._id && message && message.length > 0)
    ) {
      const lastMessage = message[message.length - 1];

      if (
        currentFriend &&
        currentFriend._id &&
        lastMessage.senderId !== myInfo.id &&
        lastMessage.status !== 'seen'
      ) {
        dispatch({
          type: 'UPDATE',
          payload: {
            id: currentFriend._id,
          },
        });

        dispatch(seenMessage({ _id: lastMessage._id }));

        socket.current.emit('seen', {
          senderId: currentFriend._id,
          reverseId: myInfo.id,
        });
      }

      dispatch({
        type: 'MESSAGE_GET_SUCCESS_CLEAR',
      });
    }
  }, [messageGetSuccess, currentFriend, currentGroup, message, myInfo.id, dispatch]);

  useEffect(() => {
    if (friends && friends.length > 0) {
      var friendChatCurrentId = localStorage.getItem('peer-object');
      if (friendChatCurrentId === null || friendChatCurrentId === undefined) {
        // setCurrentFriend(friends[0].fndInfo);
        return;
      } else {
        var user = friends.filter(u => u.fndInfo._id === friendChatCurrentId)[0];
        if (user != null || user != undefined) {
          setCurrentFriend(user.fndInfo);
        }
      }
    }
  }, [friends]);
  // useEffect(() => {
  //   if (groups && groups.length > 0) {
  //     var groupChatCurrentId = localStorage.getItem('group-peer-object');
  //     if (groupChatCurrentId === null || groupChatCurrentId === undefined) {
  //       // setCurrentFriend(friends[0].fndInfo);
  //       return;
  //     } else {
  //       var group = groups.filter(u => u.grdInfo._id === groupChatCurrentId)[0];
  //       if (group != null || group != undefined) {
  //         setCurrentGroup(group.grdInfo);
  //       }
  //     }
  //   }
  // }, [groups]);
  useEffect(() => {
    if (
      socketMessage &&
      socketMessage.message &&
      socketMessage.senderId !== currentFriend._id &&
      socketMessage.reverseId === myInfo.id
    ) {
      toast.success(`${socketMessage.senderName} sent a new message`);
      dispatch(deliverMessage(socketMessage));
      socket.current.emit('deliveredMessage', socketMessage);

      dispatch({
        type: 'UPDATE_FRIEND_MESSAGE',
        payload: {
          msgInfo: socketMessage,
          status: 'delivered',
        },
      });
    }
  }, [socketMessage]);

  const [hide, setHide] = useState(true);
  const logOut = () => {
    dispatch(logOutAccount(myInfo.id, myInfo.sessionToken));
    socket.current.emit('logout', myInfo.id);
  };

  useEffect(() => {
    dispatch(getTheme());
  }, [dispatch]);

  // Listen for profile image updates
  useEffect(() => {
    const handleUserImageUpdate = (event) => {
      // Force refresh all instances of the user's image
      const userImages = document.querySelectorAll(`img[src*='${myInfo.image}']`);
      userImages.forEach(img => {
        // Add a timestamp to break the cache
        const currentSrc = img.src;
        const newSrc = currentSrc.includes('?') 
          ? currentSrc.split('?')[0] + `?t=${Date.now()}` 
          : currentSrc + `?t=${Date.now()}`;
        img.src = newSrc;
      });
    };

    // Listen for the custom event
    window.addEventListener('user-image-updated', handleUserImageUpdate);
    
    return () => {
      window.removeEventListener('user-image-updated', handleUserImageUpdate);
    };
  }, [myInfo.image]);

  const searchForm = e => {
    const searchValue = e.target.value.toLowerCase();
    setSearch(searchValue);
  };

  const toggleDialog = () => {
    setDialogVisible(!dialogVisible);
  };

  const isGroupChat = currentGroup && currentGroup !== ' ' && currentGroup._id;
  const isDirectChat =
    currentFriend && currentFriend !== ' ' && currentFriend._id && currentFriend.username;

  return (
    <div className={themeMood === 'dark' ? 'messenger theme' : 'messenger'}>
      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          style: {
            fontSize: '18px',
          },
        }}
      />
      <div className="row">
        {/* Only show left-side on desktop or when viewMode is 'conversations' */}
        {(window.innerWidth > 768 || viewMode === 'conversations') && (
          <div className="col-3">
            <div className="left-side">
              <div className="top">
                <div className="image-name">
                  <div
                    className="image"
                    onClick={() => setShowProfileEdit(true)}
                    style={{ cursor: 'pointer' }}
                  >
                    <img src={`${import.meta.env.VITE_IMAGE_PATH}/${myInfo.image}`} alt="Profile" />
                  </div>
                </div>
                <div className="name">{myInfo.userName}</div>
                <div className="icons">
                  <div onClick={() => setHide(!hide)} className="icon">
                    <HiDotsHorizontal />
                  </div>
                  <div className="icon" onClick={toggleDialog}>
                    <FaEdit />
                  </div>
                  {dialogVisible && (
                    <Groups
                      myInfo={myInfo}
                      dialogVisible={dialogVisible}
                      setDialogVisible={setDialogVisible}
                      friends={friends}
                    />
                  )}
                  <div className={hide ? 'theme_logout' : 'theme_logout show'}>
                    <div className="on">
                      <label htmlFor="dark">ON</label>
                      <input
                        type="radio"
                        onChange={e => dispatch(themeSet(e.target.value))}
                        value="dark"
                        name="theme"
                        id="dark"
                      />
                    </div>
                    <div className="of">
                      <label htmlFor="white">OFF</label>
                      <input
                        type="radio"
                        onChange={e => dispatch(themeSet(e.target.value))}
                        value="white"
                        name="theme"
                        id="white"
                      />
                    </div>
                    <div className="logout" onClick={logOut}>
                      logout
                    </div>
                  </div>
                </div>
              </div>

              <div onClick={() => setClick(!click)} className="friend-search">
                <div onChange={searchForm} value={search} className="search">
                  <button>
                    <FaSistrix />
                  </button>
                  <input type="text" placeholder="Search" className="form-control" />
                </div>
              </div>

              {click ? (
                <div className="friends">
                  {search.trim().length > 0 ? (
                    friends && friends.length > 0 ? (
                      friends
                        .filter(f => f.fndInfo.username.toLowerCase().includes(search))
                        .map(fd => (
                          <div
                            key={fd.fndInfo._id}
                            className={
                              currentFriend._id === fd.fndInfo._id
                                ? 'hover-friend active'
                                : 'hover-friend'
                            }
                            onClick={() => {
                              handleFriendClick(fd.fndInfo);
                            }}
                          >
                            <Friends activeUser={activeUser} myId={myInfo} friend={fd} />
                          </div>
                        ))
                    ) : (
                      <div className="no-friends-message">No friends found</div>
                    )
                  ) : (
                    <div className="no-friends-message">Type to search…</div>
                  )}
                </div>
              ) : (
                <div className="friends">
                  {groups && groups.length > 0
                    ? groups
                        .filter(gr => gr.grdInfo.members.some(m => m.userId === myInfo.id))
                        .map(gr => (
                          <div
                            key={gr.grdInfo._id || gr._id}
                            className={
                              currentGroup._id === gr.grdInfo._id
                                ? 'hover-friend active'
                                : 'hover-friend'
                            }
                            onClick={() => handleGroupClick(gr.grdInfo)}
                          >
                            <GroupUser
                              currentGroup={currentGroup}
                              friends={friends}
                              myId={myInfo}
                              grdInfo={gr.grdInfo}
                              msgInfo={gr.msgInfo}
                              message={message}
                              groups={gr}
                            />
                          </div>
                        ))
                    : ''}

                  {friends && friends.length > 0 ? (
                    friends
                      .filter(f => f.msgInfo !== null)
                      .map(fd => (
                        <div
                          key={fd.fndInfo._id}
                          className={
                            currentFriend._id === fd.fndInfo._id
                              ? 'hover-friend active'
                              : 'hover-friend'
                          }
                          onClick={() => handleFriendClick(fd.fndInfo)}
                        >
                          <Friends activeUser={activeUser} myId={myInfo} friend={fd} />
                        </div>
                      ))
                  ) : (
                    <div className="no-friends-message"></div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Only show right-side on desktop or when viewMode is 'chat' */}
        {(window.innerWidth > 768 || viewMode === 'chat') &&
          ((isDirectChat || isGroupChat) && selectFriends ? (
            <RightSide
              socketTypingMessage={socketTypingMessage}
              imageSend={isDirectChat ? imageSend : imageSendGroup}
              sendEmojis={sendEmojis}
              scrollRef={scrollRef}
              friends={friends}
              message={message}
              currentGroup={currentGroup}
              sendMessage={isDirectChat ? sendMessage : sendMessageToGroup}
              sendMessageToGroup={sendMessageToGroup}
              newMessage={newMessage}
              inputHandle={handleSubmit}
              currentFriend={currentFriend}
              activeUser={activeUser}
              myInfo={myInfo}
              onBackClick={handleBackClick}
            />
          ) : (
            <Nofriend myInfo={myInfo} />
          ))}
      </div>

      {showProfileEdit && (
        <div
          className="modal-backdrop"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.3)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              background: '#fff',
              padding: 24,
              borderRadius: 8,
              minWidth: 320,
              position: 'relative',
            }}
          >
            <button
              onClick={() => setShowProfileEdit(false)}
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                fontSize: 18,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              ×
            </button>
            <UpdateUser user={myInfo} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Messenger;
