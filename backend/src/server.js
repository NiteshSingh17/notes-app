require('dotenv').config();
const app = require('./app');
const { initializeDatabase, closeDb } = require('./models/database');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3001;

const requiredEnvVars = ['OPENAI_API_KEY'];

const start = async () => {
  for (const key of requiredEnvVars) {
    if (!process.env[key] || process.env[key] === 'your_openai_api_key_here') {
      logger.warn(`${key} is not configured. Some features may not work.`);
    }
  }

  try {
    await initializeDatabase();
    const server = app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });

    const shutdown = (signal) => {
      logger.info(`${signal} received, shutting down gracefully`);
      server.close(() => {
        closeDb();
        logger.info('Server closed');
        process.exit(0);
      });
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 5000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start server', { error: error.message });
    process.exit(1);
  }
};

start();
