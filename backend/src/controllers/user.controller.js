const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

// POST /api/v1/user/signup -> 201
async function signup(req, res, next) {
  try {
    const { username, email, password } = req.body;

    const existing = await User.findOne({ $or: [{ username }, { email }] });
    if (existing) {
      const field = existing.username === username ? 'username' : 'email';
      throw new AppError(409, `A user with this ${field} already exists.`);
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, password: hashed });
    logger.info(`New user signed up: ${user.username}`);

    res.status(201).json({ message: 'User created successfully.', user_id: user._id });
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/user/login -> 200 { jwt_token }
// Body: { username | email, password }. Either field may contain a username or an email.
async function login(req, res, next) {
  try {
    const identifier = String(req.body.username || req.body.email).trim();
    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier.toLowerCase() }],
    }).select('+password');

    const ok = user && (await bcrypt.compare(req.body.password, user.password));
    if (!ok) throw new AppError(401, 'Invalid username/email or password.');

    const token = jwt.sign({ sub: String(user._id), username: user.username }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    });
    logger.info(`User logged in: ${user.username}`);

    res.status(200).json({
      message: 'Login successful.',
      jwt_token: token,
      user: { user_id: user._id, username: user.username, email: user.email },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { signup, login };
