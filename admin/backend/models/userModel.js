const mongoose = require('mongoose');
const { Schema } = mongoose;
const dbManager = require('../config/dbManager');

// Define the user schema - matching the structure in the main backend
const userSchema = new Schema(
  {
    username: {
      type: String,
      require: true,
    },
    email: {
      type: String,
      require: true,
    },
    password: {
      type: String,
      require: true,
      select: false,
    },
    image: {
      type: String,
      require: true,
    },
    tokenSession: {
      type: String,
      require: false,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: false, // corrected 'falsle' to 'false'
    },
  },
  { timestamps: true }
);

// Export the user model using our dbManager
module.exports = dbManager.getModel('users', userSchema);