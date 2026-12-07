const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const userRoutes = require('./routes/user.routes');
const employeeRoutes = require('./routes/employee.routes');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { dbStatus } = require('./config/db');
const { UPLOAD_DIR } = require('./middleware/upload');
const logger = require('./utils/logger');

const app = express();

// Behind Docker / a reverse proxy, trust the first hop so rate limiting sees real IPs
app.set('trust proxy', 1);

// ---------- Security headers ----------
// crossOriginResourcePolicy must allow cross-origin so the React app (another origin)
// can display images served from /uploads.
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// ---------- CORS: only the configured frontend origin(s), never "*" ----------
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (Postman, curl, health checks) which send no Origin header
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ---------- Logging (method, URL, status, response time: no bodies or headers) ----------
app.use(morgan('combined', { stream: logger.accessLogStream }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// ---------- Static profile pictures ----------
app.use(
  '/uploads',
  express.static(UPLOAD_DIR, {
    dotfiles: 'deny',
    index: false,
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  })
);

// ---------- Health check ----------
app.get('/health', (req, res) => {
  const db = dbStatus();
  res.status(db === 'connected' ? 200 : 503).json({
    status: db === 'connected' ? 'ok' : 'degraded',
    db,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ---------- API ----------
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
