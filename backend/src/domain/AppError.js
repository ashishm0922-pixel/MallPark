// src/domain/AppError.js
// ----------------------------------------------------------------------------
// A thrown error that carries a stable machine-readable `code` and the HTTP
// `statusCode` it should map to, instead of controllers setting
// `res.status(...)` and throwing a plain Error separately (the pattern the
// earlier phase used). errorMiddleware.js reads `.code`/`.statusCode` off
// any thrown error when present.
//
// Usage: throw new AppError('PARKING_SLOT_UNAVAILABLE', 'No suitable parking slot available', 400);

class AppError extends Error {
  constructor(code, message, statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
