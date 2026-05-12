/**
 * Socket.IO Handler - Chat + Live Notifications + Online Status
 */

const onlineUsers = new Map(); // userId -> socketId

const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // ==========================================
    // USER ONLINE/OFFLINE
    // ==========================================
    socket.on('user:online', (userId) => {
      if (userId) {
        onlineUsers.set(userId, socket.id);
        socket.userId = userId;

        // Join personal notification room
        socket.join(`user:${userId}`);
        
        // Broadcast to all that user is online
        io.emit('user:status', { userId, isOnline: true });
        console.log(`✅ User ${userId} is online (${onlineUsers.size} online)`);
      }
    });

    // ==========================================
    // WORKSPACE ROOMS
    // ==========================================
    socket.on('workspace:join', (workspaceId) => {
      if (workspaceId) {
        socket.join(`workspace:${workspaceId}`);
        console.log(`📁 Socket ${socket.id} joined workspace:${workspaceId}`);
      }
    });

    socket.on('workspace:leave', (workspaceId) => {
      if (workspaceId) {
        socket.leave(`workspace:${workspaceId}`);
        console.log(`📁 Socket ${socket.id} left workspace:${workspaceId}`);
      }
    });

    // ==========================================
    // CHAT
    // ==========================================
    socket.on('chat:message', (message) => {
      // Broadcast to workspace room
      io.to(`workspace:${message.workspace}`).emit('chat:message', message);
    });

    socket.on('chat:typing', ({ workspaceId, userId, userName }) => {
      socket.to(`workspace:${workspaceId}`).emit('chat:typing', { userId, userName });
    });

    socket.on('chat:stopTyping', ({ workspaceId, userId }) => {
      socket.to(`workspace:${workspaceId}`).emit('chat:stopTyping', { userId });
    });

    // ==========================================
    // NOTIFICATIONS - REAL-TIME
    // ==========================================
    
    /**
     * Send notification to a specific user
     * Called from controllers when task assigned, due date, etc.
     */
    socket.on('notification:send', (notification) => {
      const recipientSocketId = onlineUsers.get(notification.recipient);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('notification:new', notification);
      }
    });

    /**
     * Send bulk notification to workspace members
     */
    socket.on('notification:workspace', ({ workspaceId, notification }) => {
      io.to(`workspace:${workspaceId}`).emit('notification:new', notification);
    });

    // ==========================================
    // TASK UPDATES - REAL-TIME
    // ==========================================
    socket.on('task:created', (task) => {
      io.to(`workspace:${task.workspace}`).emit('task:created', task);
    });

    socket.on('task:updated', (task) => {
      io.to(`workspace:${task.workspace}`).emit('task:updated', task);
    });

    socket.on('task:deleted', ({ taskId, workspaceId }) => {
      io.to(`workspace:${workspaceId}`).emit('task:deleted', taskId);
    });

    socket.on('task:reordered', (workspaceId) => {
      io.to(`workspace:${workspaceId}`).emit('task:reordered');
    });

    // ==========================================
    // DISCONNECT
    // ==========================================
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.id}`);
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('user:status', { userId: socket.userId, isOnline: false });
        console.log(`❌ User ${socket.userId} went offline (${onlineUsers.size} online)`);
      }
    });
  });

  // Expose method to send notification from anywhere
  return {
    sendToUser: (userId, notification) => {
      const socketId = onlineUsers.get(userId);
      if (socketId) {
        io.to(socketId).emit('notification:new', notification);
      }
    },
    sendToWorkspace: (workspaceId, event, data) => {
      io.to(`workspace:${workspaceId}`).emit(event, data);
    },
    getOnlineUsers: () => onlineUsers,
  };
};

module.exports = socketHandler;