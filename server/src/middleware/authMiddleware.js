import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';

/**
 * Express middleware verifying Supabase Bearer JWT.
 * Attaches req.user on success, returns 401/503 otherwise.
 */
export async function requireAuth(req, res, next) {
  try {
    if (!isSupabaseConfigured || !supabaseAdmin) {
      return res.status(503).json({
        error: 'Authentication service is not configured on the server.',
        code: 'SUPABASE_NOT_CONFIGURED',
      });
    }

    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Missing or malformed Authorization Bearer token.',
        code: 'UNAUTHORIZED',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        error: 'Authentication token is empty.',
        code: 'UNAUTHORIZED',
      });
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({
        error: 'Invalid or expired authentication token.',
        code: 'INVALID_TOKEN',
      });
    }

    req.user = data.user;
    req.accessToken = token;
    return next();
  } catch (err) {
    return next(err);
  }
}
