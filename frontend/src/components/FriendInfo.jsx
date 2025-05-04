import React from 'react';
import { FaCaretSquareDown, FaEdit, FaSistrix } from 'react-icons/fa';

const FriendInfo = ({ activeUser, message, currentFriend, currentGroup }) => {
  return currentFriend?.username?.length > 0 ? (
    <div className="friend-info">
      <input type="checkbox" id="gallery" />
      <div className="image-name">
        <div className="image">
          <img src={`${import.meta.env.VITE_IMAGE_PATH}/${currentFriend.image}`} alt="" />
        </div>

        {activeUser &&
        activeUser.length > 0 &&
        activeUser.some(u => u.userId === currentFriend._id) ? (
          <div className="active-user">Active</div>
        ) : (
          ''
        )}

        <div className="name">
          <h4>{currentFriend.username} </h4>
        </div>
      </div>

      <div className="others">
        <div className="custom-chat">
          <h3>Coustomise Chat </h3>
          <FaCaretSquareDown />
        </div>

        <div className="privacy">
          <h3>Privacy and Support </h3>
          <FaCaretSquareDown />
        </div>

        <div className="media">
          <h3>Shared Media </h3>
          <label htmlFor="gallery">
            {' '}
            <FaCaretSquareDown />{' '}
          </label>
        </div>
      </div>

      <div className="gallery">
        {message && message.length > 0
          ? message.map(
              (m, index) =>
                m.message.image && (
                  <img
                    key={index}
                    src={`
                      ${import.meta.env.VITE_IMAGE_PATH}/${m.message.image}
                      `}
                  />
                )
            )
          : ''}
      </div>
    </div>
  ) : (
    <div className="friend-info">
      <input type="checkbox" id="gallery" />
      <div className="image-name">
        <div className="image">
          <img src={`${import.meta.env.VITE_IMAGE_PATH}/group.png`} alt="" />
        </div>
        <div className="name">
          <h4>{currentGroup?.groupName || ''} </h4>
        </div>
      </div>

      <div className="others">
        <div className="custom-chat">
          <h3>Coustomise Chat </h3>
          <FaCaretSquareDown />
        </div>

        <div className="privacy">
          <h3>Privacy and Support </h3>
          <FaCaretSquareDown />
        </div>

        <div className="media">
          <h3>Shared Media </h3>
          <label htmlFor="gallery">
            {' '}
            <FaCaretSquareDown />{' '}
          </label>
        </div>
      </div>

      <div className="gallery">
        {message && message.length > 0
          ? message.map(
              (m, index) =>
                m.message.image && (
                  <img
                    key={index}
                    src={`
                      ${import.meta.env.VITE_IMAGE_PATH}/${m.message.image}
                      `}
                  />
                )
            )
          : ''}
      </div>
    </div>
  );
};

export default FriendInfo;
