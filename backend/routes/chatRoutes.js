const express = require('express');
const { body } = require('express-validator');
const { getMessages, sendMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/:workspaceId', getMessages);

router.post(
  '/:workspaceId',
  [
    body('content').trim().notEmpty().withMessage('Message content is required'),
    validate
  ],
  sendMessage
);

module.exports = router;