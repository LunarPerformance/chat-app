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
  Chip,
  Tooltip,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Autocomplete
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Group as GroupIcon,
  Search as SearchIcon,
  PersonRemove as PersonRemoveIcon,
  Message as MessageIcon
} from '@mui/icons-material';
import { groupService, userService } from '../services/apiService';

const GroupManagement = () => {
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [currentGroup, setCurrentGroup] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formValues, setFormValues] = useState({
    groupName: '',
    adminId: '',
    members: []
  });

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const response = await groupService.getAllGroups(page + 1, rowsPerPage, search);
      
      if (response.success) {
        setGroups(response.groups);
        setTotal(response.pagination.total);
      } else {
        throw new Error('Failed to fetch groups');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while fetching groups');
      console.error('Error fetching groups:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await userService.getAllUsers(1, 100);
      if (response.success) {
        setUsers(response.users);
        console.log(response)
      }
    } catch (err) {
      console.error('Error fetching users for dropdown:', err);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [page, rowsPerPage, search]);

  useEffect(() => {
    fetchUsers();
  }, []);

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

  const handleDialogOpen = async (group = null) => {
    if (group) {
      setCurrentGroup(group);
      try {
        // Fetch complete group details including members
        setLoading(true);
        const response = await groupService.getGroupById(group._id);
        
        if (response.success) {
          const fullGroupDetails = response.group;
          // First find the admin user from the members array
          const adminMember = fullGroupDetails.members?.find(member => member.role === 'admin');
          
          setFormValues({
            groupName: fullGroupDetails.groupName,
            adminId: adminMember?.userId || fullGroupDetails.adminId || '',
            members: fullGroupDetails.members || []
          });
        } else {
          throw new Error('Failed to fetch group details');
        }
      } catch (err) {
        setError(err.message || 'An error occurred while fetching group details');
        console.error('Error fetching group details:', err);
      } finally {
        setLoading(false);
      }
    } else {
      setCurrentGroup(null);
      setFormValues({
        groupName: '',
        adminId: '',
        members: []
      });
    }
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCurrentGroup(null);
  };

  const handleDetailDialogOpen = async (group) => {
    try {
      setLoading(true);
      const response = await groupService.getGroupById(group._id);
      
      if (response.success) {
        setCurrentGroup(response.group);
        setDetailDialogOpen(true);
      } else {
        throw new Error('Failed to fetch group details');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while fetching group details');
      console.error('Error fetching group details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDetailDialogClose = () => {
    setDetailDialogOpen(false);
    setCurrentGroup(null);
    setSelectedUser(null); // Reset the selected user when closing the dialog
  };

  const handleDeleteDialogOpen = (group) => {
    setCurrentGroup(group);
    setDeleteDialogOpen(true);
  };

  const handleDeleteDialogClose = () => {
    setDeleteDialogOpen(false);
    setCurrentGroup(null);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormValues({
      ...formValues,
      [name]: value
    });
  };

  const handleFormSubmit = async () => {
    try {
      setLoading(true);
      let response;
      
      if (currentGroup) {
        // Update existing group
        response = await groupService.updateGroup(currentGroup._id, formValues);
      } else {
        // Create new group
        response = await groupService.createGroup(formValues);
      }
      
      if (response.success) {
        fetchGroups();
        handleDialogClose();
      } else {
        throw new Error(response.error?.errorMessage || 'Operation failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while saving group');
      console.error('Error saving group:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGroup = async () => {
    try {
      setLoading(true);
      const response = await groupService.deleteGroup(currentGroup._id);
      
      if (response.success) {
        fetchGroups();
        handleDeleteDialogClose();
      } else {
        throw new Error(response.error?.errorMessage || 'Delete failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while deleting group');
      console.error('Error deleting group:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUser) return;
    
    try {
      setLoading(true);
      const response = await groupService.addGroupMember(currentGroup._id, selectedUser._id);
      
      if (response.success) {
        // Refresh group details
        const updatedGroup = await groupService.getGroupById(currentGroup._id);
        if (updatedGroup.success) {
          setCurrentGroup(updatedGroup.group);
        }
        setSelectedUser(null);
      } else {
        throw new Error(response.error?.errorMessage || 'Failed to add member');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while adding member');
      console.error('Error adding member:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      setLoading(true);
      const response = await groupService.removeGroupMember(currentGroup._id, userId);
      
      if (response.success) {
        // Refresh group details
        const updatedGroup = await groupService.getGroupById(currentGroup._id);
        if (updatedGroup.success) {
          setCurrentGroup(updatedGroup.group);
        }
      } else {
        throw new Error(response.error?.errorMessage || 'Failed to remove member');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while removing member');
      console.error('Error removing member:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Group Management
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <TextField
            placeholder="Search groups..."
            variant="outlined"
            size="small"
            value={search}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />,
            }}
            sx={{ mr: 2 }}
          />
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleDialogOpen()}
        >
          Create Group
        </Button>
      </Box>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Group</TableCell>
              <TableCell>Members</TableCell>
              <TableCell>Created</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && page === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <CircularProgress sx={{ my: 3 }} />
                </TableCell>
              </TableRow>
            ) : groups.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No groups found
                </TableCell>
              </TableRow>
            ) : (
              groups.map((group) => (
                <TableRow key={group._id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar
                        alt={group.groupName}
                        src={group.groupImage ? `${import.meta.env.VITE_IMAGE_PATH || ''}/${group.groupImage}` : ''}
                        sx={{ mr: 2, bgcolor: 'primary.main' }}
                      >
                        <GroupIcon />
                      </Avatar>
                      {group.groupName}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={`${group.memberCount} members`} 
                      size="small" 
                      color="primary" 
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {new Date(group.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Details">
                      <IconButton onClick={() => handleDetailDialogOpen(group)}>
                        <GroupIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit Group">
                      <IconButton onClick={() => handleDialogOpen(group)}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Group">
                      <IconButton onClick={() => handleDeleteDialogOpen(group)}>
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
      
      {/* Group Detail Dialog */}
      <Dialog open={detailDialogOpen} onClose={handleDetailDialogClose} maxWidth="md" fullWidth>
        {currentGroup ? (
          <>
            <DialogTitle>
              {currentGroup.groupName}
            </DialogTitle>
            <DialogContent>
              <Box sx={{ pt: 1, pb: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Admin: {currentGroup.adminDetails?.username || 'Unknown'}
                </Typography>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, mb: 1, alignItems: 'center' }}>
                  <Typography variant="h6">
                    Members ({currentGroup.memberCount || currentGroup.members?.length || 0})
                  </Typography>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Autocomplete
                      options={users.filter(user => 
                        !currentGroup.members?.some(member => member._id === user._id)
                      )}
                      getOptionLabel={(option) => option.userName}
                      style={{ width: 200 }}
                      size="small"
                      value={selectedUser}
                      onChange={(event, newValue) => setSelectedUser(newValue)}
                      renderInput={(params) => <TextField {...params} label="Add member" />}
                    />
                    <Button 
                      startIcon={<AddIcon />}
                      variant="contained"
                      size="small"
                      sx={{ ml: 1 }}
                      disabled={!selectedUser}
                      onClick={handleAddMember}
                    >
                      Add
                    </Button>
                  </Box>
                </Box>
                
                <Paper variant="outlined" sx={{ mt: 2 }}>
                  <List>
                    {currentGroup.members && currentGroup.members.map((member, index) => {
                      // Look up user details from users array to get proper username
                      const userDetails = users.find(u => u._id === member._id || u._id === member.userId);
                      return (
                        <ListItem
                          key={`member-detail-${member._id || member.userId || index}`}
                          secondaryAction={
                            currentGroup.adminId !== member._id && (
                              <IconButton edge="end" onClick={() => handleRemoveMember(member._id || member.userId)}>
                                <PersonRemoveIcon />
                              </IconButton>
                            )
                          }
                        >
                          <ListItemAvatar>
                            <Avatar 
                              alt={userDetails?.userName || "User"} 
                              src={userDetails?.image ? `${import.meta.env.VITE_IMAGE_PATH || ''}/${userDetails.image}` : ''}
                            />
                          </ListItemAvatar>
                          <ListItemText 
                            primary={userDetails?.userName || `User ${(member._id || member.userName)?.substring(0,5) || ""}`} 
                            secondary={member._id === currentGroup.adminId ? 'Group Admin' : userDetails?.email || ''} 
                          />
                        </ListItem>
                      );
                    })}
                    
                    {(!currentGroup.members || currentGroup.members.length === 0) && (
                      <ListItem>
                        <ListItemText primary="No members found" />
                      </ListItem>
                    )}
                  </List>
                </Paper>
                
                <Box sx={{ mt: 3, display: 'flex', alignItems: 'center' }}>
                  <MessageIcon sx={{ mr: 1 }} color="primary" />
                  <Typography variant="subtitle1">
                    Total Messages: {currentGroup.messageCount || 0}
                  </Typography>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDetailDialogClose}>Close</Button>
            </DialogActions>
          </>
        ) : (
          <DialogContent>
            <CircularProgress />
          </DialogContent>
        )}
      </Dialog>
      
      {/* Add/Edit Group Dialog */}
      <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {currentGroup ? `Edit Group: ${currentGroup.groupName}` : 'Create New Group'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1, pb: 2 }}>
            <TextField
              fullWidth
              margin="dense"
              label="Group Name"
              name="groupName"
              value={formValues.groupName}
              onChange={handleInputChange}
              required
            />
            <Autocomplete
              options={users}
              getOptionLabel={(option) => option?.userName || option?.username || 'Unknown'}
              style={{ width: '100%', marginTop: 16 }}
              value={users.find(user => user._id === formValues.adminId) || null}
              onChange={(event, newValue) => {
                setFormValues({
                  ...formValues,
                  adminId: newValue?._id || ''
                });
              }}
              renderOption={(props, option) => (
                <li {...props} key={`user-option-${option._id}`}>
                  <Avatar 
                    src={option?.image ? `${import.meta.env.VITE_IMAGE_PATH || ''}/${option.image}` : ''}
                    alt={option?.userName || option?.username || ''}
                    sx={{ width: 24, height: 24, mr: 1 }}
                  />
                  {option?.userName || option?.username || 'Unknown'}
                </li>
              )}
              renderInput={(params) => <TextField {...params} label="Group Admin" required />}
              isOptionEqualToValue={(option, value) => option._id === value._id}
            />
            
            {currentGroup && formValues.members && formValues.members.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Group Members
                </Typography>
                <Paper variant="outlined" sx={{ maxHeight: 200, overflow: 'auto' }}>
                  <List dense>
                    {formValues.members.map((member, index) => {
                      // Check both member._id and member.userId to account for different response formats
                      const userDetails = users.find(u => u._id === member.userId || u._id === member._id);
                      return (
                        <ListItem key={`member-edit-${member.userId || member._id || index}`} divider={index < formValues.members.length - 1}>
                          <ListItemAvatar>
                            <Avatar
                              alt={userDetails?.userName || "User"}
                              src={userDetails?.image ? `${import.meta.env.VITE_IMAGE_PATH || ''}/${userDetails.image}` : ''}
                            />
                          </ListItemAvatar>
                          <ListItemText
                            primary={userDetails?.userName || `User ${member.userName || member._id?.substring(0,5) || ""}`}
                            secondary={`Role: ${member.role || 'member'}`}
                          />
                        </ListItem>
                      );
                    })}
                  </List>
                </Paper>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button 
            variant="contained"
            onClick={handleFormSubmit}
            disabled={!formValues.groupName || !formValues.adminId}
          >
            {currentGroup ? 'Save' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteDialogClose}>
        <DialogTitle>Delete Group</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{currentGroup?.groupName}</strong>? 
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteDialogClose}>Cancel</Button>
          <Button 
            variant="contained" 
            color="error" 
            onClick={handleDeleteGroup}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GroupManagement;