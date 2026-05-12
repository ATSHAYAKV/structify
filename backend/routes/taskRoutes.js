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
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect); // All task routes require authentication

router.get('/', getTasks);
router.get('/:id', getTask);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('workspace').notEmpty().withMessage('Workspace is required'),
    validate
  ],
  createTask
);

router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.put('/reorder/bulk', reorderTasks);

module.exports = router;