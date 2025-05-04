const mongoose = require('mongoose');
const { Schema } = mongoose;
const dbManager = require('../config/dbManager');

// Define the group schema - matching the structure in the main backend
const groupSchema = new Schema(
  {
    groupName: {
      type: String,
      required: true,
    },
    groupTagline: {
      type: String,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    image: {
      type: String,
      default: 'group-default.png',
    },
    members: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'users',
        },
        role: {
          type: String,
          enum: ['admin', 'member'],
          default: 'member',
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

// Export the group model using our dbManager
module.exports = dbManager.getModel('groups', groupSchema);