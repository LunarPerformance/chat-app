import React, { useState } from 'react';
import { createGroup, getUserGroups } from '../store/actions/messengerGroupAction';
import { useDispatch } from 'react-redux';
export const Groups = props => {
  const dispatch = useDispatch();
  const { dialogVisible, setDialogVisible, friends, myInfo } = props;

  // State to manage search input
  const [search, setSearch] = useState('');

  // State for group name
  const [groupName, setGroupName] = useState('');

  // State to track selected friends
  const [selectedFriends, setSelectedFriends] = useState([]);

  // State for form validation
  const [errors, setErrors] = useState({});
  console.log(myInfo);
  const myId = myInfo.id;
  // Handle search input change
  const handleSearch = e => {
    const searchValue = e.target.value.toLowerCase();
    setSearch(searchValue);
  };

  const handleCheckboxChange = friendId => {
    setSelectedFriends(prevSelected => {
      if (prevSelected.includes(friendId)) {
        // Remove if already selected
        return prevSelected.filter(id => id !== friendId);
      } else {
        return [...prevSelected, friendId];
      }
    });
  };

  // Handle group name input
  const handleGroupNameChange = e => {
    setGroupName(e.target.value);
    // Clear error when user types
    if (errors.groupName) {
      setErrors(prev => ({ ...prev, groupName: '' }));
    }
  };

  // Handle form submission
  const handleCreateGroup = () => {
    dispatch(createGroup({ groupName, selectedFriends }));
    dispatch(getUserGroups);
    setDialogVisible(false);

    const newErrors = {};

    // Validate group name
    if (!groupName.trim()) {
      newErrors.groupName = 'Group name is required';
    }

    // Validate at least 2 friends selected
    if (selectedFriends.length < 1) {
      newErrors.members = 'Please select at least 1 friend';
    }

    // If there are errors, show them and don't proceed
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Form is valid, proceed with group creation
    console.log('Creating group with:', {
      name: groupName,
      members: selectedFriends,
    });

    // Here you would dispatch an action to create the group
    // dispatch(createGroup({name: groupName, members: selectedFriends}));

    // Close the dialog
    // setIsDialogVisible(false);
  };

  return (
    <div className="dialog-overlay">
      <div className="dialog-container">
        <div className="dialog-header">
          <h3>Create Group</h3>
        </div>
        <div className="dialog-body">
          <div className="group-name">
            <input
              type="text"
              placeholder="Enter group name..."
              value={groupName}
              onChange={handleGroupNameChange}
              className={errors.groupName ? 'error' : ''}
            />
            {errors.groupName && <p className="error-message">{errors.groupName}</p>}
          </div>
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search by name, phone, or email..."
              onChange={handleSearch}
            />
          </div>
          <div className="filter-tabs">
            <button className="active">All</button>
            <button>Recent</button>
          </div>
          <div className="contact-list">
            <h4>Recent Chats</h4>
            {errors.members && <p className="error-message">{errors.members}</p>}
            <ul>
              {/* Filter friends based on search input */}
              {friends && friends.length > 0 ? (
                friends
                  .filter(
                    fd =>
                      fd.fndInfo.username.toLowerCase().includes(search) ||
                      fd.fndInfo.email.toLowerCase().includes(search)
                  )
                  .map(fd => (
                    <li key={fd.fndInfo._id}>
                      <input
                        type="checkbox"
                        id={`contact-${fd.fndInfo._id}`}
                        checked={selectedFriends.includes(fd.fndInfo._id)}
                        onChange={() => handleCheckboxChange(fd.fndInfo._id)}
                      />
                      <label htmlFor={`contact-${fd.fndInfo._id}`}>
                        <img
                          src={`${import.meta.env.VITE_IMAGE_PATH}/${fd.fndInfo.image}`}
                          alt="Profile"
                        />
                        <span>{fd.fndInfo.username} </span>
                        <span>{`(${fd.fndInfo.email})`}</span>
                        {selectedFriends.includes(fd.fndInfo._id) && (
                          <span className="selected-badge">✓</span>
                        )}
                      </label>
                    </li>
                  ))
              ) : (
                <li>No friends found</li>
              )}
            </ul>
          </div>

          <div className="selected-count">
            Selected: {selectedFriends.length} friend{selectedFriends.length !== 1 ? 's' : ''}
          </div>
        </div>
        <div className="dialog-footer">
          <button
            className="cancel-btn"
            onClick={() => {
              setDialogVisible(!dialogVisible);
            }}
          >
            Cancel
          </button>
          <button
            className={`create-btn ${!groupName || selectedFriends.length < 1 ? 'disabled' : ''}`}
            onClick={handleCreateGroup}
          >
            Create Group
          </button>
        </div>
      </div>
    </div>
  );
};
