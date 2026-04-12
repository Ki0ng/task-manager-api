const cron = require('node-cron');
const ReminderService = require('../features/reminders/reminders.service');
const prisma = require('../config/prisma');

class ReminderCronService {
  constructor() {
    this.reminderService = new ReminderService();
    this.isRunning = false;
  }

  start() {
    if (this.isRunning) {
      console.log('Reminder cron jobs are already running');
      return;
    }

    console.log('Starting reminder cron jobs...');
    
    this.reminderJob = cron.schedule('* * * * *', async () => {
      await this.checkPendingReminders();
    }, {
      scheduled: false
    });

    this.reminderJob.start();
    this.isRunning = true;
    
    console.log('Reminder cron jobs started successfully');
    console.log('Checking for pending reminders every minute...');
  }

  stop() {
    if (!this.isRunning) {
      console.log('Reminder cron jobs are not running');
      return;
    }

    console.log('Stopping reminder cron jobs...');
    
    if (this.reminderJob) {
      this.reminderJob.stop();
    }
    
    this.isRunning = false;
    console.log('Reminder cron jobs stopped');
  }

  async checkPendingReminders() {
    try {
      const pendingReminders = await this.reminderService.getPendingRemindersForAllUsers();
      
      if (pendingReminders.length === 0) {
        return;
      }
      
      for (const reminder of pendingReminders) {
        await this.processReminder(reminder);
      }
      
    } catch (error) {
      console.error('Error checking pending reminders:', error);
    }
  }

  async processReminder(reminder) {
    try {
      await this.sendNotification(reminder);
      
      await this.reminderService.markReminderAsSent(reminder.id, reminder.task.userId);
      
    } catch (error) {
      console.error(`Error processing reminder ${reminder.id}:`, error);
    }
  }

  async sendNotification(reminder) {
    try {
      const task = reminder.task;
      const user = task?.user;
      
      if (!user) {
        console.error(`No user found for reminder ${reminder.id}`);
        return;
      }

      const message = `
        Reminder: ${reminder.message}
        Task: ${task.title}
        Due: ${task.deadline ? new Date(task.deadline).toLocaleString() : 'No deadline set'}
        Reminder Time: ${new Date(reminder.remindAt).toLocaleString()}
      `;

      await this.createInAppNotification(reminder, message);
      
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  async createInAppNotification(reminder, message) {
    try {
      await prisma.notification.create({
        data: {
          userId: reminder.task.userId,
          type: 'reminder',
          title: 'Task Reminder',
          message: message.trim(),
          taskId: reminder.taskId,
          reminderId: reminder.id,
          isRead: false,
          createdAt: new Date()
        }
      });
      
    } catch (error) {
      console.error('Error creating in-app notification:', error);
    }
  }

  getStatus() {
    return {
      isRunning: this.isRunning,
      nextRun: this.reminderJob ? 'Scheduled to run every minute' : null
    };
  }
}

module.exports = ReminderCronService;
