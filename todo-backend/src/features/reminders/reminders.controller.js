const ReminderService = require('./reminders.service');
const ResponseUtil = require('../../utils/response');

const reminderService = new ReminderService();

class RemindersController {
  static async createReminder(req, res) {
    try {
      const userId = req.userId;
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
      ResponseUtil.error(res, 'Cannot create reminder', 500, error.message);
    }
  }

  static async getRemindersByTask(req, res) {
    try {
      const userId = req.userId;
      const taskId = req.params.taskId;
      const reminders = await reminderService.getRemindersByTask(taskId, userId);
      ResponseUtil.success(res, reminders, 'Reminders retrieved successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot retrieve reminders', 500, error.message);
    }
  }

  static async getAllReminders(req, res) {
    try {
      const userId = req.userId;
      const reminders = await reminderService.getAllReminders(userId);
      ResponseUtil.success(res, reminders, 'All reminders retrieved successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot retrieve reminders', 500, error.message);
    }
  }

  static async getPendingReminders(req, res) {
    try {
      const userId = req.userId;
      const reminders = await reminderService.getPendingReminders(userId);
      ResponseUtil.success(res, reminders, 'Pending reminders retrieved successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot retrieve pending reminders', 500, error.message);
    }
  }

  static async updateReminder(req, res) {
    try {
      const userId = req.userId;
      const reminderId = req.params.id;
      const result = await reminderService.updateReminder(reminderId, req.body, userId);
      ResponseUtil.success(res, result, 'Reminder updated successfully');
    } catch (error) {
      if (error.message.includes('does not exist')) {
        ResponseUtil.error(res, 'Reminder not found or no access', 404);
      } else {
        ResponseUtil.error(res, 'Cannot update reminder', 500, error.message);
      }
    }
  }

  static async markReminderAsSent(req, res) {
    try {
      const userId = req.userId;
      const reminderId = req.params.id;
      const result = await reminderService.markReminderAsSent(reminderId, userId);
      ResponseUtil.success(res, result, 'Reminder marked as sent successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot mark reminder as sent', 500, error.message);
    }
  }

  static async deleteReminder(req, res) {
    try {
      const userId = req.userId;
      const reminderId = req.params.id;
      const result = await reminderService.deleteReminder(reminderId, userId);
      ResponseUtil.success(res, result, 'Reminder deleted successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot delete reminder', 500, error.message);
    }
  }
}

module.exports = RemindersController;
