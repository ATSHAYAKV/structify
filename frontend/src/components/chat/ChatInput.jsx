import React, { useState } from 'react';
import { HiOutlinePaperAirplane, HiOutlinePaperClip } from 'react-icons/hi2';
import { motion } from 'framer-motion';
import FileUpload from '../common/FileUpload';
import Modal from '../common/Modal';

/**
 * Chat message input with send button
 */
const ChatInput = ({ onSend, onTyping, disabled }) => {
  const [message, setMessage] = useState('');
  const [showFileUpload, setShowFileUpload] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || disabled) return;
    onSend(message.trim());
    setMessage('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
    if (onTyping) onTyping();
  };

  const handleFileUploaded = (files) => {
    const fileLinks = files.map(f => 
  `📎 **${f.originalName}**\nhttp://localhost:5000/uploads/${f.filename}`
).join('\n\n');
    onSend(fileLinks);
    setShowFileUpload(false);
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-100 bg-white/50 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          {/* File Upload Button */}
          <button
            type="button"
            onClick={() => setShowFileUpload(true)}
            className="p-3 rounded-xl hover:bg-gray-100 transition-colors"
            title="Attach file"
          >
            <HiOutlinePaperClip className="w-5 h-5 text-gray-500" />
          </button>

          <input
            type="text"
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            disabled={disabled}
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-white/80 focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none text-sm placeholder-gray-400 disabled:opacity-50"
          />
          <motion.button
            type="submit"
            disabled={!message.trim() || disabled}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            <HiOutlinePaperAirplane className="w-5 h-5" />
          </motion.button>
        </div>
      </form>

      {/* File Upload Modal */}
      <Modal
        isOpen={showFileUpload}
        onClose={() => setShowFileUpload(false)}
        title="📎 Attach File"
        size="sm"
      >
        <FileUpload
          onUpload={handleFileUploaded}
        />
      </Modal>
    </>
  );
};

export default ChatInput;