require('dotenv').config();

const app = require('./app');
const { connectDB } = require('./config/db');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 8080;

if (!process.env.JWT_SECRET) {
  logger.error('JWT_SECRET is not set. Copy .env.example to .env and set a value.');
  process.exit(1);
}

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      logger.info(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    logger.error(`Failed to connect to MongoDB: ${err.message}`);
    process.exit(1);
  });
