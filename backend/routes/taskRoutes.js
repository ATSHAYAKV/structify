const express = require('express');
const { body } = require('express-validator');
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  reorderTasks
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { requirePermission } = require('../middleware/permissions');
const validate = require('../middleware/validate');

const router = express.Router();

// All routes require authentication
router.use(protect);

// View tasks - any member can read
router.get('/', getTasks);
router.get('/:id', getTask);

// Create task - need 'create' permission
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('workspace').notEmpty().withMessage('Workspace is required'),
    validate
  ],
  (req, res, next) => {
    // Attach workspace ID for permission check
    req.body.workspace = req.body.workspace;
    next();
  },
  requirePermission('task', 'create'),
  createTask
);

// Update task - checks permission inside controller based on ownership
router.put('/:id', updateTask);

// Delete task - need 'delete' permission
router.delete('/:id', requirePermission('task', 'delete'), deleteTask);

// Reorder - need 'reorder' permission
router.put('/reorder/bulk', (req, res, next) => {
  // Get workspace from first task
  if (req.body.tasks && req.body.tasks.length > 0) {
    req.params.workspaceId = req.body.workspaceId;
  }
  next();
}, requirePermission('task', 'reorder'), reorderTasks);

module.exports = router;