const multer = require('multer');

// 404 handler for unmatched routes
function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Centralized error handler (must have 4 args to be recognized by Express).
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Duplicate key (e.g. email already exists) from MongoDB
  if (err && err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate value', fields: err.keyValue });
  }

  // Mongoose validation error
  if (err && err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }

  // Invalid ObjectId in a route param or query (e.g. /categories/not-an-id)
  if (err && err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }

  // Multer upload error (e.g. file too large, unexpected field)
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (max 2 MB)' : err.message;
    return res.status(400).json({ message });
  }

  console.error(err.stack || err);
  const status = err.status || 500;
  return res.status(status).json({ message: err.message || 'Internal Server Error' });
}

module.exports = { notFound, errorHandler };
