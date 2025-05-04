const { model, Schema } = require('mongoose');

const registerModel = new Schema(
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
      selector: false,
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
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = model('users', registerModel);
