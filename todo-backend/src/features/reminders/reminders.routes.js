const express = require('express');
const router = express.Router();
const RemindersController = require('./reminders.controller');
const { authenticateJWT } = require('../../middleware/jwt.middleware');

// Apply JWT auth to all protected reminder routes
router.use(authenticateJWT);

/**
 * @swagger
 * /reminders:
 *   post:
 *     summary: Create new reminder
 *     tags: [Reminders]
 *     security:
 *       - UserAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - taskId
 *               - type
 *               - reminderTime
 *               - message
 *             properties:
 *               taskId:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [h1, d1]
 *               reminderTime:
 *                 type: string
 *                 format: date-time
 *               message:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created successfully
 *       500:
 *         description: Server error
 */
router.post('/', RemindersController.createReminder);

/**
 * @swagger
 * /reminders:
 *   get:
 *     summary: Get all reminders of current user
 *     tags: [Reminders]
 *     security:
 *       - UserAuth: []
 *     responses:
 *       200:
 *         description: Retrieved successfully
 *       500:
 *         description: Server error
 */
router.get('/', RemindersController.getAllReminders);

/**
 * @swagger
 * /reminders/pending:
 *   get:
 *     summary: Get pending reminders (not yet sent)
 *     tags: [Reminders]
 *     security:
 *       - UserAuth: []
 *     responses:
 *       200:
 *         description: Retrieved successfully
 */
router.get('/pending', RemindersController.getPendingReminders);

/**
 * @swagger
 * /reminders/tasks/{taskId}:
 *   get:
 *     summary: Get reminders of a specific task
 *     tags: [Reminders]
 *     security:
 *       - UserAuth: []
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Retrieved successfully
 *       500:
 *         description: Server error
 */
router.get('/tasks/:taskId', RemindersController.getRemindersByTask);

/**
 * @swagger
 * /reminders/{id}:
 *   put:
 *     summary: Update reminder
 *     tags: [Reminders]
 *     security:
 *       - UserAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Updated successfully
 *       404:
 *         description: Reminder not found
 *       500:
 *         description: Server error
 */
router.put('/:id', RemindersController.updateReminder);

/**
 * @swagger
 * /reminders/{id}/sent:
 *   put:
 *     summary: Mark reminder as sent
 *     tags: [Reminders]
 *     security:
 *       - UserAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Updated successfully
 */
router.put('/:id/sent', RemindersController.markReminderAsSent);

/**
 * @swagger
 * /reminders/{id}:
 *   delete:
 *     summary: Delete reminder
 *     tags: [Reminders]
 *     security:
 *       - UserAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Deleted successfully
 */
router.delete('/:id', RemindersController.deleteReminder);

module.exports = router;
