/**
 * Socket.IO chat handler
 * Handles real-time messaging and online status
 */
const chatSocket = (io) => {
  // Track online users
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // User joins their personal room and any workspace rooms
    socket.on('user:online', (userId) => {
      if (userId) {
        onlineUsers.set(userId, socket.id);
        socket.userId = userId;

        // Join personal notification room
        socket.join(`user:${userId}`);

        // Broadcast online status
        io.emit('user:status', { userId, isOnline: true });
        console.log(`User ${userId} is online`);
      }
    });

    // Join a workspace chat room
    socket.on('workspace:join', (workspaceId) => {
      if (workspaceId) {
        socket.join(`workspace:${workspaceId}`);
        console.log(`Socket ${socket.id} joined workspace:${workspaceId}`);
      }
    });

    // Leave a workspace chat room
    socket.on('workspace:leave', (workspaceId) => {
      if (workspaceId) {
        socket.leave(`workspace:${workspaceId}`);
        console.log(`Socket ${socket.id} left workspace:${workspaceId}`);
      }
    });

    // Typing indicator
    socket.on('chat:typing', ({ workspaceId, userId, userName }) => {
      socket.to(`workspace:${workspaceId}`).emit('chat:typing', { userId, userName });
    });

    socket.on('chat:stopTyping', ({ workspaceId, userId }) => {
      socket.to(`workspace:${workspaceId}`).emit('chat:stopTyping', { userId });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);

      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit('user:status', { userId: socket.userId, isOnline: false });
      }
    });
  });
};

module.exports = chatSocket;