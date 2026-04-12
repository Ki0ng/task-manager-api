const taskGroupService = require('./taskGroups.service');
const ResponseUtil = require('../../utils/response');

class TaskGroupsController {
  static async createTaskGroup(req, res) {
    try {
      const userId = req.userId;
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
      ResponseUtil.error(res, 'Cannot create task group', 500, error.message);
    }
  }

  static async getTaskGroups(req, res) {
    try {
      const userId = req.userId;
      const taskGroups = await taskGroupService.getTaskGroupsByUserId(userId);
      ResponseUtil.success(res, taskGroups, 'Task groups retrieved successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot retrieve task groups', 500, error.message);
    }
  }

  static async updateTaskGroup(req, res) {
    try {
      const userId = req.userId;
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
      ResponseUtil.error(res, 'Cannot update task group', 500, error.message);
    }
  }

  static async deleteTaskGroup(req, res) {
    try {
      const userId = req.userId;
      const result = await taskGroupService.deleteTaskGroup(req.params.id, userId);
      ResponseUtil.success(res, result, 'Task group deleted successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot delete task group', 500, error.message);
    }
  }
}

module.exports = TaskGroupsController;
