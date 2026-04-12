const taskService = require('./tasks.service');
const ResponseUtil = require('../../utils/response');

class TasksController {
  async createTask(req, res) {
    try {
      const userId = req.userId;
      const taskData = { ...req.body, userId };
      const task = await taskService.createTask(taskData, userId);
      ResponseUtil.success(res, task, 'Task created successfully', 201);
    } catch (error) {
      console.error('CreateTask Error:', error);
      if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else {
        ResponseUtil.error(res, 'Cannot create task', 500, error.message);
      }
    }
  }

  async getTasks(req, res) {
    try {
      const userId = req.userId;
      const filters = {
        status: req.query.status,
        groupId: req.query.groupId,
        priority: req.query.priority,
        search: req.query.search,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder
      };

      const tasks = await taskService.getTasksByUserId(userId, filters);
      ResponseUtil.success(res, tasks, 'Tasks retrieved successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot retrieve tasks', 500, error.message);
    }
  }

  async updateTask(req, res) {
    try {
      const userId = req.userId;
      const taskId = req.params.id;
      const task = await taskService.updateTask(taskId, req.body, userId);
      ResponseUtil.success(res, task, 'Task updated successfully');
    } catch (error) {
      if (error.message.includes('Task does not exist') ||
          error.message.includes('do not have permission')) {
        ResponseUtil.error(res, 'Task not found or no access', 404);
      } else if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else {
        ResponseUtil.error(res, 'Cannot update task', 500, error.message);
      }
    }
  }

  async deleteTask(req, res) {
    try {
      const userId = req.userId;
      const taskId = req.params.id;
      const result = await taskService.deleteTask(taskId, userId);
      ResponseUtil.success(res, result, 'Task deleted successfully');
    } catch (error) {
      if (error.message.includes('Task does not exist') ||
          error.message.includes('do not have permission')) {
        ResponseUtil.error(res, 'Task not found or no delete access', 404);
      } else {
        ResponseUtil.error(res, 'Cannot delete task', 500, error.message);
      }
    }
  }

  async getTaskHistory(req, res) {
    try {
      const userId = req.userId;
      const taskId = req.params.id;
      const history = await taskService.getTaskHistory(taskId, userId);
      ResponseUtil.success(res, history, 'Task history retrieved successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot retrieve task history', 500, error.message);
    }
  }
}

module.exports = new TasksController();
