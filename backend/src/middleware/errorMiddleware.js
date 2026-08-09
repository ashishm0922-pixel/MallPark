// src/middleware/errorMiddleware.js
// ----------------------------------------------------------------------------
// notFound + errorHandler, updated to the standard error envelope (§29):
//   { success: false, error: { code, message }, requestId }
// `code` is a stable, machine-readable string (e.g. PARKING_SLOT_UNAVAILABLE)
// that the frontend can branch on without parsing the human-readable message.
// A controller can throw `new AppError('PARKING_SLOT_UNAVAILABLE', 'message', 400)`
// (see src/domain/AppError.js) to set a specific code; anything else falls
// back to a generic code derived from the HTTP status.

const AppError = require('../domain/AppError');

function notFound(req, res, next) {
  next(new AppError('NOT_FOUND', `Route not found - ${req.method} ${req.originalUrl}`, 404));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Something went wrong';
  let code = err.code || 'INTERNAL_ERROR';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }
  if (err.code === 11000 && !(err instanceof AppError)) {
    statusCode = 400;
    code = 'DUPLICATE_KEY';
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `${field} already exists`;
  }
  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `Invalid ${err.path}: ${err.value}`;
  }
  if (statusCode === 500 && code === 'INTERNAL_ERROR') {
    // Generic fallback codes by status, so even an unanticipated error still
    // gives the frontend something stable to branch on.
    code = { 400: 'BAD_REQUEST', 401: 'UNAUTHORIZED', 403: 'FORBIDDEN', 404: 'NOT_FOUND' }[statusCode] || 'INTERNAL_ERROR';
  }

  // eslint-disable-next-line no-console
  console.error(JSON.stringify({ requestId: req.requestId, level: 'error', code, message, stack: process.env.NODE_ENV === 'production' ? undefined : err.stack }));

  res.status(statusCode).json({
    success: false,
    error: { code, message },
    requestId: req.requestId,
  });
}

module.exports = { notFound, errorHandler };
