const Message = require('../models/Message');
const Workspace = require('../models/Workspace');

/**
 * @desc    Get messages for a workspace
 * @route   GET /api/chat/:workspaceId
 * @access  Private
 */
const getMessages = async (req, res, next) => {
  try {
    const { workspaceId } = req.params;

    // Check workspace membership
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      res.status(404);
      throw new Error('Workspace not found');
    }

    const isMember = workspace.members.some(
      m => m.user.toString() === req.user.id
    ) || workspace.owner.toString() === req.user.id;

    if (!isMember) {
      res.status(403);
      throw new Error('Not a member of this workspace');
    }

    // Get last 100 messages
    const messages = await Message.find({ workspace: workspaceId })
      .populate('sender', 'name email avatar')
      .sort({ createdAt: -1 })
      .limit(100);

    // Mark messages as read
    await Message.updateMany(
      {
        workspace: workspaceId,
        readBy: { $ne: req.user.id }
      },
      {
        $addToSet: { readBy: req.user.id }
      }
    );

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages.reverse()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Send a message
 * @route   POST /api/chat/:workspaceId
 * @access  Private
 */
const sendMessage = async (req, res, next) => {
  try {
    const { workspaceId } = req.params;
    const { content, type } = req.body;

    if (!content || !content.trim()) {
      res.status(400);
      throw new Error('Message content is required');
    }

    // Check workspace membership
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      res.status(404);
      throw new Error('Workspace not found');
    }

    const isMember = workspace.members.some(
      m => m.user.toString() === req.user.id
    ) || workspace.owner.toString() === req.user.id;

    if (!isMember) {
      res.status(403);
      throw new Error('Not a member of this workspace');
    }

    const message = await Message.create({
      workspace: workspaceId,
      sender: req.user.id,
      content: content.trim(),
      type: type || 'text',
      readBy: [req.user.id]
    });

    const populated = await Message.findById(message._id)
      .populate('sender', 'name email avatar');

    // Emit via socket
    const io = req.app.get('io');
    if (io) {
      io.to(`workspace:${workspaceId}`).emit('chat:message', populated);
    }

    res.status(201).json({
      success: true,
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMessages, sendMessage };