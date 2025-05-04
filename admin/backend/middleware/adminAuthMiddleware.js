const jwt = require('jsonwebtoken');
const Admin = require('../models/admin'); // Changed to use admin model

const adminAuthMiddleware = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.adminToken) {
      token = req.cookies.adminToken;
    }

    if (!token) {
      return res.status(401).json({
        error: {
          errorMessage: 'Not authorized, please login first'
        }
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_123');
    
    const admin = await Admin.findById(decoded.id).select('-password');
    
    if (!admin) {
      return res.status(401).json({
        error: {
          errorMessage: 'Admin not found'
        }
      });
    }

    req.admin = admin; // Changed from req.user to req.admin
    next();
  } catch (error) {
    console.error('Admin auth error:', error);
    res.status(401).json({
      error: {
        errorMessage: 'Not authorized, token failed'
      }
    });
  }
};

module.exports = adminAuthMiddleware;