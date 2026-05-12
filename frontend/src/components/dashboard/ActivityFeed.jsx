import React from 'react';
import Card from '../common/Card';
import Avatar from '../common/Avatar';
import { formatRelativeTime } from '../../utils/helpers';
import { motion } from 'framer-motion';

/**
 * Activity feed showing recent workspace activities
 */
const ActivityFeed = ({ activities = [] }) => {
  if (activities.length === 0) {
    return (
      <Card>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-8"
        >
          <span className="text-3xl block mb-2">📭</span>
          <p className="text-sm text-gray-500">No recent activity</p>
          <p className="text-xs text-gray-400 mt-1">Activity will appear here as you use the app</p>
        </motion.div>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <motion.div
            key={activity._id || index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center gap-3"
          >
            <Avatar name={activity.user?.name || 'User'} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700">
                <span className="font-medium">{activity.user?.name || 'Someone'}</span>
                {' '}{activity.action}{' '}
                <span className="font-medium text-primary-600 truncate">{activity.target}</span>
              </p>
              <p className="text-xs text-gray-400">{formatRelativeTime(activity.time)}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </Card>
  );
};

export default ActivityFeed;