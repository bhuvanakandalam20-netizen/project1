import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase.js';

const router = Router();

/**
 * GET /api/dashboard/summary
 * Returns user KPI stats, industry distribution, feasibility breakdown, and 5 recent plans.
 */
router.get('/summary', async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [plansResult, decksResult, logsResult] = await Promise.all([
      supabaseAdmin
        .from('startup_plans')
        .select('id, title, industry, currency, feasibility_score, status, created_at, updated_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      supabaseAdmin
        .from('pitch_decks')
        .select('id, plan_id', { count: 'exact', head: true })
        .eq('user_id', userId),
      supabaseAdmin
        .from('generation_logs')
        .select('id, status, model_used, latency_ms, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    if (plansResult.error) throw plansResult.error;
    if (decksResult.error) throw decksResult.error;
    if (logsResult.error) throw logsResult.error;

    const plans = plansResult.data || [];
    const totalPlans = plans.length;
    const totalPitchDecks = decksResult.count ?? 0;

    const scoredPlans = plans.filter((p) => typeof p.feasibility_score === 'number');
    const avgFeasibilityScore =
      scoredPlans.length > 0
        ? Math.round(
            scoredPlans.reduce((sum, p) => sum + p.feasibility_score, 0) / scoredPlans.length
          )
        : 0;

    // Industry distribution
    const industryMap = new Map();
    for (const plan of plans) {
      const ind = plan.industry || 'Other';
      industryMap.set(ind, (industryMap.get(ind) || 0) + 1);
    }
    const industryDistribution = Array.from(industryMap.entries())
      .map(([industry, count]) => ({ industry, count }))
      .sort((a, b) => b.count - a.count);

    // Feasibility score buckets for Recharts
    const feasibilityBreakdown = [
      {
        range: '0–49',
        label: 'Early / High Risk',
        count: scoredPlans.filter((p) => p.feasibility_score < 50).length,
      },
      {
        range: '50–69',
        label: 'Promising',
        count: scoredPlans.filter((p) => p.feasibility_score >= 50 && p.feasibility_score < 70)
          .length,
      },
      {
        range: '70–84',
        label: 'Strong',
        count: scoredPlans.filter((p) => p.feasibility_score >= 70 && p.feasibility_score < 85)
          .length,
      },
      {
        range: '85–100',
        label: 'Investor-Ready',
        count: scoredPlans.filter((p) => p.feasibility_score >= 85).length,
      },
    ];

    const recentPlans = plans.slice(0, 5);
    const lastActivityAt =
      plans[0]?.updated_at || logsResult.data?.[0]?.created_at || null;

    return res.json({
      stats: {
        totalPlans,
        totalPitchDecks,
        avgFeasibilityScore,
        lastActivityAt,
      },
      industryDistribution,
      feasibilityBreakdown,
      recentPlans,
      recentGenerations: logsResult.data || [],
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
