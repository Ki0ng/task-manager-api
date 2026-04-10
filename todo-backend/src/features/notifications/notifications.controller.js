const ResponseUtil = require('../../utils/response');
const prisma = require('../../config/prisma');

class NotificationsController {
  // Helper function to extract userId from JWT token
  static getUserIdFromToken(req) {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      
      if (!token) {
        throw new Error('Missing authentication token');
      }

      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return decoded.userId;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  // Get all notifications for user
  static async getNotifications(req, res) {
    try {
      const userId = NotificationsController.getUserIdFromToken(req);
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

  // Mark notification as read
  static async markAsRead(req, res) {
    try {
      const userId = NotificationsController.getUserIdFromToken(req);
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

  // Mark all notifications as read
  static async markAllAsRead(req, res) {
    try {
      const userId = NotificationsController.getUserIdFromToken(req);
      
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

  // Delete notification
  static async deleteNotification(req, res) {
    try {
      const userId = NotificationsController.getUserIdFromToken(req);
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
