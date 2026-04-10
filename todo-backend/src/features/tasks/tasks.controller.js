const taskService = require('./tasks.service');
const ResponseUtil = require('../../utils/response');
const { validateTask } = require('../../validators/task.validator');

class TasksController {
  constructor() {
    // Bind all methods to fix 'this' context
    this.getUserIdFromToken = this.getUserIdFromToken.bind(this);
    this.createTask = this.createTask.bind(this);
    this.getTasks = this.getTasks.bind(this);
    this.updateTask = this.updateTask.bind(this);
    this.deleteTask = this.deleteTask.bind(this);
    this.getTaskHistory = this.getTaskHistory.bind(this);
  }

  // Helper function to extract userId from JWT token
  getUserIdFromToken(req) {
    try {
      const authHeader = req.headers['authorization'];
      console.log('Tasks Auth header:', authHeader);
      const token = authHeader && authHeader.split(' ')[1];
      console.log('Tasks Extracted token:', token ? 'exists' : 'missing');
      
      if (!token) {
        throw new Error('Missing authentication token');
      }

      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Tasks Decoded JWT:', decoded);
      return decoded.userId;
    } catch (error) {
      console.error('Tasks JWT Error:', error);
      throw new Error('Invalid token');
    }
  }

  // Create new task
  async createTask(req, res) {
    try {
      console.log('=== CREATE TASK DEBUG ===');
      console.log('Request headers:', req.headers);
      const userId = this.getUserIdFromToken(req);
      console.log('Tasks Extracted userId:', userId);
      const taskData = { ...req.body, userId };
      console.log('Task data before service:', taskData);
      const task = await taskService.createTask(taskData, userId);
      ResponseUtil.success(res, task, 'Task created successfully', 201);
    } catch (error) {
      console.error('CreateTask Error:', error);
      if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot create task', 500, error.message);
      }
    }
  }

  // Get all tasks of user
  async getTasks(req, res) {
    try {
      const userId = this.getUserIdFromToken(req);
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
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot retrieve tasks', 500, error.message);
      }
    }
  }

  // Update task
  async updateTask(req, res) {
    try {
      const userId = this.getUserIdFromToken(req);
      const taskId = req.params.id;
      const task = await taskService.updateTask(taskId, req.body, userId);
      ResponseUtil.success(res, task, 'Task updated successfully');
    } catch (error) {
      if (error.message.includes('Task does not exist') || 
          error.message.includes('do not have permission')) {
        ResponseUtil.error(res, 'Task not found or no access', 404);
      } else if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot update task', 500, error.message);
      }
    }
  }

  // Delete task
  async deleteTask(req, res) {
    try {
      const userId = this.getUserIdFromToken(req);
      const taskId = req.params.id;
      const result = await taskService.deleteTask(taskId, userId);
      ResponseUtil.success(res, result, 'Task deleted successfully');
    } catch (error) {
      if (error.message.includes('Task does not exist') || 
          error.message.includes('do not have permission')) {
        ResponseUtil.error(res, 'Task not found or no delete access', 404);
      } else if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot delete task', 500, error.message);
      }
    }
  }

  // Get task history
  async getTaskHistory(req, res) {
    try {
      const userId = this.getUserIdFromToken(req);
      const taskId = req.params.id;
      const history = await taskService.getTaskHistory(taskId, userId);
      ResponseUtil.success(res, history, 'Task history retrieved successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot retrieve task history', 500, error.message);
      }
    }
  }
}

module.exports = new TasksController();
