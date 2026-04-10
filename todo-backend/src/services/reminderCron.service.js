const cron = require('node-cron');
const ReminderService = require('../features/reminders/reminders.service');
const prisma = require('../config/prisma');

class ReminderCronService {
  constructor() {
    this.reminderService = new ReminderService();
    this.isRunning = false;
  }

  // Start all cron jobs
  start() {
    if (this.isRunning) {
      console.log('Reminder cron jobs are already running');
      return;
    }

    console.log('Starting reminder cron jobs...');
    
    // Check for pending reminders every minute
    this.reminderJob = cron.schedule('* * * * *', async () => {
      await this.checkPendingReminders();
    }, {
      scheduled: false
    });

    // Start the job
    this.reminderJob.start();
    this.isRunning = true;
    
    console.log('Reminder cron jobs started successfully');
    console.log('Checking for pending reminders every minute...');
  }

  // Stop all cron jobs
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

  // Check for pending reminders and process them
  async checkPendingReminders() {
    try {
      // Get all pending reminders that are due
      const pendingReminders = await this.reminderService.getPendingRemindersForAllUsers();
      
      if (pendingReminders.length === 0) {
        return;
      }
      
      // Process each reminder
      for (const reminder of pendingReminders) {
        await this.processReminder(reminder);
      }
      
    } catch (error) {
      console.error('Error checking pending reminders:', error);
    }
  }

  // Process a single reminder
  async processReminder(reminder) {
    try {
      // Send notification (you can customize this based on your notification system)
      await this.sendNotification(reminder);
      
      // Mark reminder as sent
      await this.reminderService.markReminderAsSent(reminder.id, reminder.task.userId);
      
    } catch (error) {
      console.error(`Error processing reminder ${reminder.id}:`, error);
    }
  }

  // Send notification (this is a basic implementation - you can enhance it)
  async sendNotification(reminder) {
    try {
      const task = reminder.task;
      const user = task?.user;
      
      if (!user) {
        console.error(`No user found for reminder ${reminder.id}`);
        return;
      }

      // Create notification message
      const message = `
        Reminder: ${reminder.message}
        Task: ${task.title}
        Due: ${task.deadline ? new Date(task.deadline).toLocaleString() : 'No deadline set'}
        Reminder Time: ${new Date(reminder.remindAt).toLocaleString()}
      `;

      // TODO: Implement actual notification methods:
      // - Send email using nodemailer
      // - Send push notification using Firebase Cloud Messaging
      // - Send SMS using Twilio
      // - Create in-app notification
      
      // For now, we'll create a simple in-app notification log
      await this.createInAppNotification(reminder, message);
      
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  // Create in-app notification and store in database
  async createInAppNotification(reminder, message) {
    try {
      // Store notification in database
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

  // Get status of cron jobs
  getStatus() {
    return {
      isRunning: this.isRunning,
      nextRun: this.reminderJob ? 'Scheduled to run every minute' : null
    };
  }
}

module.exports = ReminderCronService;
