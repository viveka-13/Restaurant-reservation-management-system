const AppError = require('../utils/AppError');

/**
 * Middleware to restrict access to admin users only.
 * Must be used AFTER the `protect` middleware so `req.user` is populated.
 */
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    next(new AppError('Not authorized as an admin', 403));
  }
};

module.exports = { admin };
