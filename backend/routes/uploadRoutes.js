const express = require('express');
const { upload } = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const { uploadFile, getFile, deleteFile } = require('../controllers/uploadController');
const Workspace = require('../models/Workspace');
const Task = require('../models/Task');

const router = express.Router();

router.use(protect);

// Upload single file
router.post('/', upload.single('file'), uploadFile);

// Upload multiple files (max 5)
router.post('/multiple', upload.array('files', 5), (req, res, next) => {
  req.body.multiple = true;
  next();
}, uploadFile);

// Get all files across workspaces (MUST be before /:filename)
router.get('/all', async (req, res, next) => {
  try {
    const workspaces = await Workspace.find({
      $or: [{ owner: req.user.id }, { 'members.user': req.user.id }]
    }).select('_id name icon');
    
    const workspaceIds = workspaces.map(w => w._id);
    
    const tasks = await Task.find({
      workspace: { $in: workspaceIds },
      'attachments.0': { $exists: true }
    })
    .populate('workspace', 'name icon')
    .select('title attachments workspace createdAt')
    .sort({ createdAt: -1 })
    .limit(50);
    
    const allFiles = [];
    tasks.forEach(task => {
      task.attachments.forEach(file => {
        allFiles.push({
          filename: file.filename,
          originalName: file.originalName,
          size: file.size,
          mimetype: file.mimetype,
          url: `/uploads/${file.filename}`,
          uploadedAt: file.uploadedAt || task.createdAt,
          taskTitle: task.title,
          taskId: task._id,
          workspaceName: task.workspace?.name || 'Unknown',
          workspaceIcon: task.workspace?.icon || '📋',
        });
      });
    });
    
    res.json({ success: true, data: allFiles });
  } catch (err) {
    next(err);
  }
});

// Get single file (MUST be after /all)
router.get('/:filename', getFile);

// Delete file
router.delete('/:filename', deleteFile);

module.exports = router;