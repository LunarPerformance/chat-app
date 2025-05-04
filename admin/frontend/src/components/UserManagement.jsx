import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  IconButton,
  Avatar,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  Chip,
  Tooltip,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  PersonAdd as PersonAddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AdminPanelSettings as AdminIcon,
  Search as SearchIcon,
  CheckCircle as CheckCircleIcon,
  Block as BlockIcon
} from '@mui/icons-material';
import { userService } from '../services/apiService';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reactivateDialogOpen, setReactivateDialogOpen] = useState(false);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [formValues, setFormValues] = useState({
    username: '',
    email: '',
    password: '',
    image: '',
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers(page + 1, rowsPerPage, search, statusFilter);
      
      if (response.success) {
        setUsers(response.users);
        setTotal(response.pagination.total);
      } else {
        throw new Error('Failed to fetch users');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while fetching users');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, rowsPerPage, search, statusFilter]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(0);
  };

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(0);
  };

  const handleDialogOpen = (user = null) => {
    if (user) {
      setCurrentUser(user);
      setFormValues({
        username: user.username,
        email: user.email,
        password: '',
        image: user.image || '',
      });
    } else {
      setCurrentUser(null);
      setFormValues({
        username: '',
        email: '',
        password: '',
        image: '',
      });
    }
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCurrentUser(null);
  };

  const handleDeleteDialogOpen = (user) => {
    setCurrentUser(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteDialogClose = () => {
    setDeleteDialogOpen(false);
    setCurrentUser(null);
  };

  const handleReactivateDialogOpen = (user) => {
    setCurrentUser(user);
    setReactivateDialogOpen(true);
  };

  const handleReactivateDialogClose = () => {
    setReactivateDialogOpen(false);
    setCurrentUser(null);
  };

  const handleDeactivateDialogOpen = (user) => {
    setCurrentUser(user);
    setDeactivateDialogOpen(true);
  };

  const handleDeactivateDialogClose = () => {
    setDeactivateDialogOpen(false);
    setCurrentUser(null);
  };

  const handleInputChange = (event) => {
    const { name, value, checked } = event.target;
    setFormValues({
      ...formValues,
      [name]: name === 'isAdmin' ? checked : value
    });
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setFormValues({
        ...formValues,
        image: file.name,
        imageFile: file,
        imagePreview: previewUrl
      });
    }
  };

  const handleFormSubmit = async () => {
    try {
      setLoading(true);
      let response;
      
      const formData = new FormData();
      formData.append('username', formValues.username);
      formData.append('email', formValues.email);
      
      if (formValues.password) {
        formData.append('password', formValues.password);
      }
      
      if (formValues.imageFile) {
        formData.append('image', formValues.imageFile);
      } else if (formValues.image) {
        formData.append('imageUrl', formValues.image);
      }
      
      formData.append('isAdmin', formValues.isAdmin);
      
      if (currentUser) {
        response = await userService.updateUser(currentUser._id, formData);
      } else {
        response = await userService.createUser(formData);
      }
      
      if (response.success) {
        if (formValues.imagePreview) {
          URL.revokeObjectURL(formValues.imagePreview);
        }
        
        fetchUsers();
        handleDialogClose();
      } else {
        throw new Error(response.error?.errorMessage || 'Operation failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while saving user');
      console.error('Error saving user:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    try {
      setLoading(true);
      const response = await userService.deleteUser(currentUser._id);
      
      if (response.success) {
        fetchUsers();
        handleDeleteDialogClose();
      } else {
        throw new Error(response.error?.errorMessage || 'Delete failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while deleting user');
      console.error('Error deleting user:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReactivateUser = async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      const response = await userService.reactivateUser(currentUser._id);
      
      if (response.success) {
        await fetchUsers();
        handleReactivateDialogClose();
      } else {
        throw new Error(response.error?.errorMessage || 'Failed to reactivate user account');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while reactivating user account');
      console.error('Error reactivating user:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivateUser = async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      const response = await userService.deactivateUser(currentUser._id);
      
      if (response.success) {
        await fetchUsers();
        handleDeactivateDialogClose();
      } else {
        throw new Error(response.error?.errorMessage || 'Failed to deactivate user account');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while deactivating user account');
      console.error('Error deactivating user:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAdmin = async (user) => {
    try {
      setLoading(true);
      const response = await userService.toggleAdminStatus(user._id);
      
      if (response.success) {
        fetchUsers();
      } else {
        throw new Error(response.error?.errorMessage || 'Operation failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while updating admin status');
      console.error('Error toggling admin status:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        User Management
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <TextField
            placeholder="Search users..."
            variant="outlined"
            size="small"
            value={search}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />,
            }}
            sx={{ mr: 2 }}
          />
          
          <FormControl variant="outlined" size="small" sx={{ width: 150, mr: 2 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              label="Status"
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={() => handleDialogOpen()}
        >
          Add User
        </Button>
      </Box>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Registered</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && page === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <CircularProgress sx={{ my: 3 }} />
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow 
                  key={user._id} 
                  sx={{ 
                    backgroundColor: user.isActive === false ? 'rgba(0, 0, 0, 0.04)' : 'inherit'
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar
                        alt={user.username}
                        src={user.image ? `${import.meta.env.VITE_IMAGE_PATH || ''}/${user.image}` : ''}
                        sx={{ mr: 2 }}
                      />
                      {user.username}
                    </Box>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    {user.isAdmin ? (
                      <Chip icon={<AdminIcon />} label="Admin" color="primary" size="small" />
                    ) : (
                      <Chip label="User" size="small" />
                    )}
                  </TableCell>
                  <TableCell>
                    {user.isActive !== false ? (
                      <Chip 
                        icon={<CheckCircleIcon />} 
                        label="Active" 
                        color="success" 
                        size="small" 
                      />
                    ) : (
                      <Chip 
                        icon={<BlockIcon />} 
                        label="Inactive" 
                        color="error" 
                        size="small" 
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit User">
                      <IconButton onClick={() => handleDialogOpen(user)}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>

                    {user.isActive === false ? (
                      <Tooltip title="Reactivate Account">
                        <IconButton onClick={() => handleReactivateDialogOpen(user)}>
                          <CheckCircleIcon color="success" />
                        </IconButton>
                      </Tooltip>
                    ) : (
                      <Tooltip title="Deactivate Account">
                        <IconButton onClick={() => handleDeactivateDialogOpen(user)}>
                          <BlockIcon color="warning" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Delete User">
                      <IconButton onClick={() => handleDeleteDialogOpen(user)}>
                        <DeleteIcon color="error" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
      
      {/* Add/Edit User Dialog */}
      <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {currentUser ? `Edit User: ${currentUser.username}` : 'Add New User'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1, pb: 2 }}>
            <TextField
              fullWidth
              margin="dense"
              label="Username"
              name="username"
              value={formValues.username}
              onChange={handleInputChange}
              required
            />
            <TextField
              fullWidth
              margin="dense"
              label="Email"
              type="email"
              name="email"
              value={formValues.email}
              onChange={handleInputChange}
              required
            />
            <TextField
              fullWidth
              margin="dense"
              label="Password"
              type="password"
              name="password"
              value={formValues.password}
              onChange={handleInputChange}
              required={!currentUser}
              helperText={currentUser ? "Leave blank to keep current password" : ""}
            />
            
            <Box sx={{ mt: 2, mb: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                Profile Image
              </Typography>
              
              {(formValues.imagePreview || (formValues.image && !formValues.imageFile)) && (
                <Box sx={{ mb: 2, mt: 1, display: 'flex', justifyContent: 'center' }}>
                  <Avatar
                    src={formValues.imagePreview || `${import.meta.env.VITE_IMAGE_PATH || ''}/${formValues.image}`}
                    alt="Profile preview"
                    sx={{ width: 100, height: 100 }}
                  />
                </Box>
              )}
              
              <Button
                variant="outlined"
                component="label"
                fullWidth
                sx={{ mt: 1 }}
              >
                Select Image File
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </Button>
              
              {formValues.imageFile && (
                <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                  Selected file: {formValues.imageFile.name}
                </Typography>
              )}
              
              <TextField
                fullWidth
                margin="dense"
                label="Or enter image URL"
                name="image"
                value={formValues.image}
                onChange={handleInputChange}
                sx={{ mt: 1 }}
                size="small"
              />
            </Box>
            
       
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button 
            variant="contained"
            onClick={handleFormSubmit}
            disabled={!formValues.username || !formValues.email || (!currentUser && !formValues.password) || !formValues.image}
          >
            {currentUser ? 'Save' : 'Add User'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteDialogClose}>
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{currentUser?.username}</strong>? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteDialogClose}>Cancel</Button>
          <Button 
            variant="contained" 
            color="error" 
            onClick={handleDeleteUser}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Reactivate User Account Dialog */}
      <Dialog open={reactivateDialogOpen} onClose={handleReactivateDialogClose}>
        <DialogTitle>Reactivate User Account</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Are you sure you want to reactivate <strong>{currentUser?.username}</strong>'s account?
          </Typography>
          <Typography variant="body2" color="text.secondary">
            When an account is reactivated:
            <ul>
              <li>The user will be able to log in again</li>
              <li>They will regain access to their previous data</li>
              <li>Their account status will be updated to active</li>
            </ul>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleReactivateDialogClose}>Cancel</Button>
          <Button 
            variant="contained" 
            color="success" 
            onClick={handleReactivateUser}
            disabled={loading}
          >
            {loading ? 'Reactivating...' : 'Reactivate Account'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Deactivate User Account Dialog */}
      <Dialog open={deactivateDialogOpen} onClose={handleDeactivateDialogClose}>
        <DialogTitle>Deactivate User Account</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Are you sure you want to deactivate <strong>{currentUser?.username}</strong>'s account?
          </Typography>
          <Typography variant="body2" color="text.secondary">
            When an account is deactivated:
            <ul>
              <li>The user will no longer be able to log in</li>
              <li>Their data will remain in the system</li>
              <li>You can reactivate their account at any time</li>
            </ul>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeactivateDialogClose}>Cancel</Button>
          <Button 
            variant="contained" 
            color="warning" 
            onClick={handleDeactivateUser}
            disabled={loading}
          >
            {loading ? 'Deactivating...' : 'Deactivate Account'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserManagement;