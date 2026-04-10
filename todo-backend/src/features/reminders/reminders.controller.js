const ReminderService = require('./reminders.service');
const ResponseUtil = require('../../utils/response');

// Create instance of the service
const reminderService = new ReminderService();

class RemindersController {
  // Helper function to extract userId from JWT token
  static getUserIdFromToken(req) {
    try {
      const authHeader = req.headers['authorization'];
      console.log('Reminders Auth header:', authHeader);
      const token = authHeader && authHeader.split(' ')[1];
      console.log('Reminders Extracted token:', token ? 'exists' : 'missing');
      
      if (!token) {
        throw new Error('Missing authentication token');
      }

      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Reminders Decoded JWT:', decoded);
      return decoded.userId;
    } catch (error) {
      console.error('Reminders JWT Error:', error);
      throw new Error('Invalid token');
    }
  }

  // Create new reminder
  static async createReminder(req, res) {
    try {
      const userId = RemindersController.getUserIdFromToken(req);
      console.log('Reminders Extracted userId:', userId);
      const { taskId, type, reminderTime, message } = req.body;
      
      if (!taskId) {
        return ResponseUtil.validationError(res, ['Task ID is required']);
      }
      
      if (!type || !['h1', 'd1'].includes(type)) {
        return ResponseUtil.validationError(res, ['Reminder type must be h1 or d1']);
      }
      
      if (!reminderTime) {
        return ResponseUtil.validationError(res, ['Reminder time is required']);
      }
      
      if (!message) {
        return ResponseUtil.validationError(res, ['Reminder message is required']);
      }
      
      const reminder = await reminderService.createReminder(req.body, userId);
      ResponseUtil.success(res, reminder, 'Reminder created successfully', 201);
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot create reminder', 500, error.message);
      }
    }
  }

  // Get reminders of task
  static async getRemindersByTask(req, res) {
    try {
      const userId = RemindersController.getUserIdFromToken(req);
      const taskId = req.params.taskId;
      const reminders = await reminderService.getRemindersByTask(taskId, userId);
      ResponseUtil.success(res, reminders, 'Reminders retrieved successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot retrieve reminders', 500, error.message);
      }
    }
  }

  // Get all reminders
  static async getAllReminders(req, res) {
    try {
      const userId = RemindersController.getUserIdFromToken(req);
      const reminders = await reminderService.getAllReminders(userId);
      ResponseUtil.success(res, reminders, 'All reminders retrieved successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot retrieve reminders', 500, error.message);
      }
    }
  }

  // Get pending reminders (for cron job)
  static async getPendingReminders(req, res) {
    try {
      const userId = RemindersController.getUserIdFromToken(req);
      const reminders = await reminderService.getPendingReminders(userId);
      ResponseUtil.success(res, reminders, 'Pending reminders retrieved successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot retrieve pending reminders', 500, error.message);
      }
    }
  }

  // Mark reminder as sent
  static async markReminderAsSent(req, res) {
    try {
      const userId = RemindersController.getUserIdFromToken(req);
      const reminderId = req.params.id;
      const result = await reminderService.markReminderAsSent(reminderId, userId);
      ResponseUtil.success(res, result, 'Reminder marked as sent successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot mark reminder as sent', 500, error.message);
      }
    }
  }

  // Delete reminder
  static async deleteReminder(req, res) {
    try {
      const userId = RemindersController.getUserIdFromToken(req);
      const reminderId = req.params.id;
      const result = await reminderService.deleteReminder(reminderId, userId);
      ResponseUtil.success(res, result, 'Reminder deleted successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot delete reminder', 500, error.message);
      }
    }
  }
}

module.exports = RemindersController;
