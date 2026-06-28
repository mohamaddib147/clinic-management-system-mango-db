// utils/AppError.js
//
// A custom Error class for errors we throw on purpose (e.g. "patient not found").
// We attach an HTTP status code to every error so the central error handler
// (middleware/errorHandler.js) always knows what status to send back.
//
// Usage in a controller:
//   if (!patient) return next(new AppError('Patient not found', 404));

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    // isOperational marks this as an error we anticipated and handled on purpose,
    // as opposed to a genuine bug/crash. Useful if you later want to log only
    // unexpected errors to an external service.
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;