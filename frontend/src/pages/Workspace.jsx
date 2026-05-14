import React, { useContext, useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import VideoCall from '../components/video/VideoCall';
import {
  HiOutlineViewColumns,
  HiOutlineChatBubbleLeftRight,
  HiOutlineLink,
  HiOutlineUserPlus,
  HiOutlineClipboard,
  HiOutlineCheckBadge,
  HiOutlineClock,
} from 'react-icons/hi2';
import { WorkspaceContext } from '../context/WorkspaceContext';
import { AuthContext } from '../context/AuthContext';
import { HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi2';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Spinner from '../components/common/Spinner';
import StatsCard from '../components/dashboard/StatsCard';
import API from '../api/axios';

const Workspace = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { currentWorkspace, fetchWorkspace } = useContext(WorkspaceContext);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, overdue: 0, members: 0 });
  const [copied, setCopied] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '', icon: '', color: '' });
  const [showVideoCall, setShowVideoCall] = useState(false);

  useEffect(() => {
    loadWorkspaceData();
  }, [id]);

  const loadWorkspaceData = async () => {
    setLoading(true);
    try {
      // Fetch workspace details
      const ws = await fetchWorkspace(id);
      
      // Fetch real tasks for this workspace
      const { data: taskData } = await API.get(`/tasks?workspace=${id}`);
      const taskList = taskData.data || [];
      setTasks(taskList);

      // Calculate real stats
      const completed = taskList.filter(t => t.status === 'done').length;
      const pending = taskList.filter(t => t.status !== 'done').length;
      const overdue = taskList.filter(t => 
        t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done'
      ).length;
      const memberCount = ws.members?.length || 1;

      setStats({
        total: taskList.length,
        completed,
        pending,
        overdue,
        members: memberCount,
      });

      // Get recent 5 tasks
      const sorted = [...taskList].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
      setRecentTasks(sorted.slice(0, 5));

    } catch (error) {
      console.error('Failed to load workspace:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinWorkspace = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      const { data } = await API.post('/workspaces/join', { inviteCode: joinCode.trim() });
      setShowInviteModal(false);
      setJoinCode('');
      navigate(`/workspace/${data.data._id}`);
    } catch (error) {
      alert(error.response?.data?.message || 'Invalid invite code');
    }
  };
  const handleUpdateWorkspace = async (e) => {
  e.preventDefault();
  try {
    await API.put(`/workspaces/${id}`, editForm);
    setShowEditModal(false);
    loadWorkspaceData();
  } catch (error) { alert('Failed to update workspace'); }
};

const handleDeleteWorkspace = async () => {
  try {
    await API.delete(`/workspaces/${id}`);
    navigate('/dashboard');
  } catch (error) { alert('Failed to delete workspace'); }
};


  const copyInviteCode = () => {
    if (currentWorkspace?.inviteCode) {
      navigator.clipboard.writeText(currentWorkspace.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      todo: 'bg-gray-100 text-gray-700',
      in_progress: 'bg-yellow-100 text-yellow-700',
      review: 'bg-purple-100 text-purple-700',
      done: 'bg-green-100 text-green-700',
    };
    return colors[status] || colors.todo;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: 'bg-red-100 text-red-700',
      high: 'bg-orange-100 text-orange-700',
      medium: 'bg-blue-100 text-blue-700',
      low: 'bg-green-100 text-green-700',
    };
    return colors[priority] || colors.medium;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!currentWorkspace) return null;

  const isOwner = currentWorkspace.owner?._id === user?._id || currentWorkspace.owner === user?._id;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Workspace header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-4xl">{currentWorkspace.icon || '📋'}</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{currentWorkspace.name}</h1>
            <p className="text-sm text-gray-500">
              {currentWorkspace.description || 'No description'} 
              {isOwner && <span className="ml-2 text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">Owner</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            icon={HiOutlineUserPlus}
            onClick={() => setShowInviteModal(true)}
          >
            Invite
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={HiOutlineViewColumns}
            onClick={() => navigate(`/workspace/${id}/board`)}
          >
            Kanban Board
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={HiOutlineChatBubbleLeftRight}
            onClick={() => navigate(`/workspace/${id}/chat`)}
          >
            Chat
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setShowVideoCall(true)}>
            📹 Call
            </Button>
        </div>
      </div>

      {/* Stats - REAL DATA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
          title="Total Tasks" 
          value={stats.total} 
          subtitle={stats.total > 0 ? `${stats.completed} completed` : 'No tasks yet'} 
          icon={HiOutlineCheckBadge} 
          color="primary" 
        />
        <StatsCard 
          title="Completed" 
          value={stats.completed} 
          subtitle={stats.total > 0 ? `${Math.round((stats.completed / stats.total) * 100)}% done` : 'Create tasks to start'} 
          icon={HiOutlineCheckBadge} 
          color="success" 
        />
        <StatsCard 
          title="Pending" 
          value={stats.pending} 
          subtitle={stats.overdue > 0 ? `${stats.overdue} overdue ⚠️` : 'All on track ✅'} 
          icon={HiOutlineClock} 
          color={stats.overdue > 0 ? 'danger' : 'warning'} 
        />
        <StatsCard 
          title="Members" 
          value={stats.members} 
          subtitle="Team members" 
          icon={HiOutlineUserPlus} 
          color="info" 
        />
      </div>

      {/* Recent Tasks + Members */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Recent Tasks</h3>
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={() => navigate(`/workspace/${id}/board`)}
            >
              View All
            </Button>
          </div>
          
          {recentTasks.length === 0 ? (
            <div className="text-center py-8">
              <span className="text-3xl block mb-2">📝</span>
              <p className="text-sm text-gray-500">No tasks yet</p>
              <Button 
                size="sm" 
                variant="primary" 
                className="mt-3"
                onClick={() => navigate(`/workspace/${id}/board`)}
              >
                Create First Task
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTasks.map(task => (
                <div 
                  key={task._id} 
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors"
                  onClick={() => navigate(`/workspace/${id}/board`)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{task.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${getStatusColor(task.status)}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                  {task.assignee && (
                    <Avatar name={task.assignee.name} size="xs" />
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Members */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Team Members ({stats.members})</h3>
          
          <div className="space-y-3">
            {/* Owner */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-primary-50">
              <Avatar 
                name={currentWorkspace.owner?.name || 'Owner'} 
                size="md" 
                isOnline={currentWorkspace.owner?.isOnline} 
              />
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  {currentWorkspace.owner?.name || 'Owner'}
                </p>
                <p className="text-xs text-primary-600 font-medium">Owner</p>
              </div>
            </div>

            {/* Other members */}
            {currentWorkspace.members?.map((member) => {
              const memberUser = member.user || member;
              // Skip if this is the owner
              if (memberUser._id === (currentWorkspace.owner?._id || currentWorkspace.owner)) return null;
              
              return (
                <div key={memberUser._id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                  <Avatar 
                    name={memberUser.name} 
                    size="md" 
                    isOnline={memberUser.isOnline} 
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">{memberUser.name}</p>
                    <p className="text-xs text-gray-400 capitalize">{member.role || 'Member'}</p>
                  </div>
                </div>
              );
            })}

            {(!currentWorkspace.members || currentWorkspace.members.length <= 1) && (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500">No other members yet</p>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="mt-2"
                  onClick={() => setShowInviteModal(true)}
                >
                  <HiOutlineUserPlus className="w-4 h-4" /> Invite Members
                </Button>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Invite Code + Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Invite code card */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Invite Members</h3>
          <p className="text-sm text-gray-500 mb-4">
            Share this code with your team
          </p>
          <div className="flex items-center gap-2">
            <div className="flex-1 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 font-mono text-lg font-bold text-gray-700 tracking-wider text-center">
              {currentWorkspace.inviteCode || '------'}
            </div>
            <Button
              variant="secondary"
              size="md"
              icon={copied ? HiOutlineCheckBadge : HiOutlineClipboard}
              onClick={copyInviteCode}
            >
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
        </Card>

        {/* Quick links */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Access</h3>
          <div className="space-y-3">
            <button
              onClick={() => navigate(`/workspace/${id}/board`)}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary-50 hover:bg-primary-100 transition-colors text-left"
            >
              <HiOutlineViewColumns className="w-5 h-5 text-primary-600" />
              <div>
                <p className="text-sm font-medium text-gray-700">Kanban Board</p>
                <p className="text-xs text-gray-500">Manage tasks with drag & drop</p>
              </div>
            </button>
            <button
              onClick={() => navigate(`/workspace/${id}/chat`)}
              className="w-full flex items-center gap-3 p-3 rounded-xl bg-green-50 hover:bg-green-100 transition-colors text-left"
            >
              <HiOutlineChatBubbleLeftRight className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-700">Team Chat</p>
                <p className="text-xs text-gray-500">Real-time communication</p>
              </div>
            </button>
          </div>
        </Card>
      </div>
      {/* Join Workspace Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => { setShowInviteModal(false); setJoinCode(''); }}
        title="Join a Workspace"
      >
        <form onSubmit={handleJoinWorkspace} className="space-y-4">
          <p className="text-sm text-gray-500">
            Enter an invite code shared by a workspace owner to join their workspace.
          </p>

          <Input
            label="Invite Code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="e.g. K7X2M9P1"
            icon={HiOutlineLink}
            autoFocus
          />

          <div className="flex gap-3">
            <Button type="submit" className="flex-1" disabled={!joinCode.trim()}>
              Join Workspace
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowInviteModal(false);
                setJoinCode('');
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>

      {showVideoCall && (
        <VideoCall
          workspaceId={id}
          userId={user?._id}
          userName={user?.name}
          onClose={() => setShowVideoCall(false)}
        />
      )}

    </motion.div>
  );
};

export default Workspace;