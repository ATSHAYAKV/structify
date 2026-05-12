import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

export const useSocket = (userId) => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [liveNotifications, setLiveNotifications] = useState([]);

  useEffect(() => {
    if (!userId) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

    socketRef.current = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('🟢 Socket connected');
      setIsConnected(true);
      socket.emit('user:online', userId);
    });

    socket.on('disconnect', (reason) => {
      console.log('🔴 Socket disconnected:', reason);
      setIsConnected(false);
    });

    socket.on('connect_error', () => {
      setIsConnected(false);
    });

    // Online/offline status
    socket.on('user:status', ({ userId: uid, isOnline }) => {
      setOnlineUsers(prev => {
        if (isOnline) return prev.includes(uid) ? prev : [...prev, uid];
        return prev.filter(id => id !== uid);
      });
    });

    // LIVE NOTIFICATION LISTENER
    socket.on('notification:new', (notification) => {
      console.log('🔔 New live notification:', notification);
      setLiveNotifications(prev => [notification, ...prev].slice(0, 50));
      
      // Show browser notification if supported
      if (Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.svg',
        });
      }
    });

    // Request notification permission
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId]);

  const joinWorkspace = useCallback((workspaceId) => {
    if (socketRef.current) {
      socketRef.current.emit('workspace:join', workspaceId);
    }
  }, []);

  const leaveWorkspace = useCallback((workspaceId) => {
    if (socketRef.current) {
      socketRef.current.emit('workspace:leave', workspaceId);
    }
  }, []);

  const emitTaskUpdate = useCallback((event, data) => {
    if (socketRef.current) {
      socketRef.current.emit(event, data);
    }
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    onlineUsers,
    liveNotifications,
    joinWorkspace,
    leaveWorkspace,
    emitTaskUpdate,
  };
};