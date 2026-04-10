const prisma = require('../../config/prisma');
const ResponseUtil = require('../../utils/response');
const { validateTask } = require('../../validators/task.validator');

class TaskService {
  // Create new task
  async createTask(taskData, userId) {
    try {
      // Validate input
      const errors = validateTask(taskData, 'create');
      if (errors.length > 0) {
        throw new Error(`Validation failed: ${errors.join(', ')}`);
      }

      const { title, description, priority, deadline, groupId } = taskData;
      
      const taskDataForPrisma = {
        title,
        description,
        status: 'todo',
        priority,
        deadline: deadline ? new Date(deadline) : new Date(),
        userId
      };

      // Add groupId if it's not undefined
      if (groupId) {
        taskDataForPrisma.groupId = groupId;
      }

      const task = await prisma.task.create({
        data: taskDataForPrisma,
        include: {
          group: true,
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              avatar: true
            }
          }
        }
      });

      // Create change history
      await this.createTaskHistory(task.id, 'CREATE', null, JSON.stringify({
        id: task.id,
        title: task.title,
        status: task.status,
        priority: task.priority
      }));

      return task;
    } catch (error) {
      console.error('Error creating task:', error);
      throw new Error(`Error when creating task: ${error.message}`);
    }
  }

  // Get all tasks of user
  async getTasksByUserId(userId, filters = {}) {
    try {
      const { status, groupId, priority, search, sortBy = 'createdAt', sortOrder = 'desc' } = filters;
      
      const where = { userId };
      
      if (status) where.status = status;
      if (groupId) where.groupId = groupId;
      if (priority) where.priority = priority;
      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ];
      }

      // Build orderBy
      const orderBy = {};
      if (sortBy === 'priority') {
        orderBy.priority = sortOrder;
      } else if (sortBy === 'deadline') {
        orderBy.deadline = sortOrder;
      } else {
        orderBy.createdAt = sortOrder;
      }

      const tasks = await prisma.task.findMany({
        where,
        include: {
          group: {
            select: {
              id: true,
              name: true
            }
          },
          reminders: {
            select: {
              id: true,
              remindAt: true,
              type: true,
              isSent: true
            }
          },
          _count: {
            select: {
              histories: true
            }
          }
        },
        orderBy: [
          orderBy,
          { priority: 'desc' },
          { deadline: 'asc' }
        ]
      });

      return tasks;
    } catch (error) {
      console.error('Error getting tasks:', error);
      throw new Error(`Error when getting tasks: ${error.message}`);
    }
  }

  // Update task
  async updateTask(taskId, updateData, userId) {
    try {
      console.log('=== UPDATE TASK DEBUG ===');
      console.log('TaskId:', taskId);
      console.log('TaskId type:', typeof taskId);
      console.log('UserId:', userId);
      console.log('UpdateData:', updateData);
      
      // Validate task ID format
      if (!taskId || typeof taskId !== 'string') {
        throw new Error('Invalid task ID format');
      }
      
      // Validate input
      const errors = validateTask(updateData, 'update');
      if (errors.length > 0) {
        throw new Error(`Validation failed: ${errors.join(', ')}`);
      }

      // First check if task exists at all
      const anyTask = await prisma.task.findFirst({
        where: { id: taskId }
      });
      console.log('Any task with this ID:', anyTask);

      // Get old task to compare
      const oldTask = await prisma.task.findFirst({
        where: { id: taskId, userId }
      });

      console.log('Found oldTask for user:', oldTask);

      if (!oldTask) {
        console.log('Task not found for user - throwing error');
        throw new Error('Task does not exist or you do not have permission to update');
      }

      // Filter updateData to only include valid fields
      const validUpdateData = {};
      const validFields = ['title', 'description', 'status', 'priority', 'deadline', 'groupId'];
      
      for (const [key, value] of Object.entries(updateData)) {
        if (validFields.includes(key)) {
          validUpdateData[key] = value;
        }
      }
      
      validUpdateData.updatedAt = new Date();

      const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: validUpdateData,
        include: {
          group: {
            select: {
              id: true,
              name: true
            }
          },
          reminders: {
            select: {
              id: true,
              remindAt: true,
              type: true,
              isSent: true
            }
          }
        }
      });

      // Create change history
      for (const [key, newValue] of Object.entries(updateData)) {
        const oldValue = oldTask[key];
        if (oldValue !== newValue) {
          await this.createTaskHistory(
            taskId,
            `UPDATE_${key.toUpperCase()}`,
            String(oldValue || ''),
            String(newValue || '')
          );
        }
      }

      return updatedTask;
    } catch (error) {
      console.error('Error updating task:', error);
      throw new Error(`Error when updating task: ${error.message}`);
    }
  }

  // Delete task
  async deleteTask(taskId, userId) {
    try {
      // Check if task exists and belongs to user
      const task = await prisma.task.findFirst({
        where: { id: taskId, userId }
      });

      if (!task) {
        throw new Error('Task does not exist or you do not have permission to delete');
      }

      // Delete related records in proper order
      // 1. Delete TaskHistory first
      await prisma.taskHistory.deleteMany({
        where: { taskId }
      });

      // 2. Delete Reminders (if any)
      await prisma.reminder.deleteMany({
        where: { taskId }
      });

      // 3. Delete Task after deleting related records
      await prisma.task.delete({
        where: { id: taskId }
      });
      
      return { message: 'Task deleted successfully', taskId };
    } catch (error) {
      console.error('Error deleting task:', error);
      throw new Error(`Error when deleting task: ${error.message}`);
    }
  }

  // Create task history
  async createTaskHistory(taskId, action, oldValue, newValue) {
    try {
      await prisma.taskHistory.create({
        data: {
          taskId,
          action,
          oldValue,
          newValue
        }
      });
    } catch (error) {
      console.error('Error creating task history:', error);
    }
  }

  // Get task history
  async getTaskHistory(taskId) {
    try {
      const history = await prisma.taskHistory.findMany({
        where: { taskId },
        orderBy: { changedAt: 'desc' }
      });
      return history;
    } catch (error) {
      console.error('Error getting task history:', error);
      throw new Error(`Error when getting task history: ${error.message}`);
    }
  }
}

module.exports = new TaskService();
