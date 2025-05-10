import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateUserInfo } from '../store/actions/messengerAction';
const UpdateUser = ({ user }) => {
  // Add fallback for empty user object
  const initialUserName = user?.username || user?.userName || '';
  const initialEmail = user?.email || '';

  const [userName, setUserName] = useState(initialUserName);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigator = useNavigate();
  useEffect(() => {
    setUserName(user?.username || user?.userName || '');
    setEmail(user?.email || '');
    setImage(null); // Optionally reset image input
  }, [user]);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updateUserInfo({
        userId: user.id,
        username: userName,
        email,
        password: password || undefined,
        image,
      });
      // Update local state with new user info if available
      if (res && res.user) {
        setUserName(res.user.username || res.user.userName || '');
        setEmail(res.user.emaßil || '');
        setImage(null); // Optionally reset image input
      }
      setMessage(res.message || 'Update successful!');

      alert('Update successful!');
    } catch (err) {
      setMessage(err.response?.data?.error?.errorMessage?.[0]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="update-user-form"
      style={{ maxWidth: 400, margin: '0 auto' }}
    >
      <h2>Update Account Information</h2>
      {message && (
        <div className="update-message" style={{ marginBottom: 10, color: 'red' }}>
          {message}
        </div>
      )}
      <div style={{ marginBottom: 10 }}>
        <label>Username</label>
        <input type="text" value={userName} onChange={e => setUserName(e.target.value)} required />
      </div>
      <div style={{ marginBottom: 10 }}>
        <label>Email</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      </div>
      <div style={{ marginBottom: 10 }}>
        <label>New Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Leave blank to keep current password"
        />
      </div>
      <div style={{ marginBottom: 10 }}>
        <label>Profile Image</label>
        <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? 'Updating...' : 'Update'}
      </button>
    </form>
  );
};

export default UpdateUser;
