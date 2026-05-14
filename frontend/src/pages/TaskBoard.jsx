import React, { useContext, useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineArrowLeft, HiOutlineTrash, HiOutlinePencil } from 'react-icons/hi2';
import { WorkspaceContext } from '../context/WorkspaceContext';
import KanbanBoard from '../components/tasks/KanbanBoard';
import TaskForm from '../components/tasks/TaskForm';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import API from '../api/axios';

const TaskBoard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentWorkspace, fetchWorkspace } = useContext(WorkspaceContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => { loadData(); }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      await fetchWorkspace(id);
      const { data } = await API.get(`/tasks?workspace=${id}`);
      setTasks(data.data);
    } catch (error) { console.error('Failed to load tasks:', error); }
    finally { setLoading(false); }
  };

  const handleTaskMove = useCallback(async (taskId, sourceStatus, destStatus) => {
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: destStatus } : t));
    try { await API.put(`/tasks/${taskId}`, { status: destStatus }); }
    catch (error) { console.error('Failed to move task:', error); loadData(); }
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
      setShowViewModal(false);
      setSelectedTask(null);
    } catch (error) { console.error('Failed to save task:', error); }
    finally { setSubmitLoading(false); }
  };

  const handleDeleteTask = async () => {
    if (!selectedTask) return;
    try {
      await API.delete(`/tasks/${selectedTask._id}`);
      setTasks(prev => prev.filter(t => t._id !== selectedTask._id));
      setShowDeleteModal(false);
      setShowViewModal(false);
      setSelectedTask(null);
    } catch (error) { console.error('Failed to delete task:', error); }
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setShowViewModal(true);
  };

  const handleEditClick = () => {
    setShowViewModal(false);
    setTimeout(() => setShowTaskModal(true), 100);
  };

  const handleAddTask = () => {
    setSelectedTask(null);
    setShowTaskModal(true);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96"><Spinner size="lg" /></div>;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(`/workspace/${id}`)} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
          <HiOutlineArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{currentWorkspace?.name} - Board</h1>
          <p className="text-sm text-gray-500">Click a task to view details • Drag to change status</p>
        </div>
      </div>

      <KanbanBoard tasks={tasks} onTaskMove={handleTaskMove} onTaskClick={handleTaskClick} onAddTask={handleAddTask} />

      {/* VIEW MODAL */}
      <Modal isOpen={showViewModal} onClose={() => setShowViewModal(false)} title={selectedTask?.title || 'Task Details'} size="lg">
        {selectedTask && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Priority:</span> <span className={`font-semibold capitalize ${selectedTask.priority==='urgent'?'text-red-600':selectedTask.priority==='high'?'text-orange-600':'text-gray-700'}`}>{selectedTask.priority}</span></div>
              <div><span className="text-gray-500">Status:</span> <span className="font-semibold capitalize">{selectedTask.status?.replace('_',' ')}</span></div>
              <div><span className="text-gray-500">Due Date:</span> <span className="font-semibold">{selectedTask.dueDate?new Date(selectedTask.dueDate).toLocaleDateString():'None'}</span></div>
              <div><span className="text-gray-500">Assignee:</span> <span className="font-semibold">{selectedTask.assignee?.name||'Unassigned'}</span></div>
              <div className="col-span-2"><span className="text-gray-500">Labels:</span> <span className="font-semibold">{selectedTask.labels?.join(', ')||'None'}</span></div>
            </div>
            {selectedTask.description && <div><p className="text-sm text-gray-500 mb-1">Description:</p><p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-xl">{selectedTask.description}</p></div>}
            
            {selectedTask.attachments && selectedTask.attachments.length > 0 && (
              <div>
                <p className="text-sm text-gray-500 mb-2">📎 Attachments ({selectedTask.attachments.length}):</p>
                <div className="space-y-2">
                  {selectedTask.attachments.map((file, i) => (
                    <a key={i} href={`http://localhost:5000/uploads/${file.filename}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors">
                      <span className="text-lg">📄</span>
                      <div className="flex-1 min-w-0"><p className="text-sm text-blue-700 font-medium truncate">{file.originalName}</p><p className="text-xs text-blue-500">{file.size?`${(file.size/1024).toFixed(1)} KB`:'Unknown'}</p></div>
                      <span className="text-xs text-blue-600 hover:underline">Open</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
            <div className="flex gap-3 pt-2 border-t border-gray-100">
              <Button icon={HiOutlinePencil} onClick={handleEditClick} className="flex-1">Edit Task</Button>
              <Button icon={HiOutlineTrash} variant="danger" onClick={()=>{setShowViewModal(false);setShowDeleteModal(true);}}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* EDIT/CREATE MODAL */}
      <Modal isOpen={showTaskModal} onClose={()=>{setShowTaskModal(false);setSelectedTask(null);}} title={selectedTask?'Edit Task':'Create Task'}>
        <TaskForm initialData={selectedTask} onSubmit={handleSubmitTask} onCancel={()=>{setShowTaskModal(false);setSelectedTask(null);}} loading={submitLoading} />
      </Modal>

      {/* DELETE MODAL */}
      <Modal isOpen={showDeleteModal} onClose={()=>setShowDeleteModal(false)} title="Delete Task" size="sm">
        <p className="text-sm text-gray-600 mb-4">Delete "<strong>{selectedTask?.title}</strong>"? This cannot be undone.</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={handleDeleteTask} className="flex-1">Yes, Delete</Button>
          <Button variant="secondary" onClick={()=>setShowDeleteModal(false)} className="flex-1">Cancel</Button>
        </div>
      </Modal>
    </motion.div>
  );
};

export default TaskBoard;