const prisma = require('../../config/prisma');

class ReminderService {
  async createReminder(reminderData, userId) {
    try {
      const { taskId, type, reminderTime, message } = reminderData;
      
      const task = await prisma.task.findFirst({
        where: { id: taskId, userId }
      });

      if (!task) {
        throw new Error('Task does not exist or you do not have permission to create reminder');
      }

      let remindAt;
      if (reminderTime) {
        const localDate = new Date(reminderTime);
        
        if (isNaN(localDate.getTime())) {
          throw new Error('Invalid reminder time format');
        }
        
        remindAt = localDate;
      } else if (type === 'h1') {
        if (!task.deadline) {
          throw new Error('Task must have a deadline for hour-based reminders');
        }
        remindAt = new Date(task.deadline.getTime() - 60 * 60 * 1000);
      } else if (type === 'd1') {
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

  async getRemindersByTask(taskId, userId) {
    try {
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

  async getPendingReminders(userId) {
    try {
      const reminders = await prisma.reminder.findMany({
        where: {
          isSent: false,
          remindAt: {
            lte: new Date()
          },
          task: {
            userId: userId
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

  async updateReminder(id, reminderData, userId) {
    try {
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

  async markReminderAsSent(id, userId) {
    try {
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

  async deleteReminder(id, userId) {
    try {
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
