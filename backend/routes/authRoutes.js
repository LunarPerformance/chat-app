const router = require('express').Router();
const {
  userRegister,
  userLogin,
  signOffUser,
} = require('../controller/authController');
const { getFriends } = require('../controller/messengerController');
const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { error: { errorMessage: 'Too many attempts, please try again later.' } },
});

router.post('/user-register', authLimiter, userRegister);
router.post('/user-login', authLimiter, userLogin);
router.patch('/user/:id/sign-off', signOffUser);
module.exports = router;
