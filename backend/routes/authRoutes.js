const router = require('express').Router();
const {
  userRegister,
  userLogin,
  signOffUser,
} = require('../controller/authController');
const { getFriends } = require('../controller/messengerController');
router.post('/user-register', userRegister);
router.post('/user-login', userLogin);
router.patch('/user/:id/sign-off', signOffUser);
module.exports = router;
