const express = require('express');
const router = express.Router();

const authRoutes = require('../features/auth/auth.routes');
const tasksRoutes = require('../features/tasks/tasks.routes');
const taskGroupsRoutes = require('../features/taskGroups/taskGroups.routes');
const remindersRoutes = require('../features/reminders/reminders.routes');
const notificationsRoutes = require('../features/notifications/notifications.routes');

router.get('/test', (req, res) => {
  const ResponseUtil = require('../utils/response');
  ResponseUtil.success(res, { message: 'Test route working!' }, 'API is running');
});

router.use('/auth', authRoutes);
router.use('/tasks', tasksRoutes);
router.use('/task-groups', taskGroupsRoutes);
router.use('/reminders', remindersRoutes);
router.use('/notifications', notificationsRoutes);

module.exports = router;
