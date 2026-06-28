// utils/asyncHandler.js
//
// Express does not automatically catch errors thrown inside async functions.
// Without this wrapper, every controller would need its own try/catch block
// that calls next(err) manually.
//
// asyncHandler wraps a controller function and forwards any rejected promise
// (i.e. any thrown error) straight to Express's next(), which sends it to our
// central error handler in middleware/errorHandler.js.
//
// Usage:
//   exports.getPatient = asyncHandler(async (req, res, next) => { ... });

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;