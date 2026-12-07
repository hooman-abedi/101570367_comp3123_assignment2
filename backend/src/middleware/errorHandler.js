const multer = require('multer');
const logger = require('../utils/logger');
const { removeFile } = require('./upload');

function notFound(req, res) {
  res.status(404).json({ status: false, message: `Route not found: ${req.method} ${req.path}` });
}

// Centralised JSON error handler: always { status: false, message, errors? }
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (req.file) removeFile(req.file.path);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors && Array.isArray(err.errors) ? err.errors : undefined;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Image is too large. Maximum size is ${process.env.MAX_UPLOAD_MB || 2} MB.`
        : err.code === 'LIMIT_UNEXPECTED_FILE'
          ? 'Unexpected file field. Use the "profile_picture" field for the image.'
          : 'File upload error.';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid id format.';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    message = errors[0]?.message || 'Validation failed.';
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {}).filter((k) => k !== 'owner')[0] || 'field';
    message = `A record with this ${field} already exists.`;
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON in request body.';
  }

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} -> ${err.stack || err.message}`);
    message = 'Internal server error. Please try again later.';
  } else {
    logger.warn(`${req.method} ${req.originalUrl} -> ${statusCode} ${message}`);
  }

  const body = { status: false, message };
  if (errors) body.errors = errors;
  res.status(statusCode).json(body);
}

module.exports = { errorHandler, notFound };
