const ResponseUtil = require('../utils/response');

/**
 * Global Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Handle specific error types
  if (err.name === 'ValidationError') {
    return ResponseUtil.validationError(res, err.details);
  }

  if (err.name === 'UnauthorizedError') {
    return ResponseUtil.error(res, err.message, 401);
  }

  if (err.name === 'ForbiddenError') {
    return ResponseUtil.error(res, err.message, 403);
  }

  if (err.name === 'NotFoundError') {
    return ResponseUtil.error(res, err.message, 404);
  }

  // Handle Prisma errors
  if (err.code) {
    switch (err.code) {
      case 'P2002':
        return ResponseUtil.error(res, 'Database connection failed', 503);
      case 'P2025':
        return ResponseUtil.error(res, 'Record not found', 404);
      case 'P2003':
        return ResponseUtil.error(res, 'Foreign key constraint failed', 400);
      case 'P2002':
        return ResponseUtil.error(res, 'Unique constraint failed', 409);
      default:
        return ResponseUtil.error(res, 'Database error', 500, err.message);
    }
  }

  // Default error
  ResponseUtil.error(res, 'Internal Server Error', 500, process.env.NODE_ENV === 'development' ? err.message : null);
};

/**
 * 404 Handler Middleware
 */
const notFoundHandler = (req, res) => {
  ResponseUtil.error(res, `Route ${req.method} ${req.originalUrl} not found`, 404);
};

/**
 * Async Error Wrapper
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler
};
