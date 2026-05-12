import React, { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import { motion } from 'framer-motion';

/**
 * Chat window displaying messages
 */
const ChatWindow = ({ messages = [], currentUserId, typingUsers = [] }) => {
  const bottomRef = useRef(null);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {messages.length === 0 && (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center mx-auto mb-3">
              <span className="text-3xl">💬</span>
            </div>
            <p className="text-sm text-gray-500">No messages yet. Start the conversation!</p>
          </div>
        </div>
      )}

      {messages.map((msg) => (
        <MessageBubble
          key={msg._id}
          message={msg}
          isOwn={msg.sender?._id === currentUserId || msg.sender === currentUserId}
        />
      ))}

      {/* Typing indicators */}
      {typingUsers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-xs text-gray-400 pl-2"
        >
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          {typingUsers.join(', ')} typing...
        </motion.div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};

export default ChatWindow;