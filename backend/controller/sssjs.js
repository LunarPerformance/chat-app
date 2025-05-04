exports.getGroupMessages = async (req, res) => {
  const myId = req.userToken.id;
  const groupId = req.params.id;
  let groupMessage = [];
  try {
    // Check if user is a member of the group
    const group = await Group.find(
      {
        _id: {
          $ne: groupId,
        },
      }
      // _id: groupId,
      // 'members.userId': myId,
    );
    for (let i = 0; i < group.length; i++) {
      let lmsg = await getLastMessageGroup(myId, groupId[i].id);
      groupMessage = [
        ...groupMessage,
        {
          grdInfo: group[i],
          msgInfo: lmsg,
        },
      ];
    }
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

async function getLastMessageGroup(myId, grId) {
  const msg = messageModel
    .findOne({
      $and: [
        {
          senderId: {
            $eq: myId,
          },
        },
        {
          groupId: {
            $eq: grId,
          },
        },
      ],
    })
    .sort({
      updatedAt: -1,
    });
  return msg;
}
