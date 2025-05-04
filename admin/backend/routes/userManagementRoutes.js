const express = require('express');
const router = express.Router();
const userManagementController = require('../controllers/userManagementController');

// User management routes
router.get('/', userManagementController.getAllUsers);
router.get('/:id', userManagementController.getUserById);
router.post('/', userManagementController.createUser);
router.put('/:id', userManagementController.updateUser);
router.delete('/:id', userManagementController.deleteUser);
router.put('/:id/toggle-admin', userManagementController.toggleAdminStatus);
router.post('/:id/update-image', userManagementController.updateUserImage);
router.patch('/:id/reactivate', userManagementController.reactivateUser);
router.patch('/:id/deactivate', userManagementController.deactivateUser);

module.exports = router;