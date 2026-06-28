// middleware/errorHandler.js
//
// The ONE place that turns any error - expected (AppError) or unexpected
// (a bug, a bad Mongo query, a dropped connection) - into the same
// consistent JSON response shape.
//
// Must be registered in server.js AFTER every other middleware/route,
// including notFound. Express recognizes this as an error handler because
// it takes 4 arguments (err, req, res, next).

const AppError = require('../utils/AppError');

function errorHandler(err, req, res, next) {
  let error = err;

  // Log the full error server-side while developing. In production you'd
  // wire this to a real logger instead of console.error.
  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  // --- Translate known Mongoose/Mongo error types into our AppError shape ---

  // Invalid ObjectId format passed to findById/findByIdAndUpdate/etc.
  // (Most controllers already guard against this manually, but this catches
  // any path that doesn't.)
  if (error.name === 'CastError') {
    error = new AppError(`Invalid value for field '${error.path}': ${error.value}`, 400);
  }

  // Mongoose schema validation failed (required field missing, enum
  // mismatch, regex mismatch, custom validator failed, etc.)
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((val) => val.message);
    error = new AppError(messages.join('. '), 400);
  }

  // Duplicate value on a field with a `unique` index (e.g. an email that's
  // already in use).
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0];
    const value = field ? error.keyValue[field] : 'value';
    error = new AppError(`Duplicate value: '${value}' for field '${field}' already exists`, 409);
  }

  const statusCode = error.statusCode || 500;
  const status = error.status || 'error';
  const message = error.isOperational
    ? error.message
    : 'Something went wrong on the server';

  res.status(statusCode).json({
    success: false,
    status,
    message,
  });
}

module.exports = errorHandler;
