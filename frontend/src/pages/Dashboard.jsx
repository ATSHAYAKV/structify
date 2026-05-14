import React, { useContext, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import {
  HiOutlineCheckBadge,
  HiOutlineClock,
  HiOutlineUserGroup,
  HiOutlineArrowTrendingUp,
  HiOutlinePlus,
  HiOutlineArrowRight,
} from 'react-icons/hi2';
import { AuthContext } from '../context/AuthContext';
import { WorkspaceContext } from '../context/WorkspaceContext';
import StatsCard from '../components/dashboard/StatsCard';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import ProductivityChart from '../components/dashboard/ProductivityChart';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Spinner from '../components/common/Spinner';
import FilesCard from '../components/dashboard/FilesCard';
import API from '../api/axios';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const { workspaces, fetchWorkspaces, createWorkspace, loading: wsLoading } = useContext(WorkspaceContext);
  const [searchParams] = useSearchParams();
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    completionRate: 0,
    teamMembers: 0,
    overdueTasks: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(searchParams.get('create') === 'true');
  const [createForm, setCreateForm] = useState({ name: '', description: '', icon: '📋', color: '#6366f1' });
  const [createLoading, setCreateLoading] = useState(false);
  const [chartData, setChartData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [error, setError] = useState(null);

  // Load workspaces first, then stats
  useEffect(() => {
    loadWorkspaces();
  }, []);

  // When workspaces change (after loading), fetch stats
  useEffect(() => {
    if (!wsLoading && workspaces !== undefined) {
      loadStatsAndActivity(workspaces);
    }
  }, [workspaces, wsLoading]);

  const loadWorkspaces = async () => {
    try {
      await fetchWorkspaces();
    } catch (err) {
      console.error('Failed to load workspaces:', err);
      setError('Could not load workspaces. Make sure the backend is running.');
    }
  };

  const loadStatsAndActivity = async (wsList) => {
    setLoading(true);
    const wsArray = wsList || [];

    if (wsArray.length === 0) {
      // No workspaces - show zeros
      setStats({
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        completionRate: 0,
        teamMembers: user ? 1 : 0,
        overdueTasks: 0,
      });
      setChartData([]);
      setRecentActivity([]);
      setLoading(false);
      return;
    }

    try {
      let totalTasks = 0;
      let completedTasks = 0;
      let pendingTasks = 0;
      let overdueTasks = 0;
      const allTeamMembers = new Set();
      const weeklyData = {};
      const allActivities = [];

      // Fetch tasks from each workspace
      for (const ws of wsArray) {
        try {
          const { data } = await API.get(`/tasks?workspace=${ws._id}`);
          const tasks = data.data || [];

          tasks.forEach(task => {
            totalTasks++;
            if (task.status === 'done') {
              completedTasks++;
            } else {
              pendingTasks++;
            }

            // Check overdue
            if (task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done') {
              overdueTasks++;
            }

            // Collect team members
            if (task.assignee?._id) allTeamMembers.add(task.assignee._id.toString());
            if (task.createdBy?._id) allTeamMembers.add(task.createdBy._id.toString());

            // Weekly data for chart
            if (task.createdAt) {
              const day = new Date(task.createdAt).toLocaleDateString('en-US', { weekday: 'short' });
              weeklyData[day] = (weeklyData[day] || 0) + 1;
            }

            // Build activity from tasks
            allActivities.push({
              _id: task._id,
              user: task.createdBy || { name: 'Unknown' },
              action: task.status === 'done' ? 'completed' : task.status === 'in_progress' ? 'started working on' : 'created',
              target: task.title,
              time: task.updatedAt || task.createdAt,
            });
          });

          // Count workspace members
          if (ws.members) {
            ws.members.forEach(m => {
              const memberId = m.user?._id || m._id;
              if (memberId) allTeamMembers.add(memberId.toString());
            });
          }
          if (ws.owner?._id) allTeamMembers.add(ws.owner._id.toString());
          if (typeof ws.owner === 'string') allTeamMembers.add(ws.owner);

        } catch (taskErr) {
          console.log(`No tasks found for workspace: ${ws.name}`);
        }
      }

      // Update stats
      setStats({
        totalTasks,
        completedTasks,
        pendingTasks,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        teamMembers: allTeamMembers.size || 1,
        overdueTasks,
      });

      // Build chart data (last 7 days)
      const daysOrder = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const today = new Date();
      const chartDataFormatted = [];
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        chartDataFormatted.push({
          name: dayName,
          tasks: weeklyData[dayName] || 0,
        });
      }
      setChartData(chartDataFormatted);

      // Set recent activity (last 5, sorted by time)
      allActivities.sort((a, b) => new Date(b.time) - new Date(a.time));
      setRecentActivity(allActivities.slice(0, 5));

      // Also try to get notifications for activity
      try {
        const notifRes = await API.get('/notifications?unreadOnly=false');
        const notifActivities = (notifRes.data.data || []).slice(0, 3).map(notif => ({
          _id: notif._id,
          user: { name: 'Team' },
          action: notif.type ? notif.type.replace(/_/g, ' ') : 'updated',
          target: notif.title || 'a task',
          time: notif.createdAt,
        }));
        
        // Merge with task activities
        const merged = [...notifActivities, ...allActivities]
          .sort((a, b) => new Date(b.time) - new Date(a.time))
          .slice(0, 5);
        setRecentActivity(merged);
      } catch (notifErr) {
        // Keep task-based activities if notifications fail
      }

    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    if (!createForm.name.trim()) return;

    setCreateLoading(true);
    try {
      await createWorkspace(createForm);
      setShowCreateModal(false);
      setCreateForm({ name: '', description: '', icon: '📋', color: '#6366f1' });
      // Reload workspaces (which triggers stats reload)
      await fetchWorkspaces();
    } catch (error) {
      console.error('Failed to create workspace:', error);
      alert(error.response?.data?.message || 'Failed to create workspace');
    } finally {
      setCreateLoading(false);
    }
  };

  const icons = ['📋', '🚀', '💼', '🎓', '🏠', '💡', '🎯', '🌟'];

  if (loading && workspaces.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Welcome section */}
      <div>
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-2xl lg:text-3xl font-bold text-gray-800"
        >
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </motion.h1>
        <p className="text-gray-500 mt-1">
          {workspaces.length > 0
            ? `You have ${workspaces.length} workspace${workspaces.length > 1 ? 's' : ''} with ${stats.totalTasks} total tasks`
            : "Create your first workspace to get started!"}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Tasks"
          value={stats.totalTasks}
          subtitle={`Across ${workspaces.length} workspace${workspaces.length !== 1 ? 's' : ''}`}
          icon={HiOutlineCheckBadge}
          color="primary"
        />
        <StatsCard
          title="Completed"
          value={stats.completedTasks}
          subtitle={stats.totalTasks > 0 ? `${stats.completionRate}% completion rate` : 'No tasks yet'}
          icon={HiOutlineArrowTrendingUp}
          color="success"
        />
        <StatsCard
          title="Pending"
          value={stats.pendingTasks}
          subtitle={stats.overdueTasks > 0 ? `${stats.overdueTasks} overdue ⚠️` : 'All on track ✅'}
          icon={HiOutlineClock}
          color={stats.overdueTasks > 0 ? 'danger' : 'warning'}
        />
        <StatsCard
          title="Team Members"
          value={stats.teamMembers}
          subtitle="Across all workspaces"
          icon={HiOutlineUserGroup}
          color="info"
        />
      </div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ProductivityChart data={chartData} />
        </div>
        <div>
          <ActivityFeed activities={recentActivity} />
        </div>
      </div>
      {/* ADD THIS - All Files Section */}
      <div className="mt-6">
        <FilesCard />
      </div>

      {/* Workspaces */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Your Workspaces ({workspaces.length})
          </h3>
          <Button size="sm" icon={HiOutlinePlus} onClick={() => setShowCreateModal(true)}>
            New Workspace
          </Button>
        </div>

        {workspaces.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏗️</div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No workspaces yet</h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
              Create your first workspace to start organizing tasks and collaborating with your team.
            </p>
            <Button onClick={() => setShowCreateModal(true)} size="lg">
              <HiOutlinePlus className="w-5 h-5" /> Create Your First Workspace
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {workspaces.map((ws) => (
              <Link
                key={ws._id}
                to={`/workspace/${ws._id}`}
                className="group p-5 rounded-xl border border-gray-100 hover:border-primary-200 hover:shadow-md transition-all bg-white/50"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{ws.icon || '📋'}</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-800 group-hover:text-primary-600 transition-colors truncate">
                      {ws.name}
                    </h4>
                    <p className="text-xs text-gray-400">
                      {ws.members?.length || 1} member{(ws.members?.length || 1) !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                {ws.description && (
                  <p className="text-sm text-gray-500 line-clamp-2 mb-3">{ws.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    Code: <code className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px] font-mono">{ws.inviteCode}</code>
                  </span>
                  <span className="flex items-center gap-1 text-primary-500 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Open <HiOutlineArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>

      {/* Create Workspace Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Workspace"
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          <Input
            label="Workspace Name *"
            value={createForm.name}
            onChange={(e) => setCreateForm(prev => ({ ...prev, name: e.target.value }))}
            placeholder="My Awesome Project"
            autoFocus
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Description (optional)</label>
            <textarea
              value={createForm.description}
              onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              placeholder="What's this workspace for?"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none text-sm resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">Choose an Icon</label>
            <div className="flex flex-wrap gap-2">
              {icons.map(icon => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setCreateForm(prev => ({ ...prev, icon }))}
                  className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all
                    ${createForm.icon === icon
                      ? 'bg-primary-100 ring-2 ring-primary-400 scale-110 shadow-md'
                      : 'bg-gray-50 hover:bg-gray-100 hover:scale-105'
                    }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" isLoading={createLoading} className="flex-1">
              Create Workspace
            </Button>
            <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default Dashboard;