import { logger } from '../utils/logger.js';

export const notFoundHandler = (req, res) => {
  logger.warn('route_not_found', {
    method: req.method,
    path: req.route?.path || 'unmatched'
  });
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
};

export const errorHandler = (err, req, res, _next) => {
  logger.error('unhandled_error', {
    method: req.method,
    path: req.route?.path || 'unmatched',
    error: err?.name,
  });

  const statusCode = err.name === 'VersionError' ? 409 : err.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';

  res.status(statusCode).json({
    success: false,
    message: statusCode === 409 ? 'Record changed. Refresh and retry.' : isProd ? 'Internal server error' : err.message
  });
};
