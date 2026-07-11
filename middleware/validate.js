const AppError = require('../utils/AppError');

/**
 * Basic validation middleware to ensure required fields are present in req.body.
 * 
 * @param {string[]} requiredFields - Array of field names that must be present.
 */
const validate = (requiredFields) => {
  return (req, res, next) => {
    const missingFields = requiredFields.filter((field) => !req.body[field]);

    if (missingFields.length > 0) {
      return next(
        new AppError(`Please provide all required fields: ${missingFields.join(', ')}`, 400)
      );
    }
    next();
  };
};

module.exports = validate;
