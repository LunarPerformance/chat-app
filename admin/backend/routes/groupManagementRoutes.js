const express = require('express');
const router = express.Router();
const groupManagementController = require('../controllers/groupManagementController');

// Group management routes
router.get('/', groupManagementController.getAllGroups);
router.get('/:id', groupManagementController.getGroupById);
router.post('/', groupManagementController.createGroup);
router.put('/:id', groupManagementController.updateGroup);
router.delete('/:id', groupManagementController.deleteGroup);
router.post('/:id/members', groupManagementController.addGroupMember);
router.delete('/:id/members/:userId', groupManagementController.removeGroupMember);

module.exports = router;