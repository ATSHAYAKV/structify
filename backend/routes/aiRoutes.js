const express = require('express');
const { getInsights, suggestPriority } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/insights', getInsights);
router.post('/suggest-priority', suggestPriority);

module.exports = router;