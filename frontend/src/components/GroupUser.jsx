import React from 'react';
import moment from 'moment';
import { FaRegCheckCircle } from 'react-icons/fa';

const GroupUser = props => {
  const { myId, groups, activeUser, friends, msgInfo, grdInfo } = props;

  // Check if the current user is a member of the group
  const isUserMember =
    groups && groups.members && groups.members.some(member => member.userId === myId.id);

  // Find the most recent message in the group (if available)
  const lastMessage = groups.lastMessage || null;
  // friends.
  //   // Find sender username for last message
  //   const getSenderName = () => {
  //     if (!msgInfo || !msgInfo.senderId || msgInfo.senderId === myId.id) return '';

  //     // Try to find the sender in friends list
  //     if (friends && friends.length > 0 && grdInfo && grdInfo.members) {
  //       const member = grdInfo.members.find(m => m.userId === msgInfo.senderId);
  //       if (member) {
  //         const friend = friends.find(
  //           f => f._id === msgInfo.senderId
  //         );
  //         if (friend) {
  //           return friend.fndInfo?.username || friend.username || 'Member';
  //         }
  //       }
  //     }

  //     return msgInfo.senderName || 'Member';
  //   };

  return (
    <div className="friend">
      <div className="friend-image">
        <div className="image">
          <img src={`${import.meta.env.VITE_IMAGE_PATH}/group.png`} alt={groups.groupName} />
          {activeUser &&
          activeUser.length > 0 &&
          groups.members.some(member => activeUser.some(u => u.userId === member.userId)) ? (
            <div className="active_icon" />
          ) : null}
        </div>
      </div>

      <div className="friend-name-seen">
        <div className="friend-name">
          <h4>{grdInfo?.groupName || groups.groupName}</h4>
          <div className="msg-time">
            {msgInfo && msgInfo.senderId === myId.id && msgInfo.isGroup ? (
              <span>You: </span>
            ) : (
              <span>{msgInfo?.senderName}:</span>
            )}

            {msgInfo && msgInfo.message?.text ? (
              <span>{msgInfo.message.text.slice(0, 10) + ' '}</span>
            ) : msgInfo && msgInfo.message?.image ? (
              <span>Sent an image </span>
            ) : (
              ''
            )}

            <span className="time">
              {lastMessage && lastMessage.createdAt
                ? moment(lastMessage.createdAt).startOf('mini').fromNow()
                : groups.createdAt
                  ? moment(groups.createdAt).startOf('mini').fromNow()
                  : ''}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupUser;
