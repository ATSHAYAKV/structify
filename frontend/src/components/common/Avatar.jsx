import React from 'react';
import { getInitials, getAvatarGradient } from '../../utils/helpers';

/**
 * Avatar component with fallback to initials
 */
const Avatar = ({ src, name, size = 'md', className = '', isOnline = null }) => {
  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  const onlineDotSize = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-3.5 h-3.5',
  };

  return (
    <div className="relative inline-flex">
      {src ? (
        <img
          src={src}
          alt={name || 'User'}
          className={`${sizeClasses[size]} rounded-full object-cover ring-2 ring-white ${className}`}
        />
      ) : (
        <div
          className={`
            ${sizeClasses[size]} rounded-full flex items-center justify-center
            bg-gradient-to-br ${getAvatarGradient(name || 'User')}
            text-white font-semibold ring-2 ring-white ${className}
          `}
        >
          {getInitials(name || 'User')}
        </div>
      )}

      {/* Online indicator */}
      {isOnline !== null && (
        <span
          className={`
            absolute bottom-0 right-0 block rounded-full ring-2 ring-white
            ${onlineDotSize[size]}
            ${isOnline ? 'bg-green-400' : 'bg-gray-300'}
          `}
        />
      )}
    </div>
  );
};

export default Avatar;