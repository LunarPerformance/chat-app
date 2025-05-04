import React from 'react';
import moment from 'moment';
import { FaRegCheckCircle } from 'react-icons/fa';
const GroupDisplay = props => {
  const { fndInfo, msgInfo, friends, currentGroup, currentFriend } = props.friend;
  const myInfo = props.myId;
  const activeUser = props.activeUser;
  console.log(activeUser);
  return (
    <div className="friend">
      <div className="friend-image">
        <div className="image">
          <img src={`${import.meta.env.VITE_IMAGE_PATH}/${fndInfo.image}`} alt="" />
          {activeUser && activeUser.length > 0 && activeUser.some(u => u.userId === fndInfo._id) ? (
            <div className="active_icon" />
          ) : (
            ''
          )}
        </div>
      </div>

      <div className="friend-name-seen">
        <div className="friend-name">
          <h4
            className={
              msgInfo?.senderId !== myInfo &&
              msgInfo?.status !== undefined &&
              msgInfo.status !== 'seen'
                ? 'unseen_message '
                : ''
            }
          >
            {fndInfo.username}
          </h4>
          <div className="msg-time">
            {msgInfo && msgInfo.senderId === myInfo.id ? (
              <span>You: </span>
            ) : (
              <span
                className={
                  msgInfo?.senderId !== myInfo &&
                  msgInfo?.status !== undefined &&
                  msgInfo.status !== 'seen'
                    ? 'unseen_message '
                    : ''
                }
              >
                {' '}
                {fndInfo.username + ': '}{' '}
              </span>
            )}

            {msgInfo && msgInfo.message.text ? (
              <span
                className={
                  msgInfo?.senderId !== myInfo &&
                  msgInfo?.status !== undefined &&
                  msgInfo.status !== 'seen'
                    ? 'unseen_message '
                    : ''
                }
              >
                {msgInfo.message.text.slice(0, 10) + ' '}
              </span>
            ) : msgInfo && msgInfo.message.image ? (
              <span>Send A image </span>
            ) : (
              <span>Active </span>
            )}

            {msgInfo && msgInfo.message.text ? (
              <span
                className={
                  msgInfo?.senderId !== myInfo &&
                  msgInfo?.status !== undefined &&
                  msgInfo.status !== 'seen'
                    ? 'unseen_message '
                    : ''
                }
              >
                {msgInfo.message.text.slice(0, 10) + ' '}
              </span>
            ) : msgInfo && msgInfo.message.image ? (
              <span>Send A image </span>
            ) : (
              <span>Active </span>
            )}

            <span>
              {msgInfo
                ? moment(msgInfo.createdAt).startOf('mini').fromNow()
                : moment(fndInfo.createdAt).startOf('mini').fromNow()}
            </span>
          </div>
        </div>

        {myInfo.id === msgInfo?.senderId ? (
          <div className="seen-unseen-icon">
            {msgInfo.status === 'seen' ? (
              <img src={`${import.meta.env.VITE_IMAGE_PATH}/${fndInfo.image}`} alt="" />
            ) : msgInfo.status === 'delivered' ? (
              <div className="delivered">
                <FaRegCheckCircle />
              </div>
            ) : (
              <div className="unseen"> </div>
            )}
          </div>
        ) : (
          <div className="seen-unseen-icon">
            {msgInfo?.status !== undefined && msgInfo?.status !== 'seen' ? (
              <div className="seen-icon"> </div>
            ) : (
              ''
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupDisplay;
