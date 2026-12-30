import rateLimit from 'express-rate-limit';

/**
 * General API rate limiter across all /api routes.
 */
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP. Please try again shortly.',
    code: 'RATE_LIMITED',
  },
});

/**
 * Stricter rate limiter for expensive AI generation endpoints.
 * 10 requests per 15 minutes per IP (and user-scoped when authenticated).
 */
export const generationRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip || 'anonymous',
  message: {
    error:
      'AI generation rate limit reached (10 requests per 15 minutes). Please wait before generating another plan.',
    code: 'GENERATION_RATE_LIMITED',
  },
});
