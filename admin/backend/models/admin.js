const mongoose = require('mongoose');
const { Schema } = mongoose;
const dbManager = require('../config/dbManager');

const adminSchema = new Schema(
  {
    username: {
      type: String,
      require: true,
    },

    password: {
      type: String,
      require: true,
    },

    tokenSession: {
      type: String,
      require: false,
      default: '',
    },

  },
  { timestamps: true }
);

// Use the dbManager to create and manage the model
module.exports = dbManager.getModel('admins', adminSchema);
