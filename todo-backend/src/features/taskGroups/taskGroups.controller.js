const taskGroupService = require('./taskGroups.service');
const ResponseUtil = require('../../utils/response');

class TaskGroupsController {
  // Helper function to extract userId from JWT token
  static getUserIdFromToken(req) {
    try {
      const authHeader = req.headers['authorization'];
      console.log('TaskGroups Auth header:', authHeader);
      const token = authHeader && authHeader.split(' ')[1];
      console.log('TaskGroups Extracted token:', token ? 'exists' : 'missing');
      
      if (!token) {
        throw new Error('Missing authentication token');
      }

      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('TaskGroups Decoded JWT:', decoded);
      return decoded.userId;
    } catch (error) {
      console.error('TaskGroups JWT Error:', error);
      throw new Error('Invalid token');
    }
  }

  // Create new task group
  static async createTaskGroup(req, res) {
    try {
      const userId = TaskGroupsController.getUserIdFromToken(req);
      console.log('TaskGroups Extracted userId:', userId);
      const { name, description, color } = req.body;
      if (!name || name.trim() === '') {
        return ResponseUtil.validationError(res, ['Task group name is required']);
      }
      
      const taskGroup = await taskGroupService.createTaskGroup({
        name: name.trim(),
        description: description?.trim() || null,
        color: color || '#6366f1',
        userId
      });
      ResponseUtil.success(res, taskGroup, 'Task group created successfully', 201);
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot create task group', 500, error.message);
      }
    }
  }

  // Get all task groups of user
  static async getTaskGroups(req, res) {
    try {
      const userId = TaskGroupsController.getUserIdFromToken(req);
      const taskGroups = await taskGroupService.getTaskGroupsByUserId(userId);
      ResponseUtil.success(res, taskGroups, 'Task groups retrieved successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot retrieve task groups', 500, error.message);
      }
    }
  }

  // Update task group
  static async updateTaskGroup(req, res) {
    try {
      const userId = TaskGroupsController.getUserIdFromToken(req);
      const { name, description, color } = req.body;
      if (!name || name.trim() === '') {
        return ResponseUtil.validationError(res, ['Task group name is required']);
      }
      
      const taskGroup = await taskGroupService.updateTaskGroup(req.params.id, { 
        name: name.trim(),
        description: description?.trim() || null,
        color: color
      }, userId);
      ResponseUtil.success(res, taskGroup, 'Task group updated successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot update task group', 500, error.message);
      }
    }
  }

  // Delete task group
  static async deleteTaskGroup(req, res) {
    try {
      const userId = TaskGroupsController.getUserIdFromToken(req);
      const result = await taskGroupService.deleteTaskGroup(req.params.id, userId);
      ResponseUtil.success(res, result, 'Task group deleted successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot delete task group', 500, error.message);
      }
    }
  }
}

module.exports = TaskGroupsController;
