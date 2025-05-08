import React from 'react';
import { FaVideo, FaRocketchat } from 'react-icons/fa';
import { HiDotsHorizontal } from 'react-icons/hi';
import { IoArrowBack } from 'react-icons/io5';
import Message from './Message';
import MessageSend from './MessageSend';
import FriendInfo from './FriendInfo';

const RightSide = props => {
  const {
    sendMessage,
    currentFriend,
    inputHandle,
    newMessage,
    message,
    sendEmojis,
    scrollRef,
    imageSend,
    friends,
    activeUser,
    currentGroup,
    socketTypingMessage,
    sendMessageToGroup,
    onBackClick,
  } = props;
  console.log('current friends:' + currentGroup);

  return (
    <div className="col-9">
      <div className="right-side">
        <input type="checkbox" id="dot" />
        <div className="row">
          <div className="col-8">
            <div className="message-send-show">
              <div className="header">
                <button className="back-button" onClick={onBackClick}>
                  <IoArrowBack />
                </button>
                <div className="image-name">
                  <div className="image">
                    {currentFriend.username?.length > 0 ? (
                      <img
                        src={`
                    ${import.meta.env.VITE_IMAGE_PATH}/${currentFriend.image}
                    `}
                        alt=""
                      />
                    ) : (
                      <img
                        src={`
                  ${import.meta.env.VITE_IMAGE_PATH}/group.png
                  `}
                        alt=""
                      />
                    )}

                    {activeUser &&
                    activeUser.length > 0 &&
                    activeUser.some(u => u.userId === currentFriend._id) ? (
                      <div className="active-icon"></div>
                    ) : (
                      ''
                    )}
                  </div>
                  {currentFriend.username?.length > 0 ? (
                    <div className="name">
                      <h3>{currentFriend.username}</h3>
                    </div>
                  ) : (
                    <div className="name">
                      <h3>{currentGroup.groupName}</h3>
                    </div>
                  )}
                </div>

                <div className="icons">
                  <div className="icon">
                    <label htmlFor="dot">
                      <HiDotsHorizontal />
                    </label>
                  </div>
                </div>
              </div>
              <Message
                socketTypingMessage={socketTypingMessage}
                message={message}
                friends={friends}
                currentFriend={currentFriend}
                currentGroup={currentGroup}
                scrollRef={scrollRef}
              />
              {console.log(scrollRef)}
              <MessageSend
                currentFriend={currentFriend}
                sendMessage={sendMessage}
                sendMessageToGroup={sendMessageToGroup}
                imageSend={imageSend}
                sendEmojis={sendEmojis}
                inputHandle={inputHandle}
                newMessage={newMessage}
              />
            </div>
          </div>

          <div className="col-4">
            <FriendInfo
              currentGroup={currentGroup}
              message={message}
              activeUser={activeUser}
              currentFriend={currentFriend}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightSide;
