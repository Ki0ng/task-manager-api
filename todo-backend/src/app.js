const express = require('express');
const cors = require('cors');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes/index');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');
const ReminderCronService = require('./services/reminderCron.service');
const app = express();

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'TODO Backend API',
      version: '1.0.0',
      description: 'Hệ thống quản lý công việc cá nhân',
    },
    servers: [
      {
        url: 'http://localhost:5000/api/v1',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        UserAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-User-ID',
          description: 'User authentication header'
        }
      }
    },
    security: [
      {
        UserAuth: []
      }
    ]
  },
  apis: ['./src/features/**/*.routes.js'],
};

const specs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl} - ${new Date().toISOString()}`);
  next();
});

app.use('/api/v1', routes);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Initialize and start reminder cron job
const reminderCronService = new ReminderCronService();
reminderCronService.start();

// Set the cron service instance in admin controller
const RemindersAdminController = require('./features/reminders/reminders.admin.controller');
RemindersAdminController.setCronService(reminderCronService);

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down gracefully...');
  reminderCronService.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Shutting down gracefully...');
  reminderCronService.stop();
  process.exit(0);
});

module.exports = app;