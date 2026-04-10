const express = require('express');
const router = express.Router();
const RemindersController = require('./reminders.controller');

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
 *             properties:
 *               taskId:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [h1, d1]
 *     responses:
 *       201:
 *         description: Created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 taskId:
 *                   type: string
 *                 remindAt:
 *                   type: string
 *                   format: date-time
 *                 type:
 *                   type: string
 *                 isSent:
 *                   type: boolean
 *       500:
 *         description: Server error
 */
router.post('/', RemindersController.createReminder);

/**
 * @swagger
 * /reminders:
 *   get:
 *     summary: Get all reminders
 *     tags: [Reminders]
 *     security:
 *       - UserAuth: []
 *     responses:
 *       200:
 *         description: Retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   taskId:
 *                     type: string
 *                   task:
 *                     $ref: '#/components/schemas/Task'
 *                   remindAt:
 *                     type: string
 *                     format: date-time
 *                   type:
 *                     type: string
 *                   isSent:
 *                     type: boolean
 *       500:
 *         description: Server error
 */
router.get('/', RemindersController.getAllReminders);

/**
 * @swagger
 * /tasks/{taskId}/reminders:
 *   get:
 *     summary: Get reminders of task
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
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   taskId:
 *                     type: string
 *                   remindAt:
 *                     type: string
 *                     format: date-time
 *                   type:
 *                     type: string
 *                   isSent:
 *                     type: boolean
 *       500:
 *         description: Server error
 */
router.get('/tasks/:taskId/reminders', RemindersController.getRemindersByTask);

/**
 * @swagger
 * /reminders/pending:
 *   get:
 *     summary: Get reminders to be sent (for cron job)
 *     tags: [Reminders]
 *     security:
 *       - UserAuth: []
 *     responses:
 *       200:
 *         description: Retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   taskId:
 *                     type: string
 *                   task:
 *                     $ref: '#/components/schemas/Task'
 *                   remindAt:
 *                     type: string
 *                     format: date-time
 *                   type:
 *                     type: string
 *                   isSent:
 *                     type: boolean
 *       500:
 *         description: Server error
 */
router.get('/pending', RemindersController.getPendingReminders);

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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       500:
 *         description: Server error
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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       500:
 *         description: Server error
 */
router.delete('/:id', RemindersController.deleteReminder);

// Admin routes for cron job management
const RemindersAdminController = require('./reminders.admin.controller');

/**
 * @swagger
 * /reminders/admin/cron-status:
 *   get:
 *     summary: Get cron job status
 *     tags: [Reminders]
 *     responses:
 *       200:
 *         description: Cron status retrieved successfully
 */
router.get('/admin/cron-status', RemindersAdminController.getCronStatus);

/**
 * @swagger
 * /reminders/admin/trigger-check:
 *   post:
 *     summary: Manual trigger reminder check
 *     tags: [Reminders]
 *     responses:
 *       200:
 *         description: Reminder check triggered successfully
 */
router.post('/admin/trigger-check', RemindersAdminController.triggerReminderCheck);

module.exports = router;
