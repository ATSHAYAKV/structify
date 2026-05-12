import React from 'react';
import Avatar from '../common/Avatar';
import { formatRelativeTime } from '../../utils/helpers';

/**
 * Individual message bubble
 */
const MessageBubble = ({ message, isOwn }) => {
  const sender = message.sender || {};

  return (
    <div className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}>
      {!isOwn && (
        <Avatar name={sender.name || 'User'} size="sm" />
      )}

      <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'}`}>
        {!isOwn && (
          <p className="text-xs text-gray-500 mb-1 ml-1">
            {sender.name || 'Unknown'}
            <span className="text-gray-300 mx-1">·</span>
            <span className="text-gray-400">{formatRelativeTime(message.createdAt)}</span>
          </p>
        )}

        <div
          className={`
            px-4 py-2.5 rounded-2xl text-sm
            ${isOwn
              ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-br-md'
              : 'bg-white border border-gray-100 text-gray-700 rounded-bl-md shadow-sm'
            }
          `}
        >
          {message.content}
        </div>

        {isOwn && (
          <p className="text-xs text-gray-400 mt-1 mr-1">
            {formatRelativeTime(message.createdAt)}
          </p>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;