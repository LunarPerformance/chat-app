const User = require('../models/userModel');
const bcrypt = require('bcrypt');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const statusFilter = req.query.status || 'all';

    let query = {};
    
    // Apply search filter
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    
    // Apply status filter
    if (statusFilter === 'active') {
      query.isActive = { $ne: false }; // Either true or undefined
    } else if (statusFilter === 'inactive') {
      query.isActive = false;
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      users,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Get user by ID
// @route   GET /api/admin/users/:id
// @access  Private/Admin
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        error: {
          errorMessage: ['User not found'],
        },
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Error getting user by ID:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Create new user
// @route   POST /api/admin/users
// @access  Private/Admin
exports.createUser = async (req, res) => {
  try {
    const formidable = require('formidable');
    const fs = require('fs');
    const path = require('path');
    
    const form = new formidable.IncomingForm();
    
    form.parse(req, async (err, fields, files) => {
      if (err) {
        return res.status(500).json({
          error: {
            errorMessage: ['Error parsing form data'],
          },
        });
      }
      
      // Extract fields and ensure they're strings
      const username = String(fields.username || '');
      const email = String(fields.email || '');
      const password = String(fields.password || '');
      const isAdmin = fields.isAdmin === 'true';
      
      if (!username || !email || !password) {
        return res.status(400).json({
          error: {
            errorMessage: ['Please provide all required fields'],
          },
        });
      }
      
      try {
        // Check if user already exists
        const userExists = await User.findOne({ email });

        if (userExists) {
          return res.status(400).json({
            error: {
              errorMessage: ['User with this email already exists'],
            },
          });
        }

        // Hash password - ensure password is a string
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        let imageName = 'default.png';
        
        // Handle image file if provided
        if (files.image && files.image.filepath) {
          const originalFilename = files.image.originalFilename || 'profile.jpg';
          const fileExtension = originalFilename.split('.').pop();
          imageName = `user_${Date.now()}.${fileExtension}`;
          
          // Define path for saving the image
          const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../../public/images');
          
          // Ensure upload directory exists
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          
          const newPath = path.join(uploadDir, imageName);
          
          console.log('Source path:', files.image.filepath);
          console.log('Destination path:', newPath);
          
          try {
            // Copy file to destination
            await fs.promises.copyFile(files.image.filepath, newPath);
            console.log('File copied successfully');
          } catch (copyError) {
            console.error('Error copying file:', copyError);
            // Use default image if copy fails
            imageName = 'default.png';
          }
        }

        // Create new user
        const newUser = await User.create({
          username,
          email,
          password: hashedPassword,
          image: imageName,
          isAdmin: isAdmin || false,
        });

        if (newUser) {
          res.status(201).json({
            success: true,
            user: {
              _id: newUser._id,
              username: newUser.username,
              email: newUser.email,
              image: newUser.image,
              isAdmin: newUser.isAdmin,
              createdAt: newUser.createdAt,
            },
          });
        } else {
          res.status(400).json({
            error: {
              errorMessage: ['Invalid user data'],
            },
          });
        }
      } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({
          error: {
            errorMessage: ['Internal server error'],
          },
        });
      }
    });
  } catch (error) {
    console.error('Error in createUser controller:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
  try {
    const formidable = require('formidable');
    const fs = require('fs');
    const path = require('path');
    
    const form = new formidable.IncomingForm();
    
    form.parse(req, async (err, fields, files) => {
      if (err) {
        return res.status(500).json({
          error: {
            errorMessage: ['Error parsing form data'],
          },
        });
      }
      
      try {
        // Extract fields and ensure they're strings
        const username = String(fields.username || '');
        const email = String(fields.email || '');
        const password = fields.password ? String(fields.password) : '';
        const isAdmin = fields.isAdmin === 'true';
        const userId = req.params.id;
        
        // Find the user
        const user = await User.findById(userId);
        
        if (!user) {
          return res.status(404).json({
            error: {
              errorMessage: ['User not found'],
            },
          });
        }
        
        // Check if email is being changed and if it already exists
        if (email && email !== user.email) {
          const emailExists = await User.findOne({ email });

          if (emailExists) {
            return res.status(400).json({
              error: {
                errorMessage: ['User with this email already exists'],
              },
            });
          }
        }
        
        // Update basic fields
        if (username) user.username = username;
        if (email) user.email = email;
        
        // Update admin status
        user.isAdmin = isAdmin;
        
        // Handle image file if provided
        if (files.image && files.image.filepath) {
          const originalFilename = files.image.originalFilename || 'profile.jpg';
          const fileExtension = originalFilename.split('.').pop();
          const newFilename = `user_${userId}_${Date.now()}.${fileExtension}`;
          
          // Define path for saving the image
          const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../../public/images');
          
          // Ensure upload directory exists
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          
          const newPath = path.join(uploadDir, newFilename);
          
          console.log('Update - Source path:', files.image.filepath);
          console.log('Update - Destination path:', newPath);
          
          try {
            // Copy file to destination
            await fs.promises.copyFile(files.image.filepath, newPath);
            console.log('File updated successfully');
            // Update image field
            user.image = newFilename;
          } catch (copyError) {
            console.error('Error copying file during update:', copyError);
            // Keep existing image if copy fails
          }
        }
        
        // Update password if provided
        if (password && password.trim() !== '') {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(password, salt);
        }
        
        // Save the updated user
        const updatedUser = await user.save();
        
        res.status(200).json({
          success: true,
          user: {
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            image: updatedUser.image,
            isAdmin: updatedUser.isAdmin,
          },
        });
      } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({
          error: {
            errorMessage: ['Internal server error'],
          },
        });
      }
    });
  } catch (error) {
    console.error('Error in updateUser controller:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: {
          errorMessage: ['User not found'],
        },
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.admin._id.toString()) {
      return res.status(400).json({
        error: {
          errorMessage: ['You cannot delete your own account'],
        },
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Toggle user admin status
// @route   PUT /api/admin/users/:id/toggle-admin
// @access  Private/Admin
exports.toggleAdminStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: {
          errorMessage: ['User not found'],
        },
      });
    }

    // Prevent admin from removing their own admin privileges
    if (user._id.toString() === req.admin._id.toString()) {
      return res.status(400).json({
        error: {
          errorMessage: ['You cannot change your own admin status'],
        },
      });
    }

    user.isAdmin = !user.isAdmin;
    await user.save();

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        image: user.image,
        isAdmin: user.isAdmin,
      },
      message: `Admin status ${user.isAdmin ? 'enabled' : 'disabled'} successfully`,
    });
  } catch (error) {
    console.error('Error toggling admin status:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Update user profile image
// @route   POST /api/admin/users/:id/update-image
// @access  Private/Admin
exports.updateUserImage = async (req, res) => {
  try {
    const formidable = require('formidable');
    const fs = require('fs');
    const path = require('path');
    
    const form = new formidable.IncomingForm();
    
    form.parse(req, async (err, fields, files) => {
      if (err) {
        return res.status(500).json({
          error: {
            errorMessage: ['Error parsing form data'],
          },
        });
      }
      
      // Check if image file was provided
      if (!files.image) {
        return res.status(400).json({
          error: {
            errorMessage: ['No image file provided'],
          },
        });
      }
      
      try {
        // Find user by ID
        const userId = req.params.id;
        const user = await User.findById(userId);
        
        if (!user) {
          return res.status(404).json({
            error: {
              errorMessage: ['User not found'],
            },
          });
        }
        
        // Generate unique filename for the image
        const originalFilename = files.image.originalFilename || 'profile.jpg';
        const fileExtension = originalFilename.split('.').pop();
        const newFilename = `user_${userId}_${Date.now()}.${fileExtension}`;
        
        // Define path for saving the image
        const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../../public/images');
        
        // Ensure upload directory exists
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        
        const newPath = path.join(uploadDir, newFilename);
        
        // Copy file to destination
        fs.copyFile(files.image.filepath, newPath, async (error) => {
          if (error) {
            console.error('Error copying image file:', error);
            return res.status(500).json({
              error: {
                errorMessage: ['Failed to save image'],
              },
            });
          }
          
          // Update user's image field in database
          user.image = newFilename;
          await user.save();
          
          res.status(200).json({
            success: true,
            user: {
              _id: user._id,
              username: user.username,
              email: user.email,
              image: user.image,
              isAdmin: user.isAdmin,
            },
            message: 'Profile image updated successfully',
          });
        });
      } catch (error) {
        console.error('Error updating user image:', error);
        res.status(500).json({
          error: {
            errorMessage: ['Internal server error'],
          },
        });
      }
    });
  } catch (error) {
    console.error('Error in updateUserImage controller:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Reactivate a user account
// @route   PATCH /api/admin/users/:id/reactivate
// @access  Private/Admin
exports.reactivateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: {
          errorMessage: ['User not found'],
        },
      });
    }

    // Only update if the user is currently inactive
    if (user.isActive) {
      return res.status(400).json({
        error: {
          errorMessage: ['User account is already active'],
        },
      });
    }

    // Reactivate the account
    user.isActive = true;
    await user.save();

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        image: user.image,
        isAdmin: user.isAdmin,
        isActive: user.isActive
      },
      message: 'User account reactivated successfully',
    });
  } catch (error) {
    console.error('Error reactivating user account:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Deactivate a user account
// @route   PATCH /api/admin/users/:id/deactivate
// @access  Private/Admin
exports.deactivateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: {
          errorMessage: ['User not found'],
        },
      });
    }

    // Only update if the user is currently active
    if (!user.isActive) {
      return res.status(400).json({
        error: {
          errorMessage: ['User account is already inactive'],
        },
      });
    }

    // Prevent admin from deactivating themselves
    if (user._id.toString() === req.admin._id.toString()) {
      return res.status(400).json({
        error: {
          errorMessage: ['You cannot deactivate your own account'],
        },
      });
    }

    // Deactivate the account
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        image: user.image,
        isAdmin: user.isAdmin,
        isActive: user.isActive
      },
      message: 'User account deactivated successfully',
    });
  } catch (error) {
    console.error('Error deactivating user account:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};