const Message = require('../models/messageModel');
const Group = require('../models/groupModel');
const User = require('../models/authModel');
const formidable = require('formidable');
const fs = require('fs');
const path = require('path');

async function getLastMessageGroup(myId, grId) {
  // Get the most recent message in the group, regardless of who sent it
  const msg = await Message.findOne({
    groupId: grId,
    isGroup: true,
  }).sort({
    createdAt: -1, // Use createdAt instead of updatedAt for more accurate sorting
  });

  return msg;
}
exports.getUserGroups = async (req, res) => {
  const myId = req.userToken.id;
  let groupMessage = [];

  try {
    // Find groups where user is a member
    const groups = await Group.find({
      'members.userId': myId,
    });

    // Process groups in parallel instead of sequentially for better performance
    const groupPromises = groups.map(async (group) => {
      const lastMessage = await getLastMessageGroup(myId, group._id);

      // Get user info for group members
      const memberPromises = group.members.map(async (member) => {
        if (member.userId === myId) {
          return {
            ...member.toObject(),
            isCurrentUser: true,
          };
        }

        const userInfo = await User.findById(member.userId).select(
          'userName image'
        );
        return {
          ...member.toObject(),
          userName: userInfo ? userInfo.userName : 'Unknown User',
          image: userInfo ? userInfo.image : 'default.png',
        };
      });

      const membersWithInfo = await Promise.all(memberPromises);

      return {
        grdInfo: {
          ...group.toObject(),
          members: membersWithInfo,
        },
        msgInfo: lastMessage,
      };
    });

    groupMessage = await Promise.all(groupPromises);

    res.status(200).json({
      success: true,
      groups: groupMessage,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: {
        errorMessage: 'Internal Server Error',
      },
    });
  }
};
// Create a new group
module.exports.createGroup = async (req, res) => {
  const myId = req.userToken.id;
  const { groupName, members } = req.body;

  try {
    // Make sure the creator is included in members
    const allMembers = [...members];
    if (!allMembers.includes(myId)) {
      allMembers.push(myId);
    }

    // Create members array with proper format
    const groupMembers = allMembers.map((userId) => ({
      userId,
      role: userId === myId ? 'admin' : 'member',
    }));

    const newGroup = new Group({
      groupName: groupName,
      members: groupMembers,
      createdBy: myId,
    });

    const group = await newGroup.save();
    res.status(201).json({
      success: true,
      group,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: {
        errorMessage: 'Internal Server Error',
      },
    });
  }
};

// Get all groups where user is a member

// Send message to a group
exports.sendGroupMessage = async (req, res) => {
  const myId = req.userToken.id;
  console.log(req.body);
  const { senderName, groupId, message } = req.body;

  try {
    // Check if user is a member of the group
    const group = await Group.findOne({
      _id: groupId,
      'members.userId': myId,
    });

    if (!group) {
      return res.status(403).json({
        error: {
          errorMessage: 'You are not a member of this group',
        },
      });
    }

    const newMessage = new Message({
      senderId: myId,
      senderName: senderName,
      reverseId: ' ',
      isGroup: true,
      groupId: groupId,
      message: {
        text: message,
        image: '',
      },
    });
    console.log(newMessage);
    const savedMessage = await newMessage.save();

    res.status(201).json({
      success: true,
      message: savedMessage,
    });
  } catch (error) {
    console.log(error);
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
    const { senderName, groupId, imageName } = fields;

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
          const insertMessage = await Message.create({
            senderId: senderId,
            senderName: senderName,
            isGroup: true,
            reverseId: ' ',
            groupId: groupId,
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
// Get all messages for a group
exports.getGroupMessages = async (req, res) => {
  const myId = req.userToken.id;
  const groupId = req.params.id;

  try {
    // Check if user is a member of the group
    const group = await Group.findOne({
      _id: groupId,
      'members.userId': myId,
    });

    if (!group) {
      return res.status(403).json({
        error: {
          errorMessage: 'You are not a member of this group',
        },
      });
    }

    const messages = await Message.find({
      groupId: groupId,
      isGroup: true,
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: {
        errorMessage: 'Internal Server Error',
      },
    });
  }
};

// Mark group messages as seen
exports.markGroupMessagesSeen = async (req, res) => {
  const myId = req.userToken.id;
  const { groupId, messageIds } = req.body;

  try {
    // Update all messages to add current user to seenBy array
    await Message.updateMany(
      {
        _id: { $in: messageIds },
        groupId: groupId,
        isGroup: true,
        'seenBy.userId': { $ne: myId }, // Only if not already seen
      },
      {
        $push: {
          seenBy: {
            userId: myId,
            seenAt: new Date(),
          },
        },
      }
    );

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: {
        errorMessage: 'Internal Server Error',
      },
    });
  }
};
