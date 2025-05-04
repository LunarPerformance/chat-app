const User = require('../models/userModel');
const Group = require('../models/groupModel'); 
const Message = require('../models/messageModel');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard/statistics
// @access  Private/Admin
exports.getDashboardStatistics = async (req, res) => {
  try {
    // Count total registered users
    const totalUsers = await User.countDocuments();
    
    // Count total groups
    const totalGroups = await Group.countDocuments();
    
    // Count total messages
    const totalMessages = await Message.countDocuments();
    
    // Count users active in the last 24 hours (based on last login)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const activeUsers = await User.countDocuments({ 
      lastActive: { $gte: twentyFourHoursAgo } 
    });
    
    // Get most active groups (based on message count)
    const topGroups = await Message.aggregate([
      { $match: { isGroup: true } },
      { $group: { _id: "$groupId", messageCount: { $sum: 1 } } },
      { $sort: { messageCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'groups',
          localField: '_id',
          foreignField: '_id',
          as: 'groupInfo'
        }
      },
      { $unwind: '$groupInfo' },
      {
        $project: {
          _id: 1,
          messageCount: 1,
          groupName: '$groupInfo.groupName'
        }
      }
    ]);

    // Get most active users (based on message count)
    const topUsers = await Message.aggregate([
      { $group: { _id: "$senderId", messageCount: { $sum: 1 } } },
      { $sort: { messageCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      { $unwind: '$userInfo' },
      {
        $project: {
          _id: 1,
          messageCount: 1,
          userName: '$userInfo.userName',
          image: '$userInfo.image'
        }
      }
    ]);

    // Return all statistics
    res.status(200).json({
      success: true,
      totalUsers,
      totalGroups,
      totalMessages,
      activeUsers,
      topGroups,
      topUsers
    });
  } catch (error) {
    console.error('Error fetching admin statistics:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal Server Error']
      }
    });
  }
};

// @desc    Get user registration statistics
// @route   GET /api/admin/dashboard/user-statistics
// @access  Private/Admin
exports.getUserStatistics = async (req, res) => {
  try {
    // Get user registration stats by month for the current year
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    
    const usersByMonth = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfYear }
        }
      },
      {
        $group: {
          _id: { month: { $month: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.month": 1 }
      }
    ]);
    
    // Format data for frontend charts
    const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const userRegistrations = Array(12).fill(0);
    
    usersByMonth.forEach(item => {
      userRegistrations[item._id.month - 1] = item.count;
    });
    
    // Get recent user registrations
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('userName email image createdAt');
      
    res.status(200).json({
      success: true,
      userRegistrationData: {
        labels: monthLabels,
        data: userRegistrations
      },
      recentUsers
    });
  } catch (error) {
    console.error('Error fetching user statistics:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal Server Error']
      }
    });
  }
};

// @desc    Get message activity statistics
// @route   GET /api/admin/dashboard/message-statistics
// @access  Private/Admin
exports.getMessageStatistics = async (req, res) => {
  try {
    // Get message stats by day for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const messagesByDay = await Message.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo }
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
    
    // Format data for frontend charts
    const labels = [];
    const data = [];
    
    // Create array of last 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      
      const day = date.getDate();
      const month = date.getMonth() + 1;
      labels.push(`${month}/${day}`);
      
      // Find matching data or use 0
      const matchingDay = messagesByDay.find(item => 
        item._id.day === day && 
        item._id.month === month && 
        item._id.year === date.getFullYear()
      );
      
      data.push(matchingDay ? matchingDay.count : 0);
    }
    
    res.status(200).json({
      success: true,
      messageActivityData: {
        labels,
        data
      }
    });
  } catch (error) {
    console.error('Error fetching message statistics:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal Server Error']
      }
    });
  }
};