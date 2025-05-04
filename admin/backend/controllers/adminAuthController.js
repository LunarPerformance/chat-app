const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const adminSchema =require('../models/admin')// Adjust the path as necessary
// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret_key_123', {
    expiresIn: '1d',
  });
};

// @desc    Admin login
// @route   POST /api/admin/auth/login
// @access  Public
exports.adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: {
          errorMessage: ['Please provide all required fields']
        }
      });
    }

    // Find user by username
    const user = await adminSchema.findOne({username});

    if (!user) {
      return res.status(401).json({
        error: {
          errorMessage: ['Invalid username or password']
        }
      });
    }


    
console.log(user);
    // Check if password is correct
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        error: {
          errorMessage: ['Invalid username or password']
        }
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Set cookie
    res.cookie('adminToken', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    // Send response
    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        password: user.password,
      },
      token,
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error']
      }
    });
  }
};

// @desc    Admin logout
// @route   POST /api/admin/auth/logout
// @access  Private
exports.adminLogout = async (req, res) => {
  try {
    // Clear cookie
    res.clearCookie('adminToken');

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Admin logout error:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error']
      }
    });
  }
};

