const { model, Schema } = require('mongoose');

const groupMessageModel = new Schema(
  {
    groupName: { type: String, required: true },
    image: { type: String, default: 'default-group.png' },
    members: [
      {
        userId: { type: String, required: true },
        role: {
          type: String,
          default: 'member',
          enum: ['admin', 'member'],
        },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    createdBy: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = model('group', groupMessageModel);
