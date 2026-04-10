const prisma = require('../../config/prisma');

class ReminderService {
  // Create new reminder
  async createReminder(reminderData, userId) {
    try {
      const { taskId, type, reminderTime, message } = reminderData;
      
      // Get task to check ownership
      const task = await prisma.task.findFirst({
        where: { id: taskId, userId }
      });

      if (!task) {
        throw new Error('Task does not exist or you do not have permission to create reminder');
      }

      let remindAt;
      if (reminderTime) {
        // Handle timezone properly - assume frontend sends local time (UTC+7)
        // Convert to UTC for storage
        const localDate = new Date(reminderTime);
        
        // Check if the date parsing was successful
        if (isNaN(localDate.getTime())) {
          throw new Error('Invalid reminder time format');
        }
        
        // For Vietnam timezone (UTC+7), we need to adjust
        // The datetime-local input gives us local time, but Date() treats it as local time
        // We want to store it as UTC to avoid confusion
        remindAt = localDate;
      } else if (type === 'h1') {
        // 1 hour before deadline
        if (!task.deadline) {
          throw new Error('Task must have a deadline for hour-based reminders');
        }
        remindAt = new Date(task.deadline.getTime() - 60 * 60 * 1000);
      } else if (type === 'd1') {
        // 1 day before deadline
        if (!task.deadline) {
          throw new Error('Task must have a deadline for day-based reminders');
        }
        remindAt = new Date(task.deadline.getTime() - 24 * 60 * 60 * 1000);
      } else {
        throw new Error('Invalid reminder type');
      }

      const reminder = await prisma.reminder.create({
        data: {
          taskId,
          remindAt,
          type,
          message: message || '',
          isSent: false
        }
      });

      return reminder;
    } catch (error) {
      console.error('Error creating reminder:', error);
      throw new Error(`Error when creating reminder: ${error.message}`);
    }
  }

  // Get reminders of task
  async getRemindersByTask(taskId, userId) {
    try {
      // Check if task belongs to user
      const task = await prisma.task.findFirst({
        where: { id: taskId, userId }
      });

      if (!task) {
        throw new Error('Task does not exist or you do not have permission to view reminders');
      }

      const reminders = await prisma.reminder.findMany({
        where: { taskId },
        orderBy: { remindAt: 'asc' }
      });
      return reminders;
    } catch (error) {
      console.error('Error getting reminders:', error);
      throw new Error(`Error when getting reminders: ${error.message}`);
    }
  }

  // Get pending reminders (for cron job) - get of user
  async getPendingReminders(userId) {
    try {
      const reminders = await prisma.reminder.findMany({
        where: {
          isSent: false,
          remindAt: {
            lte: new Date()
          },
          task: {
            userId: userId // Only get reminders of user
          }
        },
        include: {
          task: {
            select: {
              id: true,
              title: true,
              description: true,
              deadline: true,
              user: {
                select: {
                  email: true,
                  name: true
                }
              }
            }
          }
        },
        orderBy: { remindAt: 'asc' }
      });

      return reminders;
    } catch (error) {
      console.error('Error getting pending reminders:', error);
      throw new Error(`Error when getting pending reminders: ${error.message}`);
    }
  }

  // Update reminder
  async updateReminder(id, reminderData, userId) {
    try {
      // Check if reminder belongs to user via task
      const existingReminder = await prisma.reminder.findFirst({
        where: { 
          id,
          task: { userId }
        },
        include: {
          task: {
            select: { 
              id: true, 
              title: true, 
              deadline: true,
              userId: true 
            }
          }
        }
      });

      if (!existingReminder) {
        throw new Error('Reminder does not exist or you do not have permission');
      }

      const updatedReminder = await prisma.reminder.update({
        where: { id },
        data: reminderData,
        include: {
          task: {
            select: { 
              id: true, 
              title: true, 
              deadline: true 
            }
          }
        }
      });

      return updatedReminder;
    } catch (error) {
      console.error('Error updating reminder:', error);
      throw new Error(`Error when updating reminder: ${error.message}`);
    }
  }

  // Mark reminder as sent
  async markReminderAsSent(id, userId) {
    try {
      // Check if reminder belongs to user via task
      const reminder = await prisma.reminder.findFirst({
        where: { 
          id,
          task: { userId }
        },
        include: {
          task: {
            select: { id: true, userId: true }
          }
        }
      });

      if (!reminder) {
        throw new Error('Reminder does not exist or you do not have permission');
      }

      const updatedReminder = await prisma.reminder.update({
        where: { id },
        data: {
          isSent: true,
          sentAt: new Date()
        }
      });

      return { message: 'Reminder marked as sent successfully', id };
    } catch (error) {
      console.error('Error marking reminder as sent:', error);
      throw new Error(`Error when marking reminder as sent: ${error.message}`);
    }
  }

  // Delete reminder
  async deleteReminder(id, userId) {
    try {
      // Check if reminder belongs to user via task
      const reminder = await prisma.reminder.findFirst({
        where: { 
          id,
          task: { userId }
        },
        include: {
          task: {
            select: { id: true, userId: true }
          }
        }
      });

      if (!reminder) {
        throw new Error('Reminder does not exist or you do not have permission to delete');
      }

      await prisma.reminder.delete({
        where: { id }
      });
      
      return { message: 'Reminder deleted successfully', id };
    } catch (error) {
      console.error('Error deleting reminder:', error);
      throw new Error(`Error when deleting reminder: ${error.message}`);
    }
  }

  // Get all reminders for user
  async getAllReminders(userId) {
    try {
      const reminders = await prisma.reminder.findMany({
        where: {
          task: {
            userId
          }
        },
        include: {
          task: {
            select: {
              id: true,
              title: true,
              deadline: true
            }
          }
        },
        orderBy: {
          remindAt: 'asc'
        }
      });

      return reminders;
    } catch (error) {
      console.error('Error getting all reminders:', error);
      throw new Error(`Error when getting all reminders: ${error.message}`);
    }
  }

  // Get all pending reminders for all users (for cron job)
  async getPendingRemindersForAllUsers() {
    try {
      const reminders = await prisma.reminder.findMany({
        where: {
          isSent: false,
          remindAt: {
            lte: new Date()
          }
        },
        include: {
          task: {
            select: {
              id: true,
              title: true,
              description: true,
              deadline: true,
              userId: true,
              user: {
                select: {
                  id: true,
                  email: true,
                  name: true
                }
              }
            }
          }
        },
        orderBy: { remindAt: 'asc' }
      });

      return reminders;
    } catch (error) {
      console.error('Error getting all pending reminders:', error);
      throw new Error(`Error when getting all pending reminders: ${error.message}`);
    }
  }
}

module.exports = ReminderService;
