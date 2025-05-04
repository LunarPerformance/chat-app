import React from 'react';

export const ActiveFriend = ({ setCurrentFriend, user }) => {
  return (
    <div
      className="active-friend"
      onClick={() =>
        setCurrentFriend({
          _id: user.userInfo.id,
          email: user.userInfo.email,
          image: user.userInfo.image,
          username: user.userInfo.userName,
        })
      }
    >
      <div className="image-active-icon">
        <div className="image">
          <img src={`${import.meta.env.VITE_IMAGE_PATH}/${user.userInfo.image}`} alt="" />
          <div className="active-icon"></div>
        </div>
      </div>
    </div>
  );
};
