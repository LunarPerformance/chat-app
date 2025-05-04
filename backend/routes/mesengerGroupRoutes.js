const router = require('express').Router();
const {
  createGroup,
  getUserGroups,
  sendGroupMessage,
  getGroupMessages,
  imageMessageSend,
} = require('../controller/messengerGroupController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.post('/create-group', authMiddleware, createGroup);
router.get('/user-groups', authMiddleware, getUserGroups);
router.post('/send-message-group', authMiddleware, sendGroupMessage);
router.get('/get-messages-group/:id', authMiddleware, getGroupMessages);
router.post('/image-message-send-group', authMiddleware, imageMessageSend);

module.exports = router;
