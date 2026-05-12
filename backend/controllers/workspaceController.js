const Workspace = require('../models/Workspace');
const User = require('../models/User');
const Notification = require('../models/Notification');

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
    const isMember = workspace.members.some(
      m => m.user._id.toString() === req.user.id
    ) || workspace.owner._id.toString() === req.user.id;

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

    const workspace = await Workspace.findOne({ inviteCode: inviteCode.toUpperCase() });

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

    workspace.members.push({ user: req.user.id, role: 'member' });
    await workspace.save();

    // Add workspace to user
    await User.findByIdAndUpdate(req.user.id, {
      $addToSet: { workspaces: workspace._id }
    });

    const populated = await Workspace.findById(workspace._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    // Notify workspace owner
    await Notification.create({
      recipient: workspace.owner,
      type: 'workspace_update',
      title: 'New Member Joined',
      message: `${req.user.name} joined "${workspace.name}"`,
      link: `/workspace/${workspace._id}`,
      relatedWorkspace: workspace._id
    });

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

    if (workspace.owner.toString() !== req.user.id && (!memberRecord || memberRecord.role !== 'admin')) {
      res.status(403);
      throw new Error('Not authorized to update this workspace');
    }

    const { name, description, icon, color } = req.body;
    if (name) workspace.name = name;
    if (description !== undefined) workspace.description = description;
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

module.exports = { getWorkspaces, getWorkspace, createWorkspace, joinWorkspace, updateWorkspace };