const fs = require('fs');
const path = require('path');

const LOG_DIR = process.env.LOG_DIR || path.join(__dirname, '..', '..', 'logs');
fs.mkdirSync(LOG_DIR, { recursive: true });

const appLogFile = path.join(LOG_DIR, 'app.log');

function write(level, message) {
  const line = `[${new Date().toISOString()}] ${level.toUpperCase()} ${message}`;
  if (level === 'error') console.error(line);
  else console.log(line);
  fs.appendFile(appLogFile, line + '\n', () => {});
}

// Stream used by morgan for HTTP access logs (method, URL, status, time only:
// no request bodies, so passwords and tokens are never written).
const accessLogStream = fs.createWriteStream(path.join(LOG_DIR, 'access.log'), { flags: 'a' });
accessLogStream.on('error', (err) => console.error(`Access log unavailable: ${err.message}`));

module.exports = {
  info: (msg) => write('info', msg),
  warn: (msg) => write('warn', msg),
  error: (msg) => write('error', msg),
  accessLogStream,
};
