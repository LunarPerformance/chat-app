const User = require('../models/authModel');
const messageModel = require('../models/messageModel');
const Message = require('../models/messageModel');
const fs = require('fs');
const formidable = require('formidable');
const path = require('path');
const { reverse } = require('dns');
async function getLastMessage(myId, fdId) {
  const msg = messageModel
    .findOne({
      $or: [
        {
          $and: [
            {
              senderId: {
                $eq: myId,
              },
            },
            {
              reverseId: {
                $eq: fdId,
              },
            },
          ],
        },
        {
          $and: [
            {
              reverseId: {
                $eq: myId,
              },
            },
            {
              senderId: {
                $eq: fdId,
              },
            },
          ],
        },
      ],
    })
    .sort({
      updatedAt: -1,
    });
  return msg;
}
module.exports.getFriends = async (req, res) => {
  const myId = req.userToken.id;
  let fndMessage = [];
  console.log(myId);
  try {
    const friendGet = await User.find({
      _id: {
        $ne: myId,
      },
    });
    // const filter = friendGet.filter((d) => d.id !== myId);
    for (let i = 0; i < friendGet.length; i++) {
      let lmsg = await getLastMessage(myId, friendGet[i].id);
      fndMessage = [
        ...fndMessage,
        {
          fndInfo: friendGet[i],
          msgInfo: lmsg,
        },
      ];
    }
    let data = fndMessage.filter(
      (n) => n.msgInfo === null || n.msgInfo !== null
    );
    console.log('mydata ' + fndMessage);
    res.status(200).json({
      success: true,
      friends: data,
      // friends: fndMessage.map((f) => {
      // friends: friendGet.map((friend) => ({
      //   _id: friend._id, // For backwards compatibility
      //   username: friend.username, // Match the casing in your frontend
      //   image: friend.image,
      //   //       tokenSession: friend.tokenSession,
      // }),
      // friends: friendGet.map((friend) => ({
      //   _id: friend._id, // For backwards compatibility
      //   username: friend.username, // Match the casing in your frontend
      //   image: friend.image,
      //   //       tokenSession: friend.tokenSession,
      // })),
    });
  } catch (error) {
    res.status(500).json({
      error: {
        errorMessage: 'Internal Server Error',
      },
    });
  }
};

module.exports.messageUploadDB = async (req, res) => {
  const myId = req.userToken.id;
  // console.log(myId)
  // console.log(req.body)
  const { senderName, reverseId, message } = req.body;
  console.log(senderName);
  const senderId = myId;
  try {
    const insertMessage = new Message({
      senderName: senderName,
      senderId: senderId,
      reverseId: reverseId,
      message: {
        image: '',
        text: message,
      },
    });
    const data = await insertMessage.save();

    res.status(200).json({
      success: true,
      message: data,
    });
  } catch (error) {
    res.status(500).json({
      error: {
        errorMessage: 'Internal Server Error',
      },
    });
  }
};
// controller get message from friends

module.exports.getMessage = async (req, res) => {
  const myId = req.userToken.id;
  const fdId = req.params.id;
  console.log(myId);
  console.log(fdId);
  try {
    let getAllMessage = await messageModel.find({
      $or: [
        {
          $and: [
            {
              senderId: {
                $eq: myId,
              },
            },
            {
              reverseId: {
                $eq: fdId,
              },
            },
          ],
        },
        {
          $and: [
            {
              reverseId: {
                $eq: myId,
              },
            },
            {
              senderId: {
                $eq: fdId,
              },
            },
          ],
        },
      ],
    });

    console.log(getAllMessage);
    // getAllMessage = getAllMessage.filter(
    //   (m) =>
    //     (m.senderId === myId && m.reverseId === fdId) ||
    //     (m.reverseId === myId && m.senderId === fdId)
    // );
    // console.log(getAllMessage);
    res.status(200).json({
      success: true,
      message: getAllMessage,
    });
  } catch (error) {
    res.status(500).json({
      error: {
        errorMessage: 'Internal Server Error',
      },
    });
  }
};
module.exports.imageMessageSend = async (req, res) => {
  const myId = req.userToken.id;
  // console.log(myId)
  // console.log(req.body)
  const senderId = myId;
  const form = formidable();

  form.parse(req, (err, fields, files) => {
    const { senderName, reverseId, imageName } = fields;

    const newPath = path.join(
      process.env.DIR_PATH,
      process.env.NEW_PATH,
      imageName
    );
    console.log(newPath);
    files.image.originalFilename = imageName;

    try {
      fs.copyFile(files.image.filepath, newPath, async (err) => {
        if (err) {
          res.status(500).json({
            error: {
              errorMessage: 'Image upload fail',
            },
          });
        } else {
          const insertMessage = await messageModel.create({
            senderId: senderId,
            senderName: senderName,
            reverseId: reverseId,
            message: {
              text: '',
              image: files.image.originalFilename,
            },
          });
          res.status(201).json({
            success: true,
            message: insertMessage,
          });
        }
      });
    } catch (error) {
      res.status(500).json({
        error: {
          errorMessage: 'Internal Server Error',
        },
      });
    }
  });
};
module.exports.seenMessage = async (req, res) => {
  console.log(req.body);
  let messageId = { _id: req.body._id };
  const seen_message = await messageModel.findOneAndUpdate(messageId, {
    status: 'seen',
  });
  console.log(seen_message);
  try {
    seen_message;
    res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.log(error);
  }
};
module.exports.deliverMessage = async (req, res) => {
  console.log(await req.body);
  let messageId = { _id: req.body._id };
  const delivaredMessage = await messageModel.findOneAndUpdate(messageId, {
    status: 'delivered',
  });
  try {
    console.log(delivaredMessage);
    delivaredMessage;
    res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.log(error);
  }
};

module.exports.logOutUser = async (req, res) => {
  console.log(await req.body);
  let userId = { _id: req.body._id };
  const clearToken = await messageModel.findOneAndUpdate(userId, {
    sessionToken: '',
  });
  try {
    console.log(clearToken);
    clearToken;
    res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.log(error);
  }
};
