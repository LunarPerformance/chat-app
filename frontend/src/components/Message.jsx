import React from 'react';
import { useSelector } from 'react-redux';
import { FaRegCheckCircle } from 'react-icons/fa';
import moment from 'moment';

const Message = ({
  socketTypingMessage,
  currentFriend,
  currentGroup,
  scrollRef,
  message,
  friends,
}) => {
  const { myInfo } = useSelector(state => state.auth);

  // Check if we're in a group chat
  const isGroupChat = currentGroup && currentGroup._id;

  // Helper function to find sender info
  const getSenderInfo = senderId => {
    if (!friends || !senderId) return null;
    return friends.find(f => f.fndInfo?._id === senderId)?.fndInfo;
  };

  // Get default avatar image
  const getDefaultAvatar = () => {
    return `${import.meta.env.VITE_IMAGE_PATH}/default.png`;
  };

  return (
    <>
      <div className="message-show">
        {message && message.length > 0 ? (
          message.map((m, index) => {
            // Check if message has required properties
            if (!m) return null;

            // For group messages, the message might be directly in message field rather than message.text
            const messageText =
              m.message?.text !== undefined
                ? m.message.text
                : typeof m.message === 'string'
                  ? m.message
                  : '';

            // Check if this is my message
            const isMyMessage = m.senderId === myInfo.id;

            // Get sender info for this message
            const senderInfo = isGroupChat && !isMyMessage ? getSenderInfo(m.senderId) : null;

            if (isMyMessage) {
              console.log(m.message);
              return (
                <div ref={scrollRef} key={index} className="my-message">
                  <div className="image-message">
                    <div className="my-text">
                      <p className="message-text">
                        {messageText === '' && m.message?.image ? (
                          <img
                            src={`${import.meta.env.VITE_IMAGE_PATH}/${m.message.image}`}
                            alt="Sent image"
                          />
                        ) : (
                          messageText || 'Empty message'
                        )}
                      </p>
                      {/* Only show read receipts for direct messages */}
                      {!isGroupChat && index === message.length - 1 && m.senderId === myInfo.id ? (
                        m.status === 'seen' ? (
                          <img
                            src={`${import.meta.env.VITE_IMAGE_PATH}/${currentFriend?.image || 'default.png'}`}
                            alt="Seen"
                            className="seen-indicator"
                          />
                        ) : m.status === 'delivered' ? (
                          <span className="delivered-indicator">
                            <FaRegCheckCircle />
                          </span>
                        ) : (
                          <span className="sent-indicator">
                            <FaRegCheckCircle />
                          </span>
                        )
                      ) : (
                        ''
                      )}
                    </div>
                  </div>
                  <div className="time">{moment(m.createdAt).format('HH:mm')}</div>
                </div>
              );
            } else {
              return (
                <div ref={scrollRef} key={index} className="fd-message">
                  <div className="image-message-time">
                    {isGroupChat ? (
                      // For group chats - improved avatar handling
                      senderInfo ? (
                        <img
                          src={`${import.meta.env.VITE_IMAGE_PATH}/${senderInfo.image || 'default.png'}`}
                          alt={senderInfo.username || 'Group Member'}
                          className="sender-avatar"
                        />
                      ) : m.senderImage ? (
                        <img
                          src={`${import.meta.env.VITE_IMAGE_PATH}/${m.senderImage}`}
                          alt={m.senderName || 'Group Member'}
                          className="sender-avatar"
                        />
                      ) : null
                    ) : (
                      // For direct chats
                      currentFriend && (
                        <img
                          src={`${import.meta.env.VITE_IMAGE_PATH}/${currentFriend.image || 'default.png'}`}
                          alt={currentFriend.username || 'Friend'}
                        />
                      )
                    )}
                  </div>
                  <div className="message-time">
                    {/* Show sender name in group chats */}
                    {isGroupChat && (
                      <div className="sender-name">
                        {senderInfo?.username || m.senderName || 'Unknown'}
                      </div>
                    )}

                    <div className="fd-text">
                      <p className="message-text">
                        {messageText === '' && m.message?.image ? (
                          <img
                            src={`${import.meta.env.VITE_IMAGE_PATH}/${m.message.image}`}
                            alt="Received image"
                          />
                        ) : (
                          messageText || 'Empty message'
                        )}
                      </p>
                      {index === message.length - 1 && m.senderId === myInfo.id ? (
                        m.status === 'seen' ? (
                          <img
                            src={`${import.meta.env.VITE_IMAGE_PATH}/${currentFriend?.image || 'default.png'}`}
                            alt="Seen"
                            className="seen-indicator"
                          />
                        ) : m.status === 'delivered' ? (
                          <span className="delivered-indicator">
                            <FaRegCheckCircle />
                          </span>
                        ) : (
                          <span className="sent-indicator">
                            <FaRegCheckCircle />
                          </span>
                        )
                      ) : (
                        ''
                      )}
                    </div>
                    <div className="time">
                      {m.createdAt ? moment(m.createdAt).format('HH:mm') : ''}
                    </div>
                  </div>
                </div>
              );
            }
          })
        ) : isGroupChat ? (
          // Show special message for empty group chats
          <div className="group_connect">
            <h3>{currentGroup.groupName}</h3>
            <p>No messages yet in this group. Start a conversation!</p>
          </div>
        ) : currentFriend && currentFriend.image && currentFriend.username ? (
          <div className="friend_connect">
            <img
              src={`${import.meta.env.VITE_IMAGE_PATH}/${currentFriend.image}`}
              alt={currentFriend.username}
            />
            <h3>{currentFriend.username} Connect</h3>
            <span>{moment(currentFriend.createdAt).startOf('mini').fromNow()}</span>
          </div>
        ) : (
          <div className="no-messages">""</div>
        )}
      </div>

      {/* Only show typing indicator for direct messages */}
      {!isGroupChat &&
      socketTypingMessage &&
      socketTypingMessage.msg &&
      socketTypingMessage.senderId === currentFriend?._id ? (
        <div className="typing-message">
          <div className="fd-message">
            <div className="image-message-time">
              <img
                src={`${import.meta.env.VITE_IMAGE_PATH}/writing-loading.webp`}
                alt="Typing indicator"
              />
              <div className="message-time">
                <div className="fd-text">
                  <p className="time">{currentFriend.username} typing message...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default Message;
