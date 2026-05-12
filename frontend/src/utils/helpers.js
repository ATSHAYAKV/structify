import { formatDistanceToNow, format, isPast, isToday, isTomorrow } from 'date-fns';

/**
 * Format a date string to relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
};

/**
 * Format a date to a readable string
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return format(new Date(dateStr), 'MMM d, yyyy');
};

/**
 * Format due date with special labels for today/tomorrow
 */
export const formatDueDate = (dateStr) => {
  if (!dateStr) return 'No due date';
  const date = new Date(dateStr);

  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'MMM d');
};

/**
 * Check if a date is overdue
 */
export const isOverdue = (dateStr) => {
  if (!dateStr) return false;
  return isPast(new Date(dateStr)) && !isToday(new Date(dateStr));
};

/**
 * Get priority color classes
 */
export const getPriorityColor = (priority) => {
  const colors = {
    urgent: 'bg-red-100 text-red-700 border-red-200',
    high: 'bg-orange-100 text-orange-700 border-orange-200',
    medium: 'bg-blue-100 text-blue-700 border-blue-200',
    low: 'bg-green-100 text-green-700 border-green-200'
  };
  return colors[priority] || colors.medium;
};

/**
 * Get status color classes
 */
export const getStatusColor = (status) => {
  const colors = {
    todo: 'bg-gray-100 text-gray-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    review: 'bg-purple-100 text-purple-700',
    done: 'bg-green-100 text-green-700'
  };
  return colors[status] || colors.todo;
};

/**
 * Get initials from a name
 */
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (str, length = 50) => {
  if (!str) return '';
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
};

/**
 * Generate a random gradient for avatars
 */
export const getAvatarGradient = (name) => {
  const gradients = [
    'from-purple-400 to-pink-400',
    'from-blue-400 to-cyan-400',
    'from-green-400 to-teal-400',
    'from-orange-400 to-red-400',
    'from-indigo-400 to-purple-400',
    'from-yellow-400 to-orange-400',
  ];

  // Use name to consistently pick a gradient
  const index = (name || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return gradients[index % gradients.length];
};