import React, { useContext, useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineArrowLeft } from 'react-icons/hi2';
import { AuthContext } from '../context/AuthContext';
import { WorkspaceContext } from '../context/WorkspaceContext';
import ChatWindow from '../components/chat/ChatWindow';
import ChatInput from '../components/chat/ChatInput';
import Spinner from '../components/common/Spinner';
import API from '../api/axios';
import { useSocket } from '../hooks/useSocket';

/**
 * Real-time chat page
 */
const Chat = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { currentWorkspace, fetchWorkspace } = useContext(WorkspaceContext);
  const { socket } = useSocket(user?._id);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    loadChatData();

    // Join workspace room
    if (socket) {
      socket.emit('workspace:join', id);

      // Listen for new messages
      socket.on('chat:message', (message) => {
        setMessages(prev => [...prev, message]);
      });

      // Listen for typing
      socket.on('chat:typing', ({ userId, userName }) => {
        if (userId !== user?._id) {
          setTypingUsers(prev => {
            if (!prev.includes(userName)) return [...prev, userName];
            return prev;
          });
        }
      });

      socket.on('chat:stopTyping', ({ userId }) => {
        setTypingUsers(prev => prev.filter(name => name !== userId));
      });

      return () => {
        socket.emit('workspace:leave', id);
        socket.off('chat:message');
        socket.off('chat:typing');
        socket.off('chat:stopTyping');
      };
    }
  }, [id, socket, user?._id]);

  const loadChatData = async () => {
    setLoading(true);
    try {
      await fetchWorkspace(id);
      const { data } = await API.get(`/chat/${id}`);
      setMessages(data.data);
    } catch (error) {
      console.error('Failed to load chat:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Send a message
   */
  const handleSendMessage = async (content) => {
    try {
      const { data } = await API.post(`/chat/${id}`, { content });
      setMessages(prev => [...prev, data.data]);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  /**
   * Handle typing indicator
   */
  const handleTyping = () => {
    if (!socket) return;
    socket.emit('chat:typing', { workspaceId: id, userId: user._id, userName: user.name });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('chat:stopTyping', { workspaceId: id, userId: user._id });
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={() => navigate(`/workspace/${id}`)}
          className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
        >
          <HiOutlineArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-800">{currentWorkspace?.name} Chat</h1>
          <p className="text-sm text-gray-500">Real-time team communication</p>
        </div>
      </div>

      {/* Chat container */}
      <div className="flex-1 bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
        <ChatWindow
          messages={messages}
          currentUserId={user?._id}
          typingUsers={typingUsers}
        />
        <ChatInput
          onSend={handleSendMessage}
          onTyping={handleTyping}
        />
      </div>
    </motion.div>
  );
};

export default Chat;