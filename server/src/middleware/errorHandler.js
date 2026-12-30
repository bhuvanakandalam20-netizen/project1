/**
 * Global Express error handling middleware.
 * Avoids leaking stack traces or secrets in production responses.
 */
export function notFoundHandler(req, res) {
  return res.status(404).json({
    error: `API route not found: ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND',
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || err.status || 500;
  const isProd = process.env.NODE_ENV === 'production';

  if (statusCode >= 500) {
    console.error('[PitchCraft Server Error]', {
      method: req.method,
      path: req.originalUrl,
      message: err.message,
      code: err.code,
    });
  }

  return res.status(statusCode).json({
    error:
      statusCode >= 500 && isProd
        ? 'An unexpected internal server error occurred.'
        : err.message || 'Internal server error.',
    code: err.code || (statusCode >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR'),
    ...(err.details ? { details: err.details } : {}),
  });
}
