const Task = require('../models/Task');
const Workspace = require('../models/Workspace');
const Notification = require('../models/Notification');

/**
 * @desc    Get all tasks for a workspace
 * @route   GET /api/tasks?workspace=:workspaceId
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const { workspace, status, assignee, priority } = req.query;

    // Build filter object
    const filter = {};

    if (workspace) filter.workspace = workspace;
    if (status) filter.status = status;
    if (assignee) filter.assignee = assignee;
    if (priority) filter.priority = priority;

    // Check if user is member of workspace
    if (workspace) {
      const ws = await Workspace.findById(workspace);
      if (!ws) {
        res.status(404);
        throw new Error('Workspace not found');
      }

      const isMember = ws.members.some(
        m => m.user.toString() === req.user.id
      ) || ws.owner.toString() === req.user.id;

      if (!isMember) {
        res.status(403);
        throw new Error('Not a member of this workspace');
      }
    }

    const tasks = await Task.find(filter)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name avatar')
      .sort({ order: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single task
 * @route   GET /api/tasks/:id
 * @access  Private
 */
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name avatar');

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create new task
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, labels, dueDate, assignee, workspace } = req.body;

    if (!workspace) {
      res.status(400);
      throw new Error('Workspace is required');
    }

    // Check workspace membership
    const ws = await Workspace.findById(workspace);
    if (!ws) {
      res.status(404);
      throw new Error('Workspace not found');
    }

    const isMember = ws.members.some(
      m => m.user.toString() === req.user.id
    ) || ws.owner.toString() === req.user.id;

    if (!isMember) {
      res.status(403);
      throw new Error('Not a member of this workspace');
    }

    // Get highest order for status column
    const highestOrder = await Task.findOne({ workspace, status: status || 'todo' })
      .sort({ order: -1 });

    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      labels: labels || [],
      dueDate,
      assignee,
      workspace,
      createdBy: req.user.id,
      order: highestOrder ? highestOrder.order + 1 : 0
    });

    // If assigned, create notification
    // In createTask function, replace the notification creation section:
if (assignee && assignee !== req.user.id) {
  const notification = await Notification.create({
    recipient: assignee,
    type: 'task_assigned',
    title: 'New Task Assigned',
    message: `${req.user.name} assigned you to "${title}"`,
    link: `/workspace/${workspace}`,
    relatedTask: task._id,
    relatedWorkspace: workspace,
  });

  // SEND LIVE NOTIFICATION VIA SOCKET
  const populatedNotification = await Notification.findById(notification._id);
  const socketAPI = req.app.get('socketAPI');
  if (socketAPI) {
    socketAPI.sendToUser(assignee, populatedNotification);
  }
}

    const populated = await Task.findById(task._id)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name avatar');

    // Emit socket event if io is available
    const io = req.app.get('io');
    if (io) {
      io.to(`workspace:${workspace}`).emit('task:created', populated);
    }

    res.status(201).json({
      success: true,
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // If status is changing to 'done', set completedAt
    if (req.body.status === 'done' && task.status !== 'done') {
      req.body.completedAt = new Date();
    } else if (req.body.status && req.body.status !== 'done') {
      req.body.completedAt = null;
    }

    task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name avatar');

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`workspace:${task.workspace}`).emit('task:updated', task);
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    const workspaceId = task.workspace;
    await task.deleteOne();

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`workspace:${workspaceId}`).emit('task:deleted', req.params.id);
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Reorder tasks (for drag and drop)
 * @route   PUT /api/tasks/reorder
 * @access  Private
 */
const reorderTasks = async (req, res, next) => {
  try {
    const { tasks: taskUpdates } = req.body;
    // taskUpdates: [{ _id, status, order }]

    const bulkOps = taskUpdates.map(task => ({
      updateOne: {
        filter: { _id: task._id },
        update: { status: task.status, order: task.order }
      }
    }));

    await Task.bulkWrite(bulkOps);

    res.status(200).json({
      success: true,
      message: 'Tasks reordered successfully'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, reorderTasks };