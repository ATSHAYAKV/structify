import React, { useState } from 'react';
import Button from '../common/Button';
import Input from '../common/Input';
import FileUpload from '../common/FileUpload';

const TaskForm = ({ initialData, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'todo',
    dueDate: '',
    labels: '',
    attachments: [],
    ...initialData
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    const submitData = {
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate || null,
      labels: formData.labels
        ? formData.labels.split(',').map(l => l.trim()).filter(Boolean)
        : [],
      attachments: formData.attachments || [],
    };
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Task Title" name="title" value={formData.title} onChange={handleChange} placeholder="Enter task title..." error={errors.title} />
      
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea name="description" value={formData.description} onChange={handleChange} rows={3} placeholder="Add a description..." className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none transition-all text-sm placeholder-gray-400 resize-none" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-gray-700">Priority</label>
          <select name="priority" value={formData.priority} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm focus:ring-2 focus:ring-primary-400 outline-none text-sm">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-gray-700">Status</label>
          <select name="status" value={formData.status} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm focus:ring-2 focus:ring-primary-400 outline-none text-sm">
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      <Input label="Due Date" type="date" name="dueDate" value={formData.dueDate?.split('T')[0] || ''} onChange={handleChange} />
      <Input label="Labels (comma separated)" name="labels" value={formData.labels} onChange={handleChange} placeholder="e.g., design, frontend, bug" />

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-700">📎 Attachments</label>
        <FileUpload multiple onUpload={(files) => { setFormData(prev => ({ ...prev, attachments: [...(prev.attachments || []), ...files] })); }} />
        {formData.attachments?.length > 0 && <p className="text-xs text-green-600">✅ {formData.attachments.length} file(s) attached</p>}
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={loading} className="flex-1">{initialData?.title ? 'Update Task' : 'Create Task'}</Button>
        {onCancel && <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
};

export default TaskForm;