import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  PlusCircle,
  Trash2,
  Presentation,
  Eye,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { ScoreBadge } from '../components/common/ScoreBadge';
import { Modal } from '../components/common/Modal';
import { Toast } from '../components/common/Toast';
import { apiClient } from '../services/apiClient';
import { INDUSTRIES, formatDate, formatCurrency } from '../constants/domains';

export default function PlansLibraryPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');
  const [sort, setSort] = useState('newest');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiClient.listPlans({ search, industry, sort });
      setPlans(data.plans || []);
    } catch (err) {
      setError(err.message || 'Could not load your startup plans.');
    } finally {
      setLoading(false);
    }
  }, [search, industry, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchPlans, 220);
    return () => clearTimeout(timer);
  }, [fetchPlans]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiClient.deletePlan(deleteTarget.id);
      setPlans((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setToast({ type: 'success', message: `Deleted "${deleteTarget.title}".` });
      setDeleteTarget(null);
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to delete plan.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold text-white">My Startup Plans</h1>
          <p className="mt-1 text-sm text-slate-400">
            Search, filter, review, and manage your saved business plans and pitch decks.
          </p>
        </div>
        <Link to="/new-plan" className="btn-primary">
          <PlusCircle className="h-4 w-4" />
          New Business Plan
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-card mb-6 grid gap-3 p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, idea, or problem..."
            className="glass-input pl-10"
          />
        </div>

        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="glass-input"
          aria-label="Filter by industry"
        >
          <option value="All" className="bg-navy-900">
            All Industries
          </option>
          {INDUSTRIES.map((domain) => (
            <option key={domain} value={domain} className="bg-navy-900">
              {domain}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="glass-input"
          aria-label="Sort plans"
        >
          <option value="newest" className="bg-navy-900">
            Newest First
          </option>
          <option value="oldest" className="bg-navy-900">
            Oldest First
          </option>
          <option value="score_desc" className="bg-navy-900">
            Highest Feasibility
          </option>
          <option value="score_asc" className="bg-navy-900">
            Lowest Feasibility
          </option>
          <option value="title_asc" className="bg-navy-900">
            Title (A–Z)
          </option>
        </select>
      </div>

      {loading ? (
        <LoadingScreen message="Loading saved plans..." />
      ) : error ? (
        <div className="glass-card flex items-start gap-3 border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : plans.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <Sparkles className="h-9 w-9 text-brand-purple" />
          <h2 className="mt-3 text-lg font-semibold text-white">No matching plans found</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-400">
            {search || industry !== 'All'
              ? 'Try clearing your search or industry filter.'
              : 'Generate your first AI business plan to build your library.'}
          </p>
          <Link to="/new-plan" className="btn-primary mt-5">
            <PlusCircle className="h-4 w-4" />
            Create Business Plan
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="glass-card flex flex-col justify-between p-5 transition hover:border-brand-purple/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="badge-pill text-[11px]">{plan.industry}</span>
                  <ScoreBadge score={plan.feasibility_score} />
                </div>

                <h3 className="mt-3 text-lg font-bold text-white line-clamp-1">{plan.title}</h3>
                <p className="mt-1.5 text-sm text-slate-400 line-clamp-3">
                  {plan.idea_description}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span>{plan.target_location}</span>
                  <span>
                    Budget: {formatCurrency(plan.estimated_initial_budget, plan.currency)}
                  </span>
                  <span>{formatDate(plan.created_at)}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4">
                <div className="flex gap-2">
                  <Link
                    to={`/plans/${plan.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-white/10"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Link>
                  <Link
                    to={`/plans/${plan.id}/pitch-deck`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-brand-purple/30 bg-brand-purple/10 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-brand-purple/20"
                  >
                    <Presentation className="h-3.5 w-3.5" />
                    Deck
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(plan)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                  aria-label={`Delete ${plan.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        title="Delete Startup Plan"
        onClose={() => !deleting && setDeleteTarget(null)}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-300">
          Are you sure you want to permanently delete{' '}
          <strong className="text-white">{deleteTarget?.title}</strong>? Its linked 12-slide
          pitch deck will also be deleted.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={deleting}
            onClick={() => setDeleteTarget(null)}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirmDelete}
            className="btn-danger"
          >
            {deleting ? 'Deleting...' : 'Delete Permanently'}
          </button>
        </div>
      </Modal>

      <Toast
        type={toast?.type}
        message={toast?.message}
        onClose={() => setToast(null)}
      />
    </AppLayout>
  );
}
