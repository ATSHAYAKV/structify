const express = require('express');
const { body } = require('express-validator');
const {
  getWorkspaces,
  getWorkspace,
  createWorkspace,
  joinWorkspace,
  updateWorkspace
} = require('../controllers/workspaceController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', getWorkspaces);
router.get('/:id', getWorkspace);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Workspace name is required'),
    validate
  ],
  createWorkspace
);

router.post(
  '/join',
  [
    body('inviteCode').trim().notEmpty().withMessage('Invite code is required'),
    validate
  ],
  joinWorkspace
);

router.put('/:id', updateWorkspace);

module.exports = router;