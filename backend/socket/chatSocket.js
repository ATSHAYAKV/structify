const onlineUsers = new Map();

const chatSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    socket.on('user:online', (userId) => {
      if (userId) {
        onlineUsers.set(userId, socket.id);
        socket.userId = userId;
        socket.join(`user:${userId}`);
        io.emit('user:status', { userId, isOnline: true });
      }
    });

    socket.on('workspace:join', (workspaceId) => {
      if (workspaceId) {
        socket.join(`workspace:${workspaceId}`);
      }
    });

    socket.on('workspace:leave', (workspaceId) => {
      if (workspaceId) {
        socket.leave(`workspace:${workspaceId}`);
      }
    });

    socket.on('chat:message', (message) => {
      io.to(`workspace:${message.workspace}`).emit('chat:message', message);
    });

    socket.on('chat:typing', ({ workspaceId, userId, userName }) => {
      socket.to(`workspace:${workspaceId}`).emit('chat:typing', { userId, userName });
    });

    socket.on('chat:stopTyping', ({ workspaceId, userId }) => {
      socket.to(`workspace:${workspaceId}`).emit('chat:stopTyping', { userId });
    });

    socket.on('notification:send', (notification) => {
      const recipientSocketId = onlineUsers.get(notification.recipient);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('notification:new', notification);
      }
    });

    socket.on('task:created', (task) => {
      io.to(`workspace:${task.workspace}`).emit('task:created', task);
    });

    socket.on('task:updated', (task) => {
      io.to(`workspace:${task.workspace}`).emit('task:updated', task);
    });

    socket.on('task:deleted', ({ taskId, workspaceId }) => {
      io.to(`workspace:${workspaceId}`).emit('task:deleted', taskId);
    });

    // ========== VIDEO CALL ==========
    socket.on('video:join', ({ workspaceId, userId, userName }) => {
      socket.join(`video:${workspaceId}`);
      socket.videoRoom = workspaceId;
      socket.videoUserId = userId;
      socket.to(`video:${workspaceId}`).emit('video:user-joined', { userId, userName, socketId: socket.id });
    });

    socket.on('video:leave', ({ workspaceId }) => {
      socket.leave(`video:${workspaceId}`);
      socket.to(`video:${workspaceId}`).emit('video:user-left', { userId: socket.videoUserId });
    });

    socket.on('video:offer', ({ to, offer }) => {
      io.to(to).emit('video:offer', { offer, from: socket.id });
    });

    socket.on('video:answer', ({ to, answer }) => {
      io.to(to).emit('video:answer', { answer, from: socket.id });
    });

    socket.on('video:ice-candidate', ({ to, candidate }) => {
      io.to(to).emit('video:ice-candidate', { candidate, from: socket.id });
    });

    socket.on('video:toggle-audio', ({ workspaceId, userId, muted }) => {
      socket.to(`video:${workspaceId}`).emit('video:audio-changed', { userId, muted });
    });

    socket.on('video:toggle-video', ({ workspaceId, userId, videoOff }) => {
      socket.to(`video:${workspaceId}`).emit('video:video-changed', { userId, videoOff });
    });

    socket.on('video:message', ({ workspaceId, message }) => {
      io.to(`video:${workspaceId}`).emit('video:message', message);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.id}`);
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('user:status', { userId: socket.userId, isOnline: false });
      }
      if (socket.videoRoom) {
        socket.to(`video:${socket.videoRoom}`).emit('video:user-left', { userId: socket.videoUserId });
      }
    });
  });
};

module.exports = chatSocket;