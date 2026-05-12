import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

/**
 * Custom hook for Socket.IO connection
 * Gracefully handles backend being unavailable
 */
export const useSocket = (userId) => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!userId) return;

    // Determine socket URL
    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;

    // Only connect if we have a valid URL
    try {
      socketRef.current = io(socketUrl, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
        timeout: 10000,
        // Don't throw errors if connection fails
        autoConnect: true,
      });

      const socket = socketRef.current;

      socket.on('connect', () => {
        console.log('Socket connected');
        setIsConnected(true);
        socket.emit('user:online', userId);
      });

      socket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
        setIsConnected(false);
      });

      socket.on('connect_error', (error) => {
        // Silently handle connection errors (backend may not be running)
        console.log('Socket connection pending...');
        setIsConnected(false);
      });

      socket.on('user:status', ({ userId, isOnline }) => {
        setOnlineUsers(prev => {
          if (isOnline) {
            return prev.includes(userId) ? prev : [...prev, userId];
          }
          return prev.filter(id => id !== userId);
        });
      });

      // Cleanup on unmount
      return () => {
        if (socket) {
          socket.disconnect();
          socketRef.current = null;
        }
      };
    } catch (error) {
      console.log('Socket.IO not available - real-time features disabled');
      setIsConnected(false);
    }
  }, [userId]);

  return {
    socket: socketRef.current,
    isConnected,
    onlineUsers
  };
};