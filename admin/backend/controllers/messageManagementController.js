// Use our local model definitions instead of importing from main backend
const Message = require('../models/messageModel');
const User = require('../models/userModel');
const Group = require('../models/groupModel');

// @desc    Get all messages with pagination and filtering
// @route   GET /api/admin/messages
// @access  Private/Admin
exports.getAllMessages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const userId = req.query.userId;
    const groupId = req.query.groupId;
    const messageType = req.query.type;
    const search = req.query.search || '';

    // Build query
    let query = {};
    
    if (userId) {
      query.senderId = userId;
    }
    
    if (groupId) {
      query.groupId = groupId;
      query.isGroup = true;
    }
    
    if (messageType) {
      query.messageType = messageType;
    }
    
    if (search) {
      query.message = { $regex: search, $options: 'i' };
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Message.countDocuments(query);

    // Populate sender information
    const populatedMessages = await Promise.all(
      messages.map(async (message) => {
        // Get sender info
        const sender = await User.findById(message.senderId, 'userName email image');
        
        // Get group/receiver info
        let recipient = null;
        if (message.isGroup) {
          recipient = await Group.findById(message.groupId, 'groupName groupImage');
        } else {
          recipient = await User.findById(message.receiverId, 'userName email image');
        }

        return {
          _id: message._id,
          message: message.message,
          sender: sender || { userName: 'Unknown User' },
          recipient: recipient || { name: 'Unknown Recipient' },
          isGroup: message.isGroup,
          messageType: message.messageType,
          status: message.status,
          createdAt: message.createdAt,
        };
      })
    );

    res.status(200).json({
      success: true,
      messages: populatedMessages,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error getting messages:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Get message by ID
// @route   GET /api/admin/messages/:id
// @access  Private/Admin
exports.getMessageById = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        error: {
          errorMessage: ['Message not found'],
        },
      });
    }

    // Get sender info
    const sender = await User.findById(message.senderId, 'userName email image');
    
    // Get group/receiver info
    let recipient = null;
    if (message.isGroup) {
      recipient = await Group.findById(message.groupId, 'groupName groupImage');
    } else {
      recipient = await User.findById(message.receiverId, 'userName email image');
    }

    const messageDetails = {
      _id: message._id,
      message: message.message,
      sender: sender || { userName: 'Unknown User' },
      recipient: recipient || { name: 'Unknown Recipient' },
      isGroup: message.isGroup,
      messageType: message.messageType,
      status: message.status,
      createdAt: message.createdAt,
    };

    res.status(200).json({
      success: true,
      message: messageDetails,
    });
  } catch (error) {
    console.error('Error getting message:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Delete a message
// @route   DELETE /api/admin/messages/:id
// @access  Private/Admin
exports.deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        error: {
          errorMessage: ['Message not found'],
        },
      });
    }

    await message.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Flag a message as inappropriate
// @route   PUT /api/admin/messages/:id/flag
// @access  Private/Admin
exports.flagMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        error: {
          errorMessage: ['Message not found'],
        },
      });
    }

    message.isFlagged = true;
    message.flagReason = req.body.reason || 'Flagged by admin';
    message.flaggedBy = req.admin._id; // Changed from req.user._id to req.admin._id
    message.flaggedAt = new Date();

    await message.save();

    res.status(200).json({
      success: true,
      message: 'Message flagged successfully',
    });
  } catch (error) {
    console.error('Error flagging message:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Remove flag from a message
// @route   PUT /api/admin/messages/:id/unflag
// @access  Private/Admin
exports.unflagMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        error: {
          errorMessage: ['Message not found'],
        },
      });
    }

    message.isFlagged = false;
    message.flagReason = '';
    message.flaggedBy = null;
    message.flaggedAt = null;

    await message.save();

    res.status(200).json({
      success: true,
      message: 'Message unflagged successfully',
    });
  } catch (error) {
    console.error('Error unflagging message:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Get message statistics
// @route   GET /api/admin/messages/statistics
// @access  Private/Admin
exports.getMessageStatistics = async (req, res) => {
  try {
    // Count total messages
    const totalMessages = await Message.countDocuments();
    
    // Count messages by type
    const textMessages = await Message.countDocuments({ messageType: 'text' });
    const imageMessages = await Message.countDocuments({ messageType: 'image' });
    const fileMessages = await Message.countDocuments({ messageType: 'file' });
    
    // Count group vs. private messages
    const groupMessages = await Message.countDocuments({ isGroup: true });
    const privateMessages = await Message.countDocuments({ isGroup: false });
    
    // Get flagged messages count
    const flaggedMessages = await Message.countDocuments({ isFlagged: true });
    
    // Get messages per day (last 7 days)
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    
    const messagesByDay = await Message.aggregate([
      {
        $match: {
          createdAt: { $gte: lastWeek }
        }
      },
      {
        $group: {
          _id: { 
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { 
          "_id.year": 1,
          "_id.month": 1,
          "_id.day": 1
        }
      }
    ]);
    
    // Format data for last 7 days
    const labels = [];
    const data = [];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      
      const day = date.getDate();
      const month = date.getMonth() + 1;
      labels.push(`${month}/${day}`);
      
      // Find matching day data or use 0
      const matchingDay = messagesByDay.find(item => 
        item._id.day === day && 
        item._id.month === month && 
        item._id.year === date.getFullYear()
      );
      
      data.push(matchingDay ? matchingDay.count : 0);
    }

    res.status(200).json({
      success: true,
      statistics: {
        totalMessages,
        messageTypes: {
          text: textMessages,
          image: imageMessages,
          file: fileMessages
        },
        messageCategories: {
          group: groupMessages,
          private: privateMessages
        },
        flaggedMessages,
        messageActivity: {
          labels,
          data
        }
      }
    });
  } catch (error) {
    console.error('Error getting message statistics:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};