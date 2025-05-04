import React, { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
  Typography
} from '@mui/material';
import { PhotoCamera } from '@mui/icons-material';
import { userService } from '../services/apiService';

const AvatarUploader = ({ userId, currentImage, onImageUpdate, size = 40 }) => {
  const [open, setOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('image', selectedFile);

      // Call API to update user's image
      const response = await userService.updateUserImage(userId, formData);

      if (response.success) {
        // Call the callback with the updated image info
        if (onImageUpdate) {
          onImageUpdate(response.user.image);
        }
        handleClose();
      } else {
        throw new Error(response.error?.errorMessage || 'Failed to upload image');
      }
    } catch (err) {
      console.error('Error uploading image:', err);
      setError(err.message || 'An error occurred while uploading the image');
    } finally {
      setUploading(false);
    }
  };

  // Clean up object URL when component unmounts or when preview changes
  React.useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <>
      <Tooltip title="Click to update profile image">
        <IconButton onClick={handleClickOpen} sx={{ p: 0 }}>
          <Avatar
            alt="Profile"
            src={currentImage ? `${import.meta.env.VITE_IMAGE_PATH || ''}/${currentImage}` : ''}
            sx={{ 
              width: size, 
              height: size,
              cursor: 'pointer',
              '&:hover': {
                opacity: 0.8
              }
            }}
          />
        </IconButton>
      </Tooltip>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Update Profile Image</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', my: 2 }}>
            {previewUrl ? (
              <Avatar
                src={previewUrl}
                alt="Preview"
                sx={{ width: 150, height: 150, mb: 2 }}
              />
            ) : currentImage ? (
              <Avatar
                src={`${import.meta.env.VITE_IMAGE_PATH || ''}/${currentImage}`}
                alt="Current"
                sx={{ width: 150, height: 150, mb: 2 }}
              />
            ) : (
              <Avatar
                sx={{ width: 150, height: 150, mb: 2 }}
              />
            )}

            <Button
              variant="outlined"
              component="label"
              startIcon={<PhotoCamera />}
            >
              Select Image
              <input
                hidden
                accept="image/*"
                type="file"
                onChange={handleFileSelect}
              />
            </Button>

            {selectedFile && (
              <Typography variant="caption" sx={{ mt: 1 }}>
                Selected: {selectedFile.name}
              </Typography>
            )}

            {error && (
              <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                {error}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button 
            onClick={handleUpload} 
            variant="contained" 
            disabled={!selectedFile || uploading}
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AvatarUploader;