const User = require('../models/authModel');
const jwt = require('jsonwebtoken');
require('dotenv').config({
  path: './configs/.env',
});
module.exports.authMiddleware = async (req, res, next) => {
  console.log(req.body);
  const authHeader = req.headers['authorization'];
  console.log(authHeader);
  const token = authHeader.split(' ')[1];
  console.log(token);
  if (token == null) return res.sendStatus(401);
  jwt.verify(token, process.env.SECRET, async (err, decoded) => {
    console.log(decoded);
    console.log(err);
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          message: 'jwt expired',
        });
      } else if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
          message: 'invalid token',
        });
      }
      return res.status(403).json({ message: 'Failed to authenticate token' });
    }

    if (!decoded || !decoded) {
      return res.status(403).json({ message: 'Invalid token payload' });
    }
    const userToken = await User.findById(decoded.id);
    if (!userToken) return res.sendStatus(403);
    console.log(userToken);
    if (token == userToken.tokenSession) {
      req.userToken = userToken;
      req.userToken.id = userToken._id;
      req.decoded = decoded;
      console.log('validate sucess');
      res.setHeader('Authorization', `Bearer ${token}`);
      // res.json({
      //     sucess: true,
      //    name: userToken.username
      // })
      next();
    }
  });
};
