const express = require('express');
const { body } = require('express-validator');
const {
  getWorkspaces,
  getWorkspace,
  createWorkspace,
  joinWorkspace,
  updateWorkspace,
  updateMemberRole,
  removeMember,
  deleteWorkspace,
} = require('../controllers/workspaceController');
const { protect } = require('../middleware/auth');
const { requirePermission, requireRole } = require('../middleware/permissions');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

// List all workspaces (handled by controller - shows only user's workspaces)
router.get('/', getWorkspaces);

// Get single workspace - any member can read
router.get('/:id', getWorkspace);

// Create workspace - any authenticated user
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Workspace name is required'),
    validate
  ],
  createWorkspace
);

// Join workspace by invite code - any authenticated user
router.post(
  '/join',
  [
    body('inviteCode').trim().notEmpty().withMessage('Invite code is required'),
    validate
  ],
  joinWorkspace
);

// Update workspace settings - admin or above
router.put('/:id', requirePermission('settings', 'update_name'), updateWorkspace);

// Manage member roles - owner only
router.put('/:id/members/:userId/role', requireRole('owner'), updateMemberRole);

// Remove member - owner only
router.delete('/:id/members/:userId', requireRole('owner'), removeMember);

// Delete workspace - owner only
router.delete('/:id', requireRole('owner'), deleteWorkspace);

module.exports = router;