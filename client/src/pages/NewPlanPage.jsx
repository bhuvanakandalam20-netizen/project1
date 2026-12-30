import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Loader2, AlertCircle, Zap, Layers } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { apiClient } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import {
  INDUSTRIES,
  CURRENCIES,
  GENERATION_MODES,
  newPlanSchema,
} from '../constants/domains';

export default function NewPlanPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    ideaDescription: '',
    problemStatement: '',
    industry: 'SaaS',
    targetLocation: 'India',
    currency: profile?.default_currency || 'INR',
    targetUserType: '',
    estimatedInitialBudget: '500000',
    additionalContext: '',
    generationMode: 'full',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const parsed = newPlanSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setServerError('Please review the highlighted fields before generating your plan.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const result = await apiClient.generatePlan(parsed.data);
      navigate(`/plans/${result.plan.id}`, {
        state: { justGenerated: true, isDemo: result.isDemo },
      });
    } catch (err) {
      setServerError(err.message || 'Failed to generate business plan. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <span className="badge-pill">
            <Sparkles className="h-3.5 w-3.5" />
            AI Startup Idea Analyzer
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">Generate a New Business Plan</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Provide structured context below. PitchCraft AI builds your executive analysis,
            SWOT, competitors, financial scenarios, roadmap, and 12-slide pitch deck.
          </p>
        </div>

        {serverError && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass-card space-y-6 p-6 sm:p-8">
          {/* Core Identity */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="mb-1.5 block text-xs font-medium text-slate-300">
                Startup / Project Title *
              </label>
              <input
                id="title"
                type="text"
                placeholder="e.g., MediQueue — Smart Clinic Wait-Time Assistant"
                value={form.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className="glass-input"
                disabled={submitting}
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-rose-300">{fieldErrors.title}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="industry"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Industry Domain (16 Standard) *
              </label>
              <select
                id="industry"
                value={form.industry}
                onChange={(e) => handleChange('industry', e.target.value)}
                className="glass-input"
                disabled={submitting}
              >
                {INDUSTRIES.map((domain) => (
                  <option key={domain} value={domain} className="bg-navy-900">
                    {domain}
                  </option>
                ))}
              </select>
              {fieldErrors.industry && (
                <p className="mt-1 text-xs text-rose-300">{fieldErrors.industry}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="targetUserType"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Target User Type *
              </label>
              <input
                id="targetUserType"
                type="text"
                placeholder="e.g., Independent clinics & urban patients"
                value={form.targetUserType}
                onChange={(e) => handleChange('targetUserType', e.target.value)}
                className="glass-input"
                disabled={submitting}
              />
              {fieldErrors.targetUserType && (
                <p className="mt-1 text-xs text-rose-300">{fieldErrors.targetUserType}</p>
              )}
            </div>
          </div>

          {/* Problem & Idea */}
          <div>
            <label
              htmlFor="problemStatement"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Problem Statement *
            </label>
            <textarea
              id="problemStatement"
              rows={3}
              placeholder="What painful, recurring problem does your target audience face today?"
              value={form.problemStatement}
              onChange={(e) => handleChange('problemStatement', e.target.value)}
              className="glass-input"
              disabled={submitting}
            />
            {fieldErrors.problemStatement && (
              <p className="mt-1 text-xs text-rose-300">{fieldErrors.problemStatement}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="ideaDescription"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Startup Idea / Solution Description *
            </label>
            <textarea
              id="ideaDescription"
              rows={4}
              placeholder="How does your product solve this problem? Include core features, delivery model, and why now."
              value={form.ideaDescription}
              onChange={(e) => handleChange('ideaDescription', e.target.value)}
              className="glass-input"
              disabled={submitting}
            />
            {fieldErrors.ideaDescription && (
              <p className="mt-1 text-xs text-rose-300">{fieldErrors.ideaDescription}</p>
            )}
          </div>

          {/* Market & Budget */}
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="targetLocation"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Target Location *
              </label>
              <input
                id="targetLocation"
                type="text"
                value={form.targetLocation}
                onChange={(e) => handleChange('targetLocation', e.target.value)}
                className="glass-input"
                disabled={submitting}
              />
              {fieldErrors.targetLocation && (
                <p className="mt-1 text-xs text-rose-300">{fieldErrors.targetLocation}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="currency"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Currency *
              </label>
              <select
                id="currency"
                value={form.currency}
                onChange={(e) => handleChange('currency', e.target.value)}
                className="glass-input"
                disabled={submitting}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-navy-900">
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="estimatedInitialBudget"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Estimated Initial Budget ({form.currency}) *
              </label>
              <input
                id="estimatedInitialBudget"
                type="number"
                min="0"
                step="any"
                value={form.estimatedInitialBudget}
                onChange={(e) => handleChange('estimatedInitialBudget', e.target.value)}
                className="glass-input"
                disabled={submitting}
              />
              {fieldErrors.estimatedInitialBudget && (
                <p className="mt-1 text-xs text-rose-300">
                  {fieldErrors.estimatedInitialBudget}
                </p>
              )}
            </div>
          </div>

          {/* Additional Context */}
          <div>
            <label
              htmlFor="additionalContext"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Additional Context (Optional)
            </label>
            <textarea
              id="additionalContext"
              rows={2}
              placeholder="Founding team skills, early traction, constraints, preferred tech stack, or hackathon theme..."
              value={form.additionalContext}
              onChange={(e) => handleChange('additionalContext', e.target.value)}
              className="glass-input"
              disabled={submitting}
            />
          </div>

          {/* Generation Mode Selector */}
          <div>
            <span className="mb-2 block text-xs font-medium text-slate-300">
              Generation Mode
            </span>
            <div className="grid gap-3 sm:grid-cols-2">
              {GENERATION_MODES.map((mode) => {
                const active = form.generationMode === mode.value;
                const Icon = mode.value === 'full' ? Layers : Zap;
                return (
                  <button
                    key={mode.value}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleChange('generationMode', mode.value)}
                    className={`rounded-xl border p-4 text-left transition ${
                      active
                        ? 'border-brand-purple/60 bg-brand-purple/15 shadow-glow-sm'
                        : 'border-white/10 bg-white/[0.02] hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Icon className={`h-4 w-4 ${active ? 'text-violet-300' : 'text-slate-400'}`} />
                      {mode.label}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{mode.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-400">
              AI outputs include illustrative disclaimers & competitor source tags.
            </p>
            <button type="submit" disabled={submitting} className="btn-primary px-7 py-3">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Plan & 12-Slide Deck...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Business Plan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
