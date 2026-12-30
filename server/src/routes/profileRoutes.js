import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { updateProfileSchema } from '../validators/planSchemas.js';

const router = Router();

/**
 * GET /api/profile
 * Fetches the authenticated user's profile (auto-creates if trigger hasn't fired yet).
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user.id;
    let { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, default_currency, theme_preference, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      const insertResult = await supabaseAdmin
        .from('profiles')
        .insert({
          id: userId,
          full_name: req.user.user_metadata?.full_name || '',
          default_currency: 'INR',
          theme_preference: 'dark',
        })
        .select('id, full_name, default_currency, theme_preference, created_at, updated_at')
        .single();

      if (insertResult.error) throw insertResult.error;
      data = insertResult.data;
    }

    return res.json({
      profile: {
        ...data,
        email: req.user.email,
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/profile
 * Updates mutable user profile preferences.
 */
router.patch('/', async (req, res, next) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid profile update payload.',
        code: 'VALIDATION_ERROR',
        details: parsed.error.flatten(),
      });
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(parsed.data)
      .eq('id', req.user.id)
      .select('id, full_name, default_currency, theme_preference, created_at, updated_at')
      .single();

    if (error) throw error;

    return res.json({
      profile: {
        ...data,
        email: req.user.email,
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
