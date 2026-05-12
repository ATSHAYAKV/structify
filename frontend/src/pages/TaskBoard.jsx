import React, { useContext, useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineArrowLeft } from 'react-icons/hi2';
import { WorkspaceContext } from '../context/WorkspaceContext';
import KanbanBoard from '../components/tasks/KanbanBoard';
import TaskForm from '../components/tasks/TaskForm';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
// REMOVE: import AIAssistant from '../components/ai/AIAssistant';
import API from '../api/axios';

const TaskBoard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentWorkspace, fetchWorkspace } = useContext(WorkspaceContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      await fetchWorkspace(id);
      const { data } = await API.get(`/tasks?workspace=${id}`);
      setTasks(data.data);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskMove = useCallback(async (taskId, sourceStatus, destStatus, destIndex) => {
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: destStatus } : t));
    try {
      await API.put(`/tasks/${taskId}`, { status: destStatus });
    } catch (error) {
      console.error('Failed to move task:', error);
      loadData();
    }
  }, []);

  const handleSubmitTask = async (taskData) => {
    setSubmitLoading(true);
    try {
      if (selectedTask) {
        const { data } = await API.put(`/tasks/${selectedTask._id}`, taskData);
        setTasks(prev => prev.map(t => t._id === data.data._id ? data.data : t));
      } else {
        const { data } = await API.post('/tasks', { ...taskData, workspace: id });
        setTasks(prev => [...prev, data.data]);
      }
      setShowTaskModal(false);
      setSelectedTask(null);
    } catch (error) {
      console.error('Failed to save task:', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setShowTaskModal(true);
  };

  const handleAddTask = () => {
    setSelectedTask(null);
    setShowTaskModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(`/workspace/${id}`)}
          className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
        >
          <HiOutlineArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{currentWorkspace?.name} - Board</h1>
          <p className="text-sm text-gray-500">Drag and drop tasks to update status</p>
        </div>
      </div>

      <KanbanBoard
        tasks={tasks}
        onTaskMove={handleTaskMove}
        onTaskClick={handleTaskClick}
        onAddTask={handleAddTask}
      />

      <Modal
        isOpen={showTaskModal}
        onClose={() => { setShowTaskModal(false); setSelectedTask(null); }}
        title={selectedTask ? 'Edit Task' : 'Create Task'}
      >
        <TaskForm
          initialData={selectedTask}
          onSubmit={handleSubmitTask}
          onCancel={() => { setShowTaskModal(false); setSelectedTask(null); }}
          loading={submitLoading}
        />
      </Modal>

      {/* REMOVED: <AIAssistant workspaceId={id} /> */}
    </motion.div>
  );
};

export default TaskBoard;