const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { signup, login } = require('../controllers/user.controller');

const router = express.Router();

// Protects login/signup from brute force. Returns JSON 429 the frontend can display.
const authLimiter = rateLimit({
  windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MIN || 15) * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT_MAX || 10),
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res, next, options) =>
    res.status(429).json({
      status: false,
      message: `Too many attempts. Please wait ${Math.ceil(options.windowMs / 60000)} minutes and try again.`,
    }),
});

// Same rules are enforced on the React signup form
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;

router.post(
  '/signup',
  authLimiter,
  [
    body('username')
      .isString().withMessage('Username is required.')
      .trim()
      .matches(/^[A-Za-z0-9_]{3,30}$/)
      .withMessage('Username must be 3-30 characters: letters, numbers or underscore.'),
    body('email').isString().trim().isEmail().withMessage('A valid email is required.').normalizeEmail({ gmail_remove_dots: false }),
    body('password')
      .isString().withMessage('Password is required.')
      .matches(PASSWORD_RULE)
      .withMessage('Password must be 8-64 characters and include at least one letter and one number.'),
  ],
  validate,
  signup
);

router.post(
  '/login',
  authLimiter,
  [
    body('password').isString().notEmpty().withMessage('Password is required.'),
    body().custom((value) => {
      const id = (value || {}).username || (value || {}).email;
      if (typeof id !== 'string' || !id.trim()) throw new Error('Username or email is required.');
      if (id.length > 100) throw new Error('Username or email is too long.');
      return true;
    }),
  ],
  validate,
  login
);

module.exports = router;
