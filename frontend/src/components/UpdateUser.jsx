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
  const [imagePreview, setImagePreview] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigator = useNavigate();

  useEffect(() => {
    setUserName(user?.username || user?.userName || '');
    setEmail(user?.email || '');
    setImage(null); // Optionally reset image input
  }, [user]);

  // Handle image selection with preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      // Create a preview URL for immediate visual feedback
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      // Create FormData for proper file upload
      const formData = new FormData();
      formData.append('userId', user.id);
      formData.append('username', userName);
      formData.append('email', email);

      if (password) {
        formData.append('password', password);
      }

      if (image) {
        formData.append('image', image);
      }

      const res = await updateUserInfo(formData);

      // Update local state with new user info if available
      if (res && res.user) {
        setUserName(res.user.username || res.user.userName || '');
        setEmail(res.user.email || ''); // Fixed typo from emaßil to email
        setPassword('');
        setImage(null);

        // Force refresh the user image by adding a timestamp to avoid caching
        if (res.user.image) {
          // If you're using this component within a larger app, you might need to
          // update the global state or use context to refresh the image everywhere
          window.dispatchEvent(new CustomEvent('user-image-updated', { 
            detail: { image: res.user.image }
          }));
        }
      }

      setMessage(res.message || 'Update successful!');
      alert('Update successful!');
    } catch (err) {
      console.error('Update error:', err);
      setMessage(err.response?.data?.error?.errorMessage?.[0] || 'Update failed. Please try again.');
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

      {/* Show current profile image if available */}
      <div style={{ marginBottom: 15, textAlign: 'center' }}>
        {imagePreview ? (
          <img 
            src={imagePreview} 
            alt="Profile Preview" 
            style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover' }}
          />
        ) : user?.image ? (
          <img 
            src={`${import.meta.env.VITE_IMAGE_PATH}/${user.image}?t=${Date.now()}`} 
            alt="Current Profile" 
            style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{ 
            width: 100, 
            height: 100, 
            borderRadius: '50%', 
            backgroundColor: '#ccc',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem'
          }}>
            {userName.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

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
        <input type="file" accept="image/*" onChange={handleImageChange} />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? 'Updating...' : 'Update'}
      </button>
    </form>
  );
};

export default UpdateUser;
