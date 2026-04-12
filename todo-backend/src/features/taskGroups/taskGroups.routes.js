const express = require('express');
const router = express.Router();
const TaskGroupsController = require('./taskGroups.controller');
const { authenticateJWT } = require('../../middleware/jwt.middleware');

// Apply JWT auth to all task-group routes
router.use(authenticateJWT);

/**
 * @swagger
 * /task-groups:
 *   post:
 *     summary: Create new task group
 *     tags: [TaskGroups]
 *     security:
 *       - UserAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskGroup'
 *       500:
 *         description: Server error
 */
router.post('/', TaskGroupsController.createTaskGroup);

/**
 * @swagger
 * /task-groups:
 *   get:
 *     summary: Get all task groups of user
 *     tags: [TaskGroups]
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
 *                 $ref: '#/components/schemas/TaskGroup'
 *       500:
 *         description: Server error
 */
router.get('/', TaskGroupsController.getTaskGroups);

/**
 * @swagger
 * /task-groups/{id}:
 *   put:
 *     summary: Update task group
 *     tags: [TaskGroups]
 *     security:
 *       - UserAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TaskGroup'
 *       500:
 *         description: Server error
 */
router.put('/:id', TaskGroupsController.updateTaskGroup);

/**
 * @swagger
 * /task-groups/{id}:
 *   delete:
 *     summary: Delete task group
 *     tags: [TaskGroups]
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
router.delete('/:id', TaskGroupsController.deleteTaskGroup);

module.exports = router;
