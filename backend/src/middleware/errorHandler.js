const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  const status = err.status || err.statusCode || 500;

  if (err.status === 429 || err.code === 'rate_limit_exceeded') {
    return res.status(429).json({
      error: {
        message: 'Rate limit exceeded. Please try again later.',
        status: 429,
      },
    });
  }

  if (err.status === 401 || err.code === 'invalid_api_key') {
    return res.status(503).json({
      error: {
        message: 'AI service configuration error. Check API key.',
        status: 503,
      },
    });
  }

  if (status >= 500) {
    logger.error('Unhandled error', { error: err.message, status, path: req.path });
    return res.status(status).json({
      error: {
        message: 'Internal Server Error',
        status,
      },
    });
  }

  res.status(status).json({
    error: {
      message: err.message || 'Internal Server Error',
      status,
    },
  });
};

const notFound = (req, res) => {
  res.status(404).json({
    error: {
      message: 'Not Found',
      status: 404
    }
  });
};

module.exports = { errorHandler, notFound };
