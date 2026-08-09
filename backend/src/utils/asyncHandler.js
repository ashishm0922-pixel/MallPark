// utils/asyncHandler.js
// ----------------------------------------------------------------------------
// Wraps an async controller function so any thrown error / rejected promise
// is forwarded to next(err) automatically, instead of every single
// controller needing its own try/catch block. Keeps controllers focused on
// the actual logic (this is plain JS, not a new dependency).

function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
