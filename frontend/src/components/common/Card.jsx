import React from 'react';
import { motion } from 'framer-motion';

/**
 * Reusable Card component with glassmorphism effect
 */
const Card = ({
  children,
  className = '',
  hover = true,
  padding = true,
  onClick,
  ...props
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={hover && onClick ? { scale: 1.02 } : {}}
      onClick={onClick}
      className={`
        bg-white/80 backdrop-blur-md border border-gray-100 
        rounded-2xl shadow-sm
        ${hover && onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}
        ${padding ? 'p-6' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;