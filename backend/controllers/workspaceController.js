const Workspace = require('../models/Workspace');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Task = require('../models/Task');
const Message = require('../models/Message');

/**
 * @desc    Get all workspaces for current user
 * @route   GET /api/workspaces
 * @access  Private
 */
const getWorkspaces = async (req, res, next) => {
  try {
    const workspaces = await Workspace.find({
      $or: [
        { owner: req.user.id },
        { 'members.user': req.user.id }
      ],
      isArchived: false
    })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: workspaces.length,
      data: workspaces
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single workspace
 * @route   GET /api/workspaces/:id
 * @access  Private
 */
const getWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar isOnline');

    if (!workspace) {
      res.status(404);
      throw new Error('Workspace not found');
    }

    // Check membership
    const isMember =
      workspace.members.some(
        m => m.user._id.toString() === req.user.id
      ) ||
      workspace.owner._id.toString() === req.user.id;

    if (!isMember) {
      res.status(403);
      throw new Error('Not a member of this workspace');
    }

    res.status(200).json({
      success: true,
      data: workspace
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create new workspace
 * @route   POST /api/workspaces
 * @access  Private
 */
const createWorkspace = async (req, res, next) => {
  try {
    const { name, description, icon, color } = req.body;

    const workspace = await Workspace.create({
      name,
      description,
      icon,
      color,
      owner: req.user.id,
      members: [{ user: req.user.id, role: 'admin' }]
    });

    // Add workspace to user's workspaces
    await User.findByIdAndUpdate(req.user.id, {
      $addToSet: { workspaces: workspace._id }
    });

    const populated = await Workspace.findById(workspace._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    res.status(201).json({
      success: true,
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Join workspace by invite code
 * @route   POST /api/workspaces/join
 * @access  Private
 */
const joinWorkspace = async (req, res, next) => {
  try {
    const { inviteCode } = req.body;

    const workspace = await Workspace.findOne({
      inviteCode: inviteCode.toUpperCase()
    });

    if (!workspace) {
      res.status(404);
      throw new Error('Invalid invite code');
    }

    // Check if already a member
    const isMember = workspace.members.some(
      m => m.user.toString() === req.user.id
    );

    if (isMember) {
      res.status(400);
      throw new Error('Already a member of this workspace');
    }

    // Add user to workspace
    workspace.members.push({
      user: req.user.id,
      role: 'member'
    });

    await workspace.save();

    // Add workspace to user
    await User.findByIdAndUpdate(req.user.id, {
      $addToSet: { workspaces: workspace._id }
    });

    const populated = await Workspace.findById(workspace._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Create notification
    const notification = await Notification.create({
      recipient: workspace.owner,
      type: 'workspace_update',
      title: 'New Member Joined',
      message: `${req.user.name} joined "${workspace.name}"`,
      link: `/workspace/${workspace._id}`,
      relatedWorkspace: workspace._id,
    });

    // SEND LIVE NOTIFICATION
    const socketAPI = req.app.get('socketAPI');

    if (socketAPI) {
      socketAPI.sendToUser(
        workspace.owner.toString(),
        notification
      );
    }

    res.status(200).json({
      success: true,
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update workspace
 * @route   PUT /api/workspaces/:id
 * @access  Private
 */
const updateWorkspace = async (req, res, next) => {
  try {
    let workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      res.status(404);
      throw new Error('Workspace not found');
    }

    // Only owner or admin can update
    const memberRecord = workspace.members.find(
      m => m.user.toString() === req.user.id
    );

    if (
      workspace.owner.toString() !== req.user.id &&
      (!memberRecord || memberRecord.role !== 'admin')
    ) {
      res.status(403);
      throw new Error('Not authorized to update this workspace');
    }

    const { name, description, icon, color } = req.body;

    if (name) workspace.name = name;
    if (description !== undefined)
      workspace.description = description;
    if (icon) workspace.icon = icon;
    if (color) workspace.color = color;

    await workspace.save();

    const populated = await Workspace.findById(workspace._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    res.status(200).json({
      success: true,
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update member role (owner only)
 * @route   PUT /api/workspaces/:id/members/:userId/role
 * @access  Private (Owner only)
 */
const updateMemberRole = async (req, res, next) => {
  try {
    const { id, userId } = req.params;
    const { role } = req.body;

    if (!['admin', 'member', 'viewer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message:
          'Invalid role. Must be: admin, member, or viewer'
      });
    }

    const workspace = await Workspace.findById(id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    // Cannot change owner's role
    if (workspace.owner.toString() === userId) {
      return res.status(400).json({
        success: false,
        message:
          'Cannot change the workspace owner\'s role'
      });
    }

    const memberIndex = workspace.members.findIndex(
      m => m.user.toString() === userId
    );

    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    const oldRole =
      workspace.members[memberIndex].role;

    workspace.members[memberIndex].role = role;

    await workspace.save();

    // Notify user about role change
    const notification = await Notification.create({
      recipient: userId,
      type: 'workspace_update',
      title: 'Role Updated',
      message: `Your role in "${workspace.name}" changed from ${oldRole} to ${role}`,
      link: `/workspace/${id}`,
      relatedWorkspace: id,
    });

    // SEND LIVE NOTIFICATION
    const socketAPI = req.app.get('socketAPI');

    if (socketAPI) {
      socketAPI.sendToUser(userId, notification);
    }

    const populated = await Workspace.findById(id)
      .populate('owner', 'name email avatar')
      .populate(
        'members.user',
        'name email avatar isOnline'
      );

    res.status(200).json({
      success: true,
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Remove member from workspace (owner only)
 * @route   DELETE /api/workspaces/:id/members/:userId
 * @access  Private (Owner only)
 */
const removeMember = async (req, res, next) => {
  try {
    const { id, userId } = req.params;

    const workspace = await Workspace.findById(id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    // Cannot remove owner
    if (workspace.owner.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove the workspace owner'
      });
    }

    const memberExists = workspace.members.some(
      m => m.user.toString() === userId
    );

    if (!memberExists) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    workspace.members = workspace.members.filter(
      m => m.user.toString() !== userId
    );

    await workspace.save();

    // Remove workspace from user
    await User.findByIdAndUpdate(userId, {
      $pull: { workspaces: id }
    });

    res.status(200).json({
      success: true,
      message: 'Member removed successfully'
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete workspace (owner only)
 * @route   DELETE /api/workspaces/:id
 * @access  Private (Owner only)
 */
const deleteWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(
      req.params.id
    );

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    // Delete related data
    await Task.deleteMany({
      workspace: req.params.id
    });

    await Message.deleteMany({
      workspace: req.params.id
    });

    await Notification.deleteMany({
      relatedWorkspace: req.params.id
    });

    // Remove workspace from users
    const memberIds = workspace.members.map(
      m => m.user
    );

    await User.updateMany(
      {
        _id: {
          $in: [...memberIds, workspace.owner]
        }
      },
      {
        $pull: {
          workspaces: req.params.id
        }
      }
    );

    await workspace.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Workspace deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getWorkspaces,
  getWorkspace,
  createWorkspace,
  joinWorkspace,
  updateWorkspace,
  updateMemberRole,
  removeMember,
  deleteWorkspace,
};