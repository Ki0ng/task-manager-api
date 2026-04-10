const ReminderCronService = require('../../services/reminderCron.service');
const ResponseUtil = require('../../utils/response');

// Create a global instance to be used across the application
let reminderCronService = null;

class RemindersAdminController {
  // Set the cron service instance (called from app.js)
  static setCronService(service) {
    reminderCronService = service;
  }

  // Get cron job status
  static async getCronStatus(req, res) {
    try {
      const status = reminderCronService ? reminderCronService.getStatus() : {
        isRunning: false,
        checkInterval: '1 minute',
        lastCheck: new Date().toISOString(),
        nextCheck: null
      };
      
      ResponseUtil.success(res, status, 'Cron job status retrieved successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot get cron status', 500, error.message);
    }
  }

  // Manual trigger for checking reminders (for testing)
  static async triggerReminderCheck(req, res) {
    try {
      if (!reminderCronService) {
        return ResponseUtil.error(res, 'Cron service not initialized', 500);
      }

      // Manually trigger the reminder check
      await reminderCronService.checkPendingReminders();
      
      ResponseUtil.success(res, { 
        triggered: true, 
        timestamp: new Date().toISOString() 
      }, 'Reminder check triggered successfully');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot trigger reminder check', 500, error.message);
    }
  }
}

module.exports = RemindersAdminController;
