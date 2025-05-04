const express = require('express');
const router = express.Router();
const messageManagementController = require('../controllers/messageManagementController');

// Message management routes
router.get('/statistics', messageManagementController.getMessageStatistics);
router.get('/', messageManagementController.getAllMessages);
router.get('/:id', messageManagementController.getMessageById);
router.delete('/:id', messageManagementController.deleteMessage);
router.put('/:id/flag', messageManagementController.flagMessage);
router.put('/:id/unflag', messageManagementController.unflagMessage);

module.exports = router;