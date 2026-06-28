// middleware/notFound.js
//
// Runs when a request doesn't match any route we defined (e.g. a typo in the URL).
// Must be registered in server.js AFTER all the /api/... routers.

const AppError = require('../utils/AppError');

function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

module.exports = notFound;