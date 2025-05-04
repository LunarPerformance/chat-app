const router = require('express').Router();
const { userEdit } = require('../controller/authController');
const {
  deliverMessage,
  seenMessage,
  getFriends,
  messageUploadDB,
  imageMessageSend,
  getMessage,
  logOutUser,
} = require('../controller/messengerController');
const { authMiddleware } = require('../middleware/authMiddleware');
router.post('/user-edit', authMiddleware, userEdit);
router.get('/get-friends', authMiddleware, getFriends);
router.post('/send-message', authMiddleware, messageUploadDB);
router.get('/get-message/:id', authMiddleware, getMessage);
router.post('/image-message-send', authMiddleware, imageMessageSend);
router.post('/seen-message', authMiddleware, seenMessage);
router.post('/deliver-message', authMiddleware, deliverMessage);
router.post('/logout-user', authMiddleware, logOutUser);
module.exports = router;
