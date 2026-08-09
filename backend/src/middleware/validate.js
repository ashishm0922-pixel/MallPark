// middleware/validate.js
// ----------------------------------------------------------------------------
// Runs after an express-validator check chain (see routes/*.js) and turns any
// collected validation errors into the API's standard error envelope instead
// of each route needing to call validationResult() itself.

const { validationResult } = require('express-validator');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    const message = errors.array().map((e) => e.msg).join(', ');
    return next(new Error(message));
  }
  next();
}

module.exports = validate;
