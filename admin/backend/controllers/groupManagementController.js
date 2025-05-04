// Use our local model definitions instead of importing from main backend
const Group = require('../models/groupModel');
const User = require('../models/userModel');
const Message = require('../models/messageModel');

// @desc    Get all groups
// @route   GET /api/admin/groups
// @access  Private/Admin
exports.getAllGroups = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';

    let query = {};
    if (search) {
      query = {
        groupName: { $regex: search, $options: 'i' },
      };
    }

    const groups = await Group.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Group.countDocuments(query);

    // Get member count for each group
    const groupsWithMemberCount = groups.map(group => {
      return {
        _id: group._id,
        groupName: group.groupName,
        groupTagline: group.groupTagline,
        adminId: group.adminId,
        groupImage: group.groupImage,
        createdAt: group.createdAt,
        memberCount: group.members.length
      };
    });

    res.status(200).json({
      success: true,
      groups: groupsWithMemberCount,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error getting groups:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Get group by ID
// @route   GET /api/admin/groups/:id
// @access  Private/Admin
exports.getGroupById = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        error: {
          errorMessage: ['Group not found'],
        },
      });
    }

    // Extract member IDs from the members array (which contains objects with userId property)
    const memberIds = group.members.map(member => member.userId);

    // Get group member details
    const memberDetails = await User.find(
      { _id: { $in: memberIds } },
      'username email image'
    );

    // Get admin details
    const admin = await User.findById(group.createdBy, 'username email image');

    // Get message count for this group
    const messageCount = await Message.countDocuments({ groupId: group._id });

    // Map member details to include role information from the group members
    const membersWithRoles = memberDetails.map(member => {
      const memberInfo = group.members.find(m => m.userId.toString() === member._id.toString());
      return {
        _id: member._id,
        userName: member.username,
        email: member.email,
        image: member.image,
        role: memberInfo ? memberInfo.role : 'member',
        addedAt: memberInfo ? memberInfo.addedAt : null
      };
    });

    res.status(200).json({
      success: true,
      group: {
        _id: group._id,
        groupName: group.groupName,
        adminId: group.createdBy,
        adminDetails: admin ? {
          _id: admin._id,
          userName: admin.username,
          email: admin.email,
          image: admin.image
        } : null,
        groupImage: group.image,
        createdAt: group.createdAt,
        members: membersWithRoles,
        memberCount: membersWithRoles.length,
        messageCount
      },
    });
  } catch (error) {
    console.error('Error getting group by ID:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Create new group
// @route   POST /api/admin/groups
// @access  Private/Admin
exports.createGroup = async (req, res) => {
  try {
    const { groupName, groupTagline, adminId, members } = req.body;

    if (!groupName) {
      return res.status(400).json({
        error: {
          errorMessage: ['Please provide a group name'],
        },
      });
    }

    // Check if admin ID exists
    if (adminId) {
      const adminExists = await User.findById(adminId);
      if (!adminExists) {
        return res.status(400).json({
          error: {
            errorMessage: ['Admin user not found'],
          },
        });
      }
    }

    // Use the current admin as the group admin if not specified
    const groupAdminId = adminId || req.admin._id;

    // Validate members if provided
    let memberIds = [];
    if (members && members.length > 0) {
      // Verify all members exist
      const foundMembers = await User.find({ _id: { $in: members } });
      if (foundMembers.length !== members.length) {
        return res.status(400).json({
          error: {
            errorMessage: ['One or more member IDs are invalid'],
          },
        });
      }
      memberIds = members;
    }

    // Add admin to members if not already included
    if (!memberIds.includes(groupAdminId.toString())) {
      memberIds.push(groupAdminId);
    }

    // Create group
    const group = await Group.create({
      groupName,
      groupTagline: groupTagline || '',
      adminId: groupAdminId,
      members: memberIds,
    });

    res.status(201).json({
      success: true,
      group,
    });
  } catch (error) {
    console.error('Error creating group:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Update group
// @route   PUT /api/admin/groups/:id
// @access  Private/Admin
exports.updateGroup = async (req, res) => {
  try {
    const { groupName, groupTagline, adminId } = req.body;
    const groupId = req.params.id;

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        error: {
          errorMessage: ['Group not found'],
        },
      });
    }

    // Check if admin ID exists
    if (adminId) {
      const adminExists = await User.findById(adminId);
      if (!adminExists) {
        return res.status(400).json({
          error: {
            errorMessage: ['Admin user not found'],
          },
        });
      }
      
      // Add new admin to members if they're not already included
      if (!group.members.includes(adminId)) {
        group.members.push(adminId);
      }
    }

    // Update fields
    group.groupName = groupName || group.groupName;
    group.groupTagline = groupTagline !== undefined ? groupTagline : group.groupTagline;
    group.adminId = adminId || group.adminId;

    const updatedGroup = await group.save();

    res.status(200).json({
      success: true,
      group: updatedGroup,
    });
  } catch (error) {
    console.error('Error updating group:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Delete group
// @route   DELETE /api/admin/groups/:id
// @access  Private/Admin
exports.deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        error: {
          errorMessage: ['Group not found'],
        },
      });
    }

    // Delete all messages associated with this group
    await Message.deleteMany({ groupId: group._id });

    // Delete the group
    await group.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Group deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting group:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Add member to group
// @route   POST /api/admin/groups/:id/members
// @access  Private/Admin
exports.addGroupMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const groupId = req.params.id;

    if (!userId) {
      return res.status(400).json({
        error: {
          errorMessage: ['Please provide a user ID'],
        },
      });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        error: {
          errorMessage: ['Group not found'],
        },
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        error: {
          errorMessage: ['User not found'],
        },
      });
    }

    // Check if user is already a member - check the userId property in each member object
    if (group.members.some(member => member.userId.toString() === userId)) {
      return res.status(400).json({
        error: {
          errorMessage: ['User is already a member of this group'],
        },
      });
    }

    // Add user to group with the proper structure
    group.members.push({
      userId: userId,
      role: 'member',
      addedAt: new Date()
    });
    
    await group.save();

    const updatedGroup = await Group.findById(groupId);
    
    // Extract member IDs from the members array
    const memberIds = updatedGroup.members.map(member => member.userId);

    // Get group member details
    const memberDetails = await User.find(
      { _id: { $in: memberIds } },
      'username email image'
    );

    // Get admin details
    const admin = await User.findById(updatedGroup.createdBy, 'username email image');

    // Get message count for this group
    const messageCount = await Message.countDocuments({ groupId: updatedGroup._id });

    // Map member details to include role information
    const membersWithRoles = memberDetails.map(member => {
      const memberInfo = updatedGroup.members.find(m => m.userId.toString() === member._id.toString());
      return {
        _id: member._id,
        userName: member.username,
        email: member.email,
        image: member.image,
        role: memberInfo ? memberInfo.role : 'member',
        addedAt: memberInfo ? memberInfo.addedAt : null
      };
    });

    // Prepare the response data
    const groupData = {
      _id: updatedGroup._id,
      groupName: updatedGroup.groupName,
      adminId: updatedGroup.createdBy,
      adminDetails: admin ? {
        _id: admin._id,
        userName: admin.username,
        email: admin.email,
        image: admin.image
      } : null,
      groupImage: updatedGroup.image,
      createdAt: updatedGroup.createdAt,
      members: membersWithRoles,
      memberCount: membersWithRoles.length,
      messageCount
    };

    res.status(200).json({
      success: true,
      message: 'Member added successfully',
      group: groupData
    });
  } catch (error) {
    console.error('Error adding group member:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};

// @desc    Remove member from group
// @route   DELETE /api/admin/groups/:id/members/:userId
// @access  Private/Admin
exports.removeGroupMember = async (req, res) => {
  try {
    const { userId } = req.params;
    const groupId = req.params.id;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        error: {
          errorMessage: ['Group not found'],
        },
      });
    }

    // Check if user is the admin (creator) of the group
    if (group.createdBy.toString() === userId) {
      return res.status(400).json({
        error: {
          errorMessage: ['Cannot remove the group admin. Change the admin first.'],
        },
      });
    }

    // Check if user is a member
    const memberExists = group.members.some(member => member.userId.toString() === userId);
    if (!memberExists) {
      return res.status(400).json({
        error: {
          errorMessage: ['User is not a member of this group'],
        },
      });
    }

    // Remove user from group
    group.members = group.members.filter(
      member => member.userId.toString() !== userId
    );
    
    await group.save();

    // Fetch the updated group with full member details
    const updatedGroup = await Group.findById(groupId);
    
    // Extract member IDs from the members array
    const memberIds = updatedGroup.members.map(member => member.userId);

    // Get group member details
    const memberDetails = await User.find(
      { _id: { $in: memberIds } },
      'username email image'
    );

    // Get admin details
    const admin = await User.findById(updatedGroup.createdBy, 'username email image');

    // Get message count for this group
    const messageCount = await Message.countDocuments({ groupId: updatedGroup._id });

    // Map member details to include role information
    const membersWithRoles = memberDetails.map(member => {
      const memberInfo = updatedGroup.members.find(m => m.userId.toString() === member._id.toString());
      return {
        _id: member._id,
        userName: member.username,
        email: member.email,
        image: member.image,
        role: memberInfo ? memberInfo.role : 'member',
        addedAt: memberInfo ? memberInfo.addedAt : null
      };
    });

    // Prepare the response data
    const groupData = {
      _id: updatedGroup._id,
      groupName: updatedGroup.groupName,
      adminId: updatedGroup.createdBy,
      adminDetails: admin ? {
        _id: admin._id,
        userName: admin.username,
        email: admin.email,
        image: admin.image
      } : null,
      groupImage: updatedGroup.image,
      createdAt: updatedGroup.createdAt,
      members: membersWithRoles,
      memberCount: membersWithRoles.length,
      messageCount
    };

    res.status(200).json({
      success: true,
      message: 'Member removed successfully',
      group: groupData
    });
  } catch (error) {
    console.error('Error removing group member:', error);
    res.status(500).json({
      error: {
        errorMessage: ['Internal server error'],
      },
    });
  }
};