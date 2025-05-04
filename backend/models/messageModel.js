const { model, Schema } = require('mongoose');

const messageSchema = new Schema(
  {
    senderId: {
      type: String,
      required: true,
    },
    senderName: {
      type: String,
      required: true,
    },
    isGroup: {
      type: Boolean,
      default: false,
    },
    reverseId: {
      type: String,
      required: true,
    },
    groupId: {
      type: String,
      default: null,
    },
    message: {
      text: {
        type: String,
        default: '',
      },
      image: {
        type: String,
        default: '',
      },
    },
    status: {
      type: String,
      default: 'unseen',
    },
  },
  { timestamps: true }
);

module.exports = model('message', messageSchema);
