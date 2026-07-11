/**
 * Custom application error class.
 *
 * Extends the native Error with an HTTP status code and an
 * `isOperational` flag so the centralized error handler can
 * distinguish expected errors (validation, not-found, conflict)
 * from unexpected crashes.
 */
class AppError extends Error {
  /**
   * @param {string} message  - Human-readable error message.
   * @param {number} statusCode - HTTP status code (default 500).
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    // Capture stack trace, excluding the constructor call itself.
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
