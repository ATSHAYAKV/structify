import React from 'react';
import { motion } from 'framer-motion';
import { HiOutlineCalendarDays, HiOutlineUser } from 'react-icons/hi2';
import Badge from '../common/Badge';
import Avatar from '../common/Avatar';
import { formatDueDate, isOverdue, getPriorityColor } from '../../utils/helpers';

/**
 * Individual task card for Kanban board
 */
const TaskCard = ({ task, onClick, isDragging }) => {
  const overdue = isOverdue(task.dueDate);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: 1.02, boxShadow: '0 8px 25px rgba(0,0,0,0.08)' }}
      onClick={onClick}
      className={`
        bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer
        transition-shadow hover:shadow-md
        ${isDragging ? 'shadow-2xl rotate-3' : ''}
      `}
    >
      {/* Priority indicator */}
      <div className="flex items-center justify-between mb-2">
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </span>
        {task.labels?.length > 0 && (
          <div className="flex gap-1">
            {task.labels.slice(0, 2).map((label, i) => (
              <Badge key={i} size="xs" color="primary">{label}</Badge>
            ))}
          </div>
        )}
      </div>

      {/* Title */}
      <h4 className="text-sm font-semibold text-gray-800 mb-2 line-clamp-2">
        {task.title}
      </h4>

      {/* Description preview */}
      {task.description && (
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{task.description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
        <div className="flex items-center gap-2">
          {task.dueDate && (
            <span className={`flex items-center gap-1 text-xs ${overdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
              <HiOutlineCalendarDays className="w-3 h-3" />
              {formatDueDate(task.dueDate)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {task.assignee ? (
            <Avatar name={task.assignee.name} size="xs" />
          ) : (
            <HiOutlineUser className="w-4 h-4 text-gray-300" />
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default TaskCard;