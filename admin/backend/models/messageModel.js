const mongoose = require('mongoose');
const { Schema } = mongoose;
const dbManager = require('../config/dbManager');

// Define the message schema - matching the structure in the main backend
const messageSchema = new Schema(
  {
    senderName: {
      type: String,
      required: true
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users'
    },
    message: {
      text: {
        type: String,
        default: ''
      },
      image: {
        type: String,
        default: ''
      }
    },
    status: {
      type: String,
      default: 'unseen'
    },
    isGroup: {
      type: Boolean,
      default: false
    },
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'groups'
    },
    isFlagged: {
      type: Boolean,
      default: false
    },
    flagReason: {
      type: String,
      default: ''
    },
    flaggedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'admin'
    },
    flaggedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

// Export the message model using our dbManager
module.exports = dbManager.getModel('messages', messageSchema);