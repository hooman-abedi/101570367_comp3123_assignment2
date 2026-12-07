const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');
const { removeFile } = require('./upload');

// Runs after express-validator chains. Returns 400 with per-field messages and
// cleans up any file multer already saved for this rejected request.
function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  if (req.file) removeFile(req.file.path);

  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return next(new AppError(400, errors[0].message, errors));
}

module.exports = validate;
