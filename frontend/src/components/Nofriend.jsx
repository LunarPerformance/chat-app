import React from 'react';
import { FaUserPlus, FaSearch, FaUserFriends, FaUsers } from 'react-icons/fa';
import '../sass/components/_nofriend.scss';

const Nofriend = ({ isSearching, searchQuery, myInfo }) => {
  const username = myInfo?.userName || '';
  
  return (
    <div className="col-9">
      <div className="no-friend-container">
        <div className="no-friend-content">
          {isSearching ? (
            <>
              <div className="search-icon">
                <FaSearch />
              </div>
              <h3>No Results Found</h3>
              <p>No users match "{searchQuery}"</p>
              <p className="suggestion">Try a different search term or check the spelling</p>
            </>
          ) : (
            <>
              <div className="welcome-section">
                <h2>Welcome{username ? `, ${username}` : ''}!</h2>
                <p className="welcome-message">Get started with your messaging experience</p>
              </div>
             
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Nofriend;