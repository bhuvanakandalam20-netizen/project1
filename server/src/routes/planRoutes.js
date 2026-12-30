import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { generationRateLimiter } from '../middleware/rateLimiter.js';
import {
  createPlanInputSchema,
  updatePlanMetadataSchema,
  updatePitchDeckSchema,
  INDUSTRIES,
} from '../validators/planSchemas.js';
import { generateBusinessPlan, regeneratePitchDeck } from '../services/geminiService.js';

const router = Router();

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validatePlanId(req, res, next) {
  if (!UUID_REGEX.test(req.params.id)) {
    return res.status(400).json({
      error: 'Invalid plan ID format.',
      code: 'INVALID_ID',
    });
  }
  return next();
}

/**
 * GET /api/plans
 * List authenticated user's startup plans with optional search, industry filter, and sorting.
 */
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const search = String(req.query.search || '').trim();
    const industry = String(req.query.industry || '').trim();
    const sort = String(req.query.sort || 'newest').trim();

    let query = supabaseAdmin
      .from('startup_plans')
      .select(
        'id, title, idea_description, industry, target_location, currency, target_user_type, estimated_initial_budget, generation_mode, feasibility_score, status, created_at, updated_at, pitch_decks(id, deck_title)'
      )
      .eq('user_id', userId);

    if (industry && industry !== 'All' && INDUSTRIES.includes(industry)) {
      query = query.eq('industry', industry);
    }

    if (search) {
      // Escape PostgREST ilike wildcards minimally
      const safeSearch = search.replace(/[%_]/g, '').replace(/,/g, ' ');
      if (safeSearch) {
        query = query.or(
          `title.ilike.%${safeSearch}%,idea_description.ilike.%${safeSearch}%,problem_statement.ilike.%${safeSearch}%`
        );
      }
    }

    switch (sort) {
      case 'oldest':
        query = query.order('created_at', { ascending: true });
        break;
      case 'score_desc':
        query = query.order('feasibility_score', { ascending: false, nullsFirst: false });
        break;
      case 'score_asc':
        query = query.order('feasibility_score', { ascending: true, nullsFirst: false });
        break;
      case 'title_asc':
        query = query.order('title', { ascending: true });
        break;
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    const { data, error } = await query;
    if (error) throw error;

    const plans = (data || []).map((row) => ({
      ...row,
      has_pitch_deck: Array.isArray(row.pitch_decks)
        ? row.pitch_decks.length > 0
        : Boolean(row.pitch_decks),
    }));

    return res.json({ plans });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/plans/generate
 * Validates input -> calls Gemini (with 1 auto-retry) -> saves startup_plans, pitch_decks, generation_logs.
 */
router.post('/generate', generationRateLimiter, async (req, res, next) => {
  const userId = req.user.id;
  let createdPlanId = null;

  try {
    const parsed = createPlanInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please check your startup idea form inputs.',
        code: 'VALIDATION_ERROR',
        details: parsed.error.flatten(),
      });
    }

    const input = parsed.data;

    // 1. Create initial draft/generating plan row
    const { data: draftPlan, error: insertError } = await supabaseAdmin
      .from('startup_plans')
      .insert({
        user_id: userId,
        title: input.title,
        idea_description: input.ideaDescription,
        problem_statement: input.problemStatement,
        industry: input.industry,
        target_location: input.targetLocation,
        currency: input.currency,
        target_user_type: input.targetUserType,
        estimated_initial_budget: input.estimatedInitialBudget,
        additional_context: input.additionalContext || '',
        generation_mode: input.generationMode,
        status: 'generating',
      })
      .select('id')
      .single();

    if (insertError) throw insertError;
    createdPlanId = draftPlan.id;

    // 2. Call Gemini AI service (or explicit demo fallback if enabled & key unset)
    const result = await generateBusinessPlan(input);
    const { pitchDeck, ...analysisOnly } = result.data;
    const feasibilityScore = Math.max(
      0,
      Math.min(100, Math.round(analysisOnly.analyzer.feasibilityScore))
    );

    // 3. Persist completed business plan
    const { data: updatedPlan, error: updateError } = await supabaseAdmin
      .from('startup_plans')
      .update({
        feasibility_score: feasibilityScore,
        status: 'completed',
        analysis_json: {
          ...analysisOnly,
          _meta: {
            modelUsed: result.modelUsed,
            isDemo: result.isDemo,
            generatedAt: new Date().toISOString(),
          },
        },
      })
      .eq('id', createdPlanId)
      .eq('user_id', userId)
      .select('*')
      .single();

    if (updateError) throw updateError;

    // 4. Persist 12-slide pitch deck
    const { data: savedDeck, error: deckError } = await supabaseAdmin
      .from('pitch_decks')
      .insert({
        plan_id: createdPlanId,
        user_id: userId,
        deck_title: pitchDeck.deckTitle,
        slides_json: pitchDeck.slides,
      })
      .select('*')
      .single();

    if (deckError) throw deckError;

    // 5. Log generation observability record
    await supabaseAdmin.from('generation_logs').insert({
      user_id: userId,
      plan_id: createdPlanId,
      model_used: result.modelUsed,
      status: result.status,
      latency_ms: result.latencyMs,
    });

    return res.status(201).json({
      plan: updatedPlan,
      pitchDeck: savedDeck,
      isDemo: result.isDemo,
    });
  } catch (err) {
    // Best-effort failure tracking
    if (createdPlanId) {
      await supabaseAdmin
        .from('startup_plans')
        .update({ status: 'failed' })
        .eq('id', createdPlanId)
        .eq('user_id', userId);

      await supabaseAdmin.from('generation_logs').insert({
        user_id: userId,
        plan_id: createdPlanId,
        model_used: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        status: 'failed',
        error_message: err.message?.slice(0, 500) || 'Generation failed',
        latency_ms: err.latencyMs || 0,
      });
    }
    return next(err);
  }
});

/**
 * GET /api/plans/:id
 * Fetch a single startup plan + its 12-slide pitch deck (404 if not owned by user).
 */
router.get('/:id', validatePlanId, async (req, res, next) => {
  try {
    const planId = req.params.id;
    const userId = req.user.id;

    const [planResult, deckResult] = await Promise.all([
      supabaseAdmin
        .from('startup_plans')
        .select('*')
        .eq('id', planId)
        .eq('user_id', userId)
        .maybeSingle(),
      supabaseAdmin
        .from('pitch_decks')
        .select('*')
        .eq('plan_id', planId)
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    if (planResult.error) throw planResult.error;
    if (deckResult.error) throw deckResult.error;

    if (!planResult.data) {
      return res.status(404).json({
        error: 'Startup plan not found.',
        code: 'PLAN_NOT_FOUND',
      });
    }

    return res.json({
      plan: planResult.data,
      pitchDeck: deckResult.data || null,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/plans/:id
 * Update mutable plan metadata.
 */
router.patch('/:id', validatePlanId, async (req, res, next) => {
  try {
    const parsed = updatePlanMetadataSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid plan metadata update.',
        code: 'VALIDATION_ERROR',
        details: parsed.error.flatten(),
      });
    }

    const v = parsed.data;
    const payload = {};
    if (v.title !== undefined) payload.title = v.title;
    if (v.ideaDescription !== undefined) payload.idea_description = v.ideaDescription;
    if (v.problemStatement !== undefined) payload.problem_statement = v.problemStatement;
    if (v.industry !== undefined) payload.industry = v.industry;
    if (v.targetLocation !== undefined) payload.target_location = v.targetLocation;
    if (v.currency !== undefined) payload.currency = v.currency;
    if (v.targetUserType !== undefined) payload.target_user_type = v.targetUserType;
    if (v.estimatedInitialBudget !== undefined)
      payload.estimated_initial_budget = v.estimatedInitialBudget;
    if (v.additionalContext !== undefined) payload.additional_context = v.additionalContext;

    const { data, error } = await supabaseAdmin
      .from('startup_plans')
      .update(payload)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select('*')
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({
        error: 'Startup plan not found.',
        code: 'PLAN_NOT_FOUND',
      });
    }

    return res.json({ plan: data });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/plans/:id
 * Delete a plan (cascades to pitch_decks via FK ON DELETE CASCADE).
 */
router.delete('/:id', validatePlanId, async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('startup_plans')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({
        error: 'Startup plan not found.',
        code: 'PLAN_NOT_FOUND',
      });
    }

    return res.json({ deleted: true, id: data.id });
  } catch (err) {
    return next(err);
  }
});

/**
 * PATCH /api/plans/:id/pitch-deck
 * Save edited deck_title and slides_json (must stay 12 slides).
 */
router.patch('/:id/pitch-deck', validatePlanId, async (req, res, next) => {
  try {
    const parsed = updatePitchDeckSchema.safeParse({
      deckTitle: req.body.deckTitle ?? req.body.deck_title,
      slides: req.body.slides ?? req.body.slides_json,
    });

    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid pitch deck payload. Ensure all 12 slides are valid.',
        code: 'VALIDATION_ERROR',
        details: parsed.error.flatten(),
      });
    }

    // Verify ownership of the parent plan
    const { data: plan, error: planErr } = await supabaseAdmin
      .from('startup_plans')
      .select('id')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (planErr) throw planErr;
    if (!plan) {
      return res.status(404).json({
        error: 'Startup plan not found.',
        code: 'PLAN_NOT_FOUND',
      });
    }

    const { data, error } = await supabaseAdmin
      .from('pitch_decks')
      .upsert(
        {
          plan_id: req.params.id,
          user_id: req.user.id,
          deck_title: parsed.data.deckTitle,
          slides_json: parsed.data.slides,
        },
        { onConflict: 'plan_id' }
      )
      .select('*')
      .single();

    if (error) throw error;

    return res.json({ pitchDeck: data });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/plans/:id/pitch-deck/regenerate
 * Regenerate just the 12 pitch deck slides for an existing startup plan.
 */
router.post(
  '/:id/pitch-deck/regenerate',
  validatePlanId,
  generationRateLimiter,
  async (req, res, next) => {
    try {
      const userId = req.user.id;
      const planId = req.params.id;

      const { data: plan, error: planErr } = await supabaseAdmin
        .from('startup_plans')
        .select('*')
        .eq('id', planId)
        .eq('user_id', userId)
        .maybeSingle();

      if (planErr) throw planErr;
      if (!plan) {
        return res.status(404).json({
          error: 'Startup plan not found.',
          code: 'PLAN_NOT_FOUND',
        });
      }

      const result = await regeneratePitchDeck(plan);

      const { data: savedDeck, error: upsertErr } = await supabaseAdmin
        .from('pitch_decks')
        .upsert(
          {
            plan_id: planId,
            user_id: userId,
            deck_title: result.deck.deckTitle,
            slides_json: result.deck.slides,
          },
          { onConflict: 'plan_id' }
        )
        .select('*')
        .single();

      if (upsertErr) throw upsertErr;

      await supabaseAdmin.from('generation_logs').insert({
        user_id: userId,
        plan_id: planId,
        model_used: result.modelUsed,
        status: result.status,
        latency_ms: result.latencyMs,
      });

      return res.json({ pitchDeck: savedDeck, isDemo: result.isDemo });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
