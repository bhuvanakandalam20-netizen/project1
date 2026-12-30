import { Router } from 'express';
import { isGeminiConfigured, isDemoModeEnabled, GEMINI_MODEL } from '../config/gemini.js';
import { isSupabaseConfigured } from '../config/supabase.js';

const router = Router();

router.get('/', (_req, res) => {
  const mode = !isGeminiConfigured && isDemoModeEnabled ? 'demo' : 'production';
  return res.json({
    status: 'ok',
    mode,
    geminiConfigured: isGeminiConfigured,
    supabaseConfigured: isSupabaseConfigured,
    model: mode === 'demo' ? 'demo-fallback' : GEMINI_MODEL,
    timestamp: new Date().toISOString(),
  });
});

export default router;
