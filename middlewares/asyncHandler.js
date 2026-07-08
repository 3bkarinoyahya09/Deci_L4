// Wraps async route handlers/controllers so we don't need try/catch in every one.
// Any rejected promise (thrown error) is forwarded to next(), which triggers
// the central error handler in middlewares/errorHandler.js
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
