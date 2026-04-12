const ResponseUtil = require('../../utils/response');
const prisma = require('../../config/prisma');

class NotificationsController {

  static async getNotifications(req, res) {
    try {
      const userId = req.userId;
      const notifications = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
      
      ResponseUtil.success(res, notifications, 'Notifications retrieved successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot retrieve notifications', 500, error.message);
      }
    }
  }

  static async markAsRead(req, res) {
    try {
      const userId = req.userId;
      const notificationId = req.params.id;
      
      const notification = await prisma.notification.findFirst({
        where: { 
          id: notificationId,
          userId
        }
      });

      if (!notification) {
        return ResponseUtil.error(res, 'Notification not found', 404);
      }

      await prisma.notification.update({
        where: { id: notificationId },
        data: { isRead: true }
      });

      ResponseUtil.success(res, { message: 'Notification marked as read' }, 'Notification updated successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot update notification', 500, error.message);
      }
    }
  }

  static async markAllAsRead(req, res) {
    try {
      const userId = req.userId;
      
      await prisma.notification.updateMany({
        where: { 
          userId,
          isRead: false
        },
        data: { isRead: true }
      });

      ResponseUtil.success(res, { message: 'All notifications marked as read' }, 'Notifications updated successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot update notifications', 500, error.message);
      }
    }
  }

  static async deleteNotification(req, res) {
    try {
      const userId = req.userId;
      const notificationId = req.params.id;
      
      const notification = await prisma.notification.findFirst({
        where: { 
          id: notificationId,
          userId
        }
      });

      if (!notification) {
        return ResponseUtil.error(res, 'Notification not found', 404);
      }

      await prisma.notification.delete({
        where: { id: notificationId }
      });

      ResponseUtil.success(res, { message: 'Notification deleted' }, 'Notification deleted successfully');
    } catch (error) {
      if (error.message.includes('Token')) {
        ResponseUtil.error(res, error.message, 401);
      } else {
        ResponseUtil.error(res, 'Cannot delete notification', 500, error.message);
      }
    }
  }
}

module.exports = NotificationsController;
