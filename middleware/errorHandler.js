const AppError = require('../utils/AppError');

/**
 * Centralized error-handling middleware.
 *
 * Express recognises this as an error handler because it has
 * four parameters (err, req, res, next).
 *
 * Strategy:
 *  1. Normalise known Mongoose / JWT errors into AppError instances.
 *  2. Send a structured JSON response.
 *  3. In development, include the stack trace for debugging.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = { ...err, message: err.message };

  // ── Mongoose: bad ObjectId ──────────────────────────────────
  if (err.name === 'CastError') {
    error = new AppError(`Resource not found with id: ${err.value}`, 404);
  }

  // ── Mongoose: duplicate key ─────────────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue).join(', ');
    error = new AppError(`Duplicate value for field: ${field}`, 400);
  }

  // ── Mongoose: validation error ──────────────────────────────
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = new AppError(messages.join('. '), 400);
  }

  // ── JWT errors ──────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token. Please log in again.', 401);
  }
  if (err.name === 'TokenExpiredError') {
    error = new AppError('Token expired. Please log in again.', 401);
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  // Log unexpected errors for monitoring.
  if (statusCode === 500) {
    console.error('🔥 Unexpected Error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
