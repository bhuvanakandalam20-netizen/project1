import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Presentation,
  Printer,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Users,
  Briefcase,
  Coins,
  TrendingUp,
  Target,
  Megaphone,
  Map,
  Sparkles,
  Loader2,
  Info,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { ScoreBadge } from '../components/common/ScoreBadge';
import { Modal } from '../components/common/Modal';
import { Toast } from '../components/common/Toast';
import { SwotGrid } from '../components/plans/SwotGrid';
import { CompetitorSection } from '../components/plans/CompetitorSection';
import { FinancialCharts } from '../components/plans/FinancialCharts';
import { RoadmapSection } from '../components/plans/RoadmapSection';
import { apiClient } from '../services/apiClient';
import { INDUSTRIES, CURRENCIES, formatCurrency, formatDate } from '../constants/domains';

export default function PlanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(
    location.state?.justGenerated
      ? {
          type: 'success',
          message: location.state?.isDemo
            ? 'Demo mode sample plan created! Add a Gemini API key in server/.env for live output.'
            : 'Business plan & 12-slide pitch deck generated and saved!',
        }
      : null
  );

  // Metadata Edit Modal
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [savingMeta, setSavingMeta] = useState(false);

  // Delete Modal
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiClient
      .getPlan(id)
      .then((data) => {
        if (!active) return;
        setPlan(data.plan);
        setEditForm({
          title: data.plan.title,
          industry: data.plan.industry,
          targetLocation: data.plan.target_location,
          currency: data.plan.currency,
          targetUserType: data.plan.target_user_type,
          estimatedInitialBudget: data.plan.estimated_initial_budget,
        });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load business plan.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handlePrint = (mode = 'full') => {
    document.body.dataset.printMode = mode;
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        delete document.body.dataset.printMode;
      }, 300);
    }, 80);
  };

  const handleSaveMetadata = async (e) => {
    e.preventDefault();
    setSavingMeta(true);
    try {
      const { plan: updated } = await apiClient.updatePlanMetadata(id, editForm);
      setPlan(updated);
      setEditOpen(false);
      setToast({ type: 'success', message: 'Plan metadata updated.' });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to update metadata.' });
    } finally {
      setSavingMeta(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiClient.deletePlan(id);
      navigate('/plans', { replace: true });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to delete plan.' });
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <LoadingScreen message="Loading business plan..." />
      </AppLayout>
    );
  }

  if (error || !plan) {
    return (
      <AppLayout>
        <div className="glass-card border-rose-500/30 bg-rose-500/10 p-6 text-rose-200">
          <p className="font-semibold">{error || 'Business plan not found.'}</p>
          <Link to="/plans" className="btn-secondary mt-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Plans
          </Link>
        </div>
      </AppLayout>
    );
  }

  const a = plan.analysis_json || {};
  const isDemoPlan = Boolean(a?._meta?.isDemo);

  return (
    <AppLayout>
      {/* Top Action Bar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/plans"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Plans
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => handlePrint('full')} className="btn-secondary py-2 text-xs">
            <Printer className="h-3.5 w-3.5" />
            Export Plan PDF
          </button>
          <button type="button" onClick={() => handlePrint('swot')} className="btn-secondary py-2 text-xs">
            SWOT PDF
          </button>
          <button
            type="button"
            onClick={() => handlePrint('financials')}
            className="btn-secondary py-2 text-xs"
          >
            Financials PDF
          </button>
          <button type="button" onClick={() => setEditOpen(true)} className="btn-secondary py-2 text-xs">
            <Edit3 className="h-3.5 w-3.5" />
            Edit Metadata
          </button>
          <button type="button" onClick={() => setDeleteOpen(true)} className="btn-danger py-2 text-xs">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <Link to={`/plans/${plan.id}/pitch-deck`} className="btn-primary py-2 text-xs">
            <Presentation className="h-4 w-4" />
            Open 12-Slide Pitch Deck
          </Link>
        </div>
      </div>

      {/* Demo Banner */}
      {isDemoPlan && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <strong>Demo Fallback Output:</strong> This plan was generated while{' '}
            <code>ENABLE_DEMO_MODE=true</code> and no server-side Gemini API key was configured.
            Add your key in <code>server/.env</code> for live bespoke analysis.
          </span>
        </div>
      )}

      {/* Header Hero */}
      <div className="plan-section glass-card print-section mb-6 p-6 sm:p-8" data-section="header">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge-pill">{plan.industry}</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-slate-300">
                {plan.target_location}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-slate-300">
                {plan.currency}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs capitalize text-slate-300">
                {plan.generation_mode} mode
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">{plan.title}</h1>
            <p className="mt-2 text-sm text-slate-300">
              Budget: <strong>{formatCurrency(plan.estimated_initial_budget, plan.currency)}</strong>{' '}
              • Target User: <strong>{plan.target_user_type}</strong> • Created{' '}
              {formatDate(plan.created_at)}
            </p>
          </div>
          <ScoreBadge score={plan.feasibility_score} showLabel size="lg" />
        </div>

        <div className="mt-6 grid gap-4 border-t border-white/10 pt-5 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
              Problem Statement
            </p>
            <p className="mt-1 text-sm text-slate-200">{plan.problem_statement}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Idea Overview
            </p>
            <p className="mt-1 text-sm text-slate-200">{plan.idea_description}</p>
          </div>
        </div>
      </div>

      {/* 1. AI Startup Analyzer */}
      {a.analyzer && (
        <SectionCard
          section="analyzer"
          icon={Sparkles}
          title="AI Startup Idea Analyzer"
          subtitle="Executive evaluation, feasibility assessment, and weighted criteria score."
        >
          <p className="text-sm leading-relaxed text-slate-200">{a.analyzer.executiveSummary}</p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <InfoBox title="Problem Evaluation" text={a.analyzer.problemEvaluation} />
            <InfoBox title="Solution Evaluation" text={a.analyzer.solutionEvaluation} />
            <InfoBox title="Feasibility Assessment" text={a.analyzer.feasibilityAssessment} />
            <InfoBox title="Innovation Assessment" text={a.analyzer.innovationAssessment} />
          </div>

          {/* Weighted Scoring Criteria */}
          {a.analyzer.scoringCriteria?.length > 0 && (
            <div className="mt-5 glass-panel p-5">
              <h4 className="mb-3 text-sm font-semibold text-white">
                Weighted Feasibility Criteria
              </h4>
              <div className="space-y-3">
                {a.analyzer.scoringCriteria.map((c, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">
                        {c.criterion}{' '}
                        <span className="text-slate-400">({c.weight}% weight)</span>
                      </span>
                      <span className="font-bold text-violet-300">{c.score}/100</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-violet to-brand-cyan"
                        style={{ width: `${Math.min(100, Math.max(0, c.score))}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{c.rationale}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <BulletBox
              title="Key Strengths"
              items={a.analyzer.strengths}
              dot="bg-emerald-400"
            />
            <BulletBox
              title="Key Weaknesses"
              items={a.analyzer.weaknesses}
              dot="bg-amber-400"
            />
            <BulletBox
              title="Improvement Suggestions"
              items={a.analyzer.improvementSuggestions}
              dot="bg-cyan-400"
            />
          </div>
        </SectionCard>
      )}

      {/* 2. Target Audience */}
      {a.targetAudience && (
        <SectionCard
          section="audience"
          icon={Users}
          title="Target Audience Identification"
          subtitle="Primary/secondary personas, pain points, segments, and acquisition channels."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <InfoBox title="Primary Audience" text={a.targetAudience.primaryAudience} />
            <InfoBox title="Secondary Audience" text={a.targetAudience.secondaryAudience} />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <BulletBox title="Demographics" items={a.targetAudience.demographics} dot="bg-violet-400" />
            <BulletBox title="Core Needs" items={a.targetAudience.coreNeeds} dot="bg-emerald-400" />
            <BulletBox title="Pain Points" items={a.targetAudience.painPoints} dot="bg-rose-400" />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <BulletBox
              title="Behavior Assumptions"
              items={a.targetAudience.behaviorAssumptions}
              dot="bg-amber-400"
            />
            <BulletBox
              title="Acquisition Channels"
              items={a.targetAudience.acquisitionChannels}
              dot="bg-cyan-400"
            />
          </div>
          {a.targetAudience.segments?.length > 0 && (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {a.targetAudience.segments.map((seg, idx) => (
                <div key={idx} className="glass-panel p-4">
                  <span className="rounded-full bg-brand-purple/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-violet-200">
                    {seg.priority}
                  </span>
                  <h4 className="mt-2 text-sm font-bold text-white">{seg.name}</h4>
                  <p className="mt-1 text-xs text-slate-400">{seg.description}</p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {/* 3. Business Model & Revenue Model */}
      {(a.businessModel || a.revenueModel) && (
        <SectionCard
          section="business-model"
          icon={Briefcase}
          title="Business & Revenue Model"
          subtitle="Recommended monetization architecture, pricing approaches, and scenarios."
        >
          {a.businessModel && (
            <>
              <div className="glass-panel border-brand-purple/30 bg-brand-purple/10 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                  Recommended Primary Model
                </p>
                <h4 className="mt-1 text-xl font-bold text-white">
                  {a.businessModel.primaryModel}
                </h4>
                <p className="mt-1.5 text-sm text-slate-200">{a.businessModel.rationale}</p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {(a.businessModel.recommendedModels || []).map((m, idx) => (
                  <div key={idx} className="glass-panel p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-sm font-bold text-white">{m.model}</h5>
                      <span className="text-xs font-bold text-violet-300">{m.fitScore}%</span>
                    </div>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wide text-cyan-300">
                      Suitability: {m.suitability}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">{m.rationale}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {a.revenueModel && (
            <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Coins className="h-4 w-4 text-amber-300" />
                Revenue Streams & Monetization
              </div>
              <p className="text-sm text-slate-300">{a.revenueModel.monetizationStrategy}</p>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="glass-panel p-4">
                  <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    Primary Streams
                  </h5>
                  {(a.revenueModel.primaryStreams || []).map((s, idx) => (
                    <div key={idx} className="mb-2.5 last:mb-0">
                      <p className="text-sm font-semibold text-white">{s.name}</p>
                      <p className="text-xs text-slate-400">{s.description}</p>
                      <p className="mt-0.5 text-xs text-violet-300">
                        Pricing: {s.pricingApproach}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="glass-panel p-4">
                  <h5 className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    Secondary Streams
                  </h5>
                  {(a.revenueModel.secondaryStreams || []).map((s, idx) => (
                    <div key={idx} className="mb-2.5 last:mb-0">
                      <p className="text-sm font-semibold text-white">{s.name}</p>
                      <p className="text-xs text-slate-400">{s.description}</p>
                      <p className="mt-0.5 text-xs text-cyan-300">
                        Pricing: {s.pricingApproach}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {(a.revenueModel.revenueScenarios || []).map((sc, idx) => (
                  <div key={idx} className="glass-panel p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                      {sc.scenario}
                    </p>
                    <p className="mt-1 text-base font-bold text-white">
                      {sc.monthlyEstimateLabel}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{sc.assumption}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </SectionCard>
      )}

      {/* 4. SWOT Analysis (Dedicated Print Mode!) */}
      {a.swot && (
        <SectionCard
          section="swot"
          icon={Target}
          title="SWOT Analysis"
          subtitle="Four distinct color-coded strategic quadrants."
        >
          <SwotGrid swot={a.swot} />
        </SectionCard>
      )}

      {/* 5. Competitor Analysis */}
      {a.competitorAnalysis && (
        <SectionCard
          section="competitors"
          icon={CheckCircle2}
          title="Competitor Analysis"
          subtitle="Transparent mapping with sourceType tags — zero fabricated stats or pricing."
        >
          <CompetitorSection competitorAnalysis={a.competitorAnalysis} />
        </SectionCard>
      )}

      {/* 6. Market Opportunity & UVP */}
      {a.marketOpportunity && (
        <SectionCard
          section="market-opportunity"
          icon={TrendingUp}
          title="Market Opportunity Analysis"
          subtitle="Illustrative qualitative indicators, entry wedges, and barriers to entry."
        >
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>{a.marketOpportunity.disclaimer}</span>
          </div>
          <p className="mb-4 text-sm text-slate-300">{a.marketOpportunity.problemOverview}</p>
          <div className="grid gap-4 md:grid-cols-2">
            <BulletBox
              title="Demand Indicators"
              items={a.marketOpportunity.demandIndicators}
              dot="bg-emerald-400"
            />
            <BulletBox
              title="Industry Opportunities"
              items={a.marketOpportunity.industryOpportunities}
              dot="bg-cyan-400"
            />
            <BulletBox
              title="Market-Entry Opportunities"
              items={a.marketOpportunity.marketEntryOpportunities}
              dot="bg-violet-400"
            />
            <BulletBox
              title="Barriers to Entry"
              items={a.marketOpportunity.barriersToEntry}
              dot="bg-rose-400"
            />
          </div>
        </SectionCard>
      )}

      {a.uvp && (
        <SectionCard
          section="uvp"
          icon={Sparkles}
          title="Unique Value Proposition (UVP)"
          subtitle="Core positioning, differentiation, and brand narrative."
        >
          <div className="glass-panel border-brand-purple/30 bg-gradient-to-r from-brand-violet/15 to-brand-indigo/10 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
              Main UVP
            </p>
            <p className="mt-1.5 text-lg font-bold text-white">{a.uvp.mainUvp}</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <BulletBox
              title="Customer Benefits"
              items={a.uvp.customerBenefits}
              dot="bg-emerald-400"
            />
            <div className="space-y-4">
              <InfoBox title="Differentiation Strategy" text={a.uvp.differentiationStrategy} />
              <InfoBox title="Competitive Positioning" text={a.uvp.competitivePositioning} />
            </div>
          </div>
          <div className="mt-4 glass-panel p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Brand Positioning Statement
            </p>
            <p className="mt-1 text-sm italic text-slate-200">
              &ldquo;{a.uvp.brandPositioningStatement}&rdquo;
            </p>
          </div>
        </SectionCard>
      )}

      {/* 7. Marketing Strategy */}
      {a.marketingStrategy && (
        <SectionCard
          section="marketing"
          icon={Megaphone}
          title="Marketing Strategy"
          subtitle="Multi-channel go-to-market plan for initial traction and launch."
        >
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <BulletBox title="Digital Marketing" items={a.marketingStrategy.digital} dot="bg-violet-400" />
            <BulletBox title="Social Media" items={a.marketingStrategy.socialMedia} dot="bg-pink-400" />
            <BulletBox title="Content Marketing" items={a.marketingStrategy.contentMarketing} dot="bg-cyan-400" />
            <BulletBox title="Customer Acquisition" items={a.marketingStrategy.customerAcquisition} dot="bg-emerald-400" />
            <BulletBox title="Partnerships" items={a.marketingStrategy.partnerships} dot="bg-amber-400" />
            <BulletBox title="Launch Campaigns" items={a.marketingStrategy.launchCampaigns} dot="bg-indigo-400" />
          </div>
        </SectionCard>
      )}

      {/* 8. Implementation Roadmap */}
      {a.implementationRoadmap && (
        <SectionCard
          section="roadmap"
          icon={Map}
          title="Implementation Roadmap"
          subtitle="Seven chronological phases from validation to growth planning."
        >
          <RoadmapSection phases={a.implementationRoadmap} />
        </SectionCard>
      )}

      {/* 9. Financial Projection Assistant (Dedicated Print Mode!) */}
      {a.financialProjections && (
        <SectionCard
          section="financials"
          icon={TrendingUp}
          title="Financial Projection Assistant"
          subtitle={`Illustrative projections in ${a.financialProjections.currency || plan.currency} with Recharts visualizations.`}
        >
          <FinancialCharts financials={a.financialProjections} />
        </SectionCard>
      )}

      {/* Edit Metadata Modal */}
      <Modal
        open={editOpen}
        title="Edit Plan Metadata"
        onClose={() => !savingMeta && setEditOpen(false)}
      >
        <form onSubmit={handleSaveMetadata} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Title</label>
            <input
              type="text"
              required
              value={editForm.title || ''}
              onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
              className="glass-input"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Industry</label>
              <select
                value={editForm.industry || 'SaaS'}
                onChange={(e) => setEditForm((f) => ({ ...f, industry: e.target.value }))}
                className="glass-input"
              >
                {INDUSTRIES.map((domain) => (
                  <option key={domain} value={domain} className="bg-navy-900">
                    {domain}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Currency</label>
              <select
                value={editForm.currency || 'INR'}
                onChange={(e) => setEditForm((f) => ({ ...f, currency: e.target.value }))}
                className="glass-input"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-navy-900">
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Target Location
              </label>
              <input
                type="text"
                required
                value={editForm.targetLocation || ''}
                onChange={(e) => setEditForm((f) => ({ ...f, targetLocation: e.target.value }))}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Estimated Budget
              </label>
              <input
                type="number"
                min="0"
                required
                value={editForm.estimatedInitialBudget ?? 0}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, estimatedInitialBudget: e.target.value }))
                }
                className="glass-input"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Target User Type
            </label>
            <input
              type="text"
              required
              value={editForm.targetUserType || ''}
              onChange={(e) => setEditForm((f) => ({ ...f, targetUserType: e.target.value }))}
              className="glass-input"
            />
          </div>
          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="btn-secondary"
              disabled={savingMeta}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={savingMeta}>
              {savingMeta ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={deleteOpen}
        title="Delete Startup Plan"
        onClose={() => !deleting && setDeleteOpen(false)}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-300">
          Permanently delete <strong className="text-white">{plan.title}</strong> and its 12-slide
          pitch deck?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={deleting}
            onClick={() => setDeleteOpen(false)}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="button" disabled={deleting} onClick={handleDelete} className="btn-danger">
            {deleting ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </Modal>

      <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
    </AppLayout>
  );
}

function SectionCard({ section, icon: Icon, title, subtitle, children }) {
  return (
    <section
      className="plan-section glass-card print-section mb-6 p-6 sm:p-7"
      data-section={section}
    >
      <div className="mb-5 flex items-start gap-3 border-b border-white/10 pb-4">
        <div className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-purple/30 bg-brand-purple/10 text-violet-300">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{title}</h2>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function InfoBox({ title, text }) {
  return (
    <div className="glass-panel p-4">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-violet-300">{title}</h4>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{text}</p>
    </div>
  );
}

function BulletBox({ title, items = [], dot = 'bg-brand-purple' }) {
  return (
    <div className="glass-panel p-4">
      <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-white">{title}</h4>
      <ul className="space-y-2">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
