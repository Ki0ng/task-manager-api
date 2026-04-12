const express = require('express');
const cors = require('cors');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes/index');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');
const ReminderCronService = require('./services/reminderCron.service');
const app = express();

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

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:5173', 'http://localhost:3000'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl} - ${new Date().toISOString()}`);
  next();
});

app.use('/api/v1', routes);

app.use(notFoundHandler);

app.use(errorHandler);

const reminderCronService = new ReminderCronService();
reminderCronService.start();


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