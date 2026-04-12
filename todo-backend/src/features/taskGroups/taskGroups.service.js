const prisma = require('../../config/prisma');

class TaskGroupService {
  async createTaskGroup(taskGroupData) {
    try {
      const { name, description, color, userId } = taskGroupData;
      
      const taskGroup = await prisma.taskGroup.create({
        data: {
          name: name.trim(),
          description: description?.trim() || null,
          color: color || '#6366f1',
          userId
        }
      });

      return taskGroup;
    } catch (error) {
      console.error('Error creating task group:', error);
      throw new Error(`Error when creating task group: ${error.message}`);
    }
  }

  async getTaskGroupsByUserId(userId) {
    try {
      const taskGroups = await prisma.taskGroup.findMany({
        where: { userId },
        include: {
          _count: {
            select: {
              tasks: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return taskGroups;
    } catch (error) {
      console.error('Error getting task groups:', error);
      throw new Error(`Error when getting task groups: ${error.message}`);
    }
  }

  async updateTaskGroup(id, taskGroupData, userId) {
    try {
      const existingGroup = await prisma.taskGroup.findFirst({
        where: { id, userId }
      });

      if (!existingGroup) {
        throw new Error('Task group does not exist or you do not have permission to update');
      }

      const { name, description, color } = taskGroupData;
      const updatedTaskGroup = await prisma.taskGroup.update({
        where: { id },
        data: {
          name: name.trim(),
          description: description?.trim() || null,
          color: color || existingGroup.color
        }
      });

      return updatedTaskGroup;
    } catch (error) {
      console.error('Error updating task group:', error);
      throw new Error(`Error when updating task group: ${error.message}`);
    }
  }

  async deleteTaskGroup(id, userId) {
    try {
      const taskGroup = await prisma.taskGroup.findFirst({
        where: { id, userId }
      });

      if (!taskGroup) {
        throw new Error('Task group does not exist or you do not have permission to delete');
      }

      await prisma.taskGroup.delete({
        where: { id }
      });
      
      return { message: 'Task group deleted successfully', id };
    } catch (error) {
      console.error('Error deleting task group:', error);
      throw new Error(`Error when deleting task group: ${error.message}`);
    }
  }
}

module.exports = new TaskGroupService();
