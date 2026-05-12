const Workspace = require('../models/Workspace');
const Task = require('../models/Task');

/**
 * Role-Based Access Control (RBAC) Middleware
 * 
 * Permission Levels:
 * - owner: Full control (delete workspace, manage members, all task actions)
 * - admin: Manage tasks, invite members, edit workspace settings
 * - member: Create/edit own tasks, view workspace, chat
 * - viewer: Read-only access
 */

const ROLE_PERMISSIONS = {
  owner: {
    workspace: ['read', 'update', 'delete', 'manage_members', 'manage_roles'],
    task: ['create', 'read', 'update', 'delete', 'assign', 'change_status', 'reorder'],
    chat: ['send', 'read', 'delete_message'],
    settings: ['update_name', 'update_icon', 'update_description', 'delete_workspace', 'manage_invites'],
  },
  admin: {
    workspace: ['read', 'update'],
    task: ['create', 'read', 'update', 'delete', 'assign', 'change_status', 'reorder'],
    chat: ['send', 'read', 'delete_message'],
    settings: ['update_name', 'update_icon', 'update_description', 'manage_invites'],
  },
  member: {
    workspace: ['read'],
    task: ['create', 'read', 'update_own', 'change_status_own'],
    chat: ['send', 'read'],
    settings: [],
  },
  viewer: {
    workspace: ['read'],
    task: ['read'],
    chat: ['read'],
    settings: [],
  },
};

/**
 * Get user's role in a workspace
 */
const getUserRole = async (userId, workspaceId) => {
  try {
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) return null;

    // Check if owner
    if (workspace.owner.toString() === userId.toString()) {
      return 'owner';
    }

    // Find member record
    const member = workspace.members.find(
      m => m.user.toString() === userId.toString()
    );

    return member ? member.role : null;
  } catch (error) {
    console.error('Error getting user role:', error);
    return null;
  }
};

/**
 * Middleware: Check workspace permission
 * @param {string} resource - 'workspace', 'task', 'chat', 'settings'
 * @param {string} action - 'create', 'read', 'update', 'delete', etc.
 */
const requirePermission = (resource, action) => {
  return async (req, res, next) => {
    try {
      // Get workspace ID from various possible locations
      const workspaceId = req.params.id || req.params.workspaceId || req.body.workspace;

      if (!workspaceId) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID is required for permission check'
        });
      }

      const role = await getUserRole(req.user.id, workspaceId);

      if (!role) {
        return res.status(403).json({
          success: false,
          message: 'You are not a member of this workspace'
        });
      }

      // Owner can do everything
      if (role === 'owner') {
        req.userRole = role;
        req.userPermissionLevel = 'owner';
        return next();
      }

      // Check specific permission
      const permissions = ROLE_PERMISSIONS[role]?.[resource] || [];

      if (permissions.includes(action)) {
        req.userRole = role;
        req.userPermissionLevel = role;
        return next();
      }

      // Special case: member can update/change status of their own tasks
      if (resource === 'task' && (action === 'update_own' || action === 'change_status_own')) {
        const taskId = req.params.taskId || req.params.id;
        if (taskId) {
          const task = await Task.findById(taskId);
          if (task && (task.assignee?.toString() === req.user.id || task.createdBy?.toString() === req.user.id)) {
            req.userRole = role;
            req.userPermissionLevel = role;
            return next();
          }
        }
        // If no specific task to check, allow (the controller will filter)
        req.userRole = role;
        req.userPermissionLevel = role;
        return next();
      }

      return res.status(403).json({
        success: false,
        message: `You don't have permission to ${action} ${resource}. Required role: admin or above.`
      });

    } catch (error) {
      next(error);
    }
  };
};

/**
 * Middleware: Require specific role(s)
 */
const requireRole = (...roles) => {
  return async (req, res, next) => {
    try {
      const workspaceId = req.params.id || req.body.workspace;

      if (!workspaceId) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID required for role check'
        });
      }

      const role = await getUserRole(req.user.id, workspaceId);

      if (!role) {
        return res.status(403).json({
          success: false,
          message: 'You are not a member of this workspace'
        });
      }

      if (!roles.includes(role)) {
        return res.status(403).json({
          success: false,
          message: `This action requires role: ${roles.join(' or ')}. Your role: ${role}`
        });
      }

      req.userRole = role;
      req.userPermissionLevel = role;
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = { requirePermission, requireRole, getUserRole, ROLE_PERMISSIONS };