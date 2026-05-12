import React from 'react';

/**
 * Reusable Input component with label and error handling
 */
const Input = ({
  label,
  error,
  icon: Icon,
  className = '',
  ...props
}) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          className={`
            w-full px-4 py-3 rounded-xl border border-gray-200 
            bg-white/80 backdrop-blur-sm
            focus:ring-2 focus:ring-primary-400 focus:border-transparent
            outline-none transition-all duration-200 text-sm
            placeholder-gray-400
            ${Icon ? 'pl-10' : ''}
            ${error ? 'border-red-300 focus:ring-red-400' : ''}
            ${className}
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
};

export default Input;