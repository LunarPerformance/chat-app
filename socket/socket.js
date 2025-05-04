const io = require('socket.io')(8000,{
  cors : {
       origin : '*',
       methods : ['GET','POST']
  }
})

let users = [];
const addUser = (userId,socketId,userInfo) => {
  const checkUser = users.some(u=> u.userId === userId );

  if(!checkUser){
       users.push({userId,socketId,userInfo});
  }
}
const userRemove = (socketId) => {
  users = users.filter(u=>u.socketId !== socketId );
}

const findFriend = (id) => {
  return users.find(u=>u.userId === id);
}

const userLogout = (userId) => {
  users = users.filter(u=>u.userId !== userId)
}


io.on('connection',(socket)=>{
  console.log('Socket is connecting...')
  socket.on('addUser',(userId,userInfo)=>{
       addUser(userId,socket.id,userInfo);
       io.emit('getUser',users);


  const us = users.filter(u=>u.userId !== userId);
  const con = 'new_user_add';
  for(var i = 0; i <us.length; i++ ){
       socket.to(us[i].socketId).emit('new_user_add',con);
  }


  });
  socket.on('sendMessage',(data)=>{
       const user = findFriend(data.reverseId);
       
       if(user !== undefined){
            socket.to(user.socketId).emit('getMessage', data)
       }          
  })

  socket.on('seenMessage',msg =>{
       const user = findFriend(msg.senderId);          
       if(user !== undefined){
           socket.to(user.socketId).emit('msgSeenResponse', msg)
       }          
       console.log('send success')
       
  })

  socket.on('deliveredMessage',msg =>{
       const user = findFriend(msg.senderId);          
       if(user !== undefined){
            socket.to(user.socketId).emit('msgDeliveredResponse', msg)
       }   
       console.log("deliver success")       
  })
  socket.on('seen',data =>{
       const user = findFriend(data.senderId);          
       if(user !== undefined){
            socket.to(user.socketId).emit('seenSuccess', data)
       } 
       console.log("update seen" + data)
  })

// Add these handlers to your existing socket.js file

// Send message to group
// Fixed: changed member Id to userId
socket.on('sendGroupMessage', (data) => {
  // Find all group members who are online
  if (data.members && data.members.length > 0) {
    // For each member in the group
    data.members.forEach(userId => {
      if (userId !== data.senderId) {
        // Fixed: use userId instead of memberId
        const user = findFriend(userId);
        if (user !== undefined) {
          socket.to(user.socketId).emit('getGroupMessage', data);
          console.log(data)
        }
        console.log("success")

      }
      console.log("success")
    });
  } else {
    // Fallback if no members provided - broadcast to all except sender
    users.forEach(user => {
      if (user.userId !== data.senderId) {
        socket.to(user.socketId).emit('getGroupMessage', data);
      }
    });
  }
});
// Mark messages as seen in a group
socket.on('seenGroupMessage', (data) => {
  // Notify all group members that this user has seen the message
  if (data.groupMembers && data.groupMembers.length > 0) {
    data.groupMembers.forEach(memberId => {
      if (memberId !== data.viewerId) {
        const user = findFriend(memberId);
        if (user !== undefined) {
          socket.to(user.socketId).emit('groupMessageSeen', {
            viewerId: data.viewerId,
            messageIds: data.messageIds,
            groupId: data.groupId
          });
        }
      }
    });
  }
});
  socket.on('typingMessage',(data)=>{
       const user = findFriend(data.reverseId);
       if(user !== undefined){
            socket.to(user.socketId).emit('typingMessageGet',{
                 senderId : data.senderId,                   
                 reverseId :  data.reverseId,
                 msg : data.msg                    
                  
            })
       }
  })
  socket.on('logout',(userId) => {
        userLogout(userId);

        console.log('logout success')
  })


  socket.on('disconnect',() =>{
       console.log('user is disconnect... ');
       userRemove(socket.id);
       io.emit('getUser',users);
  })
})