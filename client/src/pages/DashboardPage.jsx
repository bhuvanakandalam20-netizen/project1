import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Presentation,
  Gauge,
  Clock,
  PlusCircle,
  ArrowRight,
  FolderKanban,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { ScoreBadge } from '../components/common/ScoreBadge';
import { apiClient } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../constants/domains';

const PIE_COLORS = ['#8B5CF6', '#06B6D4', '#6366F1', '#EC4899', '#10B981', '#F59E0B'];

export default function DashboardPage() {
  const { profile, user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiClient
      .getDashboardSummary()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load dashboard metrics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Founder';

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-violet-300">Workspace Overview</p>
          <h1 className="mt-1 text-3xl font-bold text-white">Welcome back, {displayName}</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track your startup concepts, feasibility scores, and 12-slide investor pitch decks.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/plans" className="btn-secondary">
            <FolderKanban className="h-4 w-4" />
            Browse Plans
          </Link>
          <Link to="/new-plan" className="btn-primary">
            <PlusCircle className="h-4 w-4" />
            New Business Plan
          </Link>
        </div>
      </div>

      {loading ? (
        <LoadingScreen message="Loading dashboard analytics..." />
      ) : error ? (
        <div className="glass-card border-rose-500/30 bg-rose-500/10 p-6 text-rose-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <h2 className="font-semibold">Unable to reach API server</h2>
              <p className="mt-1 text-sm opacity-90">{error}</p>
              <p className="mt-2 text-xs text-rose-200/75">
                Ensure the Express backend is running on port 5000 with valid Supabase credentials.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={FileText}
              label="Total Plans"
              value={summary?.stats?.totalPlans ?? 0}
              accent="text-violet-300"
            />
            <StatCard
              icon={Presentation}
              label="Pitch Decks"
              value={summary?.stats?.totalPitchDecks ?? 0}
              accent="text-cyan-300"
            />
            <StatCard
              icon={Gauge}
              label="Avg Feasibility Score"
              value={
                summary?.stats?.totalPlans > 0
                  ? `${summary.stats.avgFeasibilityScore}/100`
                  : '—'
              }
              accent="text-emerald-300"
            />
            <StatCard
              icon={Clock}
              label="Recent Activity"
              value={formatDate(summary?.stats?.lastActivityAt)}
              accent="text-amber-300"
              compactValue
            />
          </div>

          {/* Charts */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="glass-card p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-white">Feasibility Breakdown</h2>
                <p className="text-xs text-slate-400">
                  Distribution of your generated plans by feasibility score band.
                </p>
              </div>
              {summary?.stats?.totalPlans > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.feasibilityBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="range" stroke="#94a3b8" fontSize={12} />
                      <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0A0F24',
                          borderColor: 'rgba(139,92,246,0.4)',
                          borderRadius: 12,
                          color: '#f8fafc',
                        }}
                      />
                      <Bar dataKey="count" name="Plans" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyChartState text="Generate your first plan to view feasibility score distribution." />
              )}
            </div>

            <div className="glass-card p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-white">Industry Distribution</h2>
                <p className="text-xs text-slate-400">
                  Startup concepts categorized across the 16 standardized domains.
                </p>
              </div>
              {summary?.industryDistribution?.length > 0 ? (
                <div className="grid h-64 grid-cols-1 items-center gap-4 sm:grid-cols-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={summary.industryDistribution}
                        dataKey="count"
                        nameKey="industry"
                        innerRadius={50}
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {summary.industryDistribution.map((entry, idx) => (
                          <Cell
                            key={entry.industry}
                            fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0A0F24',
                          borderColor: 'rgba(139,92,246,0.4)',
                          borderRadius: 12,
                          color: '#f8fafc',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="space-y-2 overflow-y-auto pr-2">
                    {summary.industryDistribution.slice(0, 6).map((item, idx) => (
                      <div
                        key={item.industry}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-2 text-slate-300">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                          />
                          {item.industry}
                        </span>
                        <span className="font-semibold text-white">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <EmptyChartState text="Your industry mix chart will populate after creating plans." />
              )}
            </div>
          </div>

          {/* Recent Plans */}
          <div className="glass-card mt-6 p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Recent Business Plans</h2>
                <p className="text-xs text-slate-400">Your latest 5 generated startup plans</p>
              </div>
              <Link
                to="/plans"
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-300 hover:text-violet-200"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {summary?.recentPlans?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                      <th className="py-3 pr-4">Startup Plan</th>
                      <th className="py-3 pr-4">Industry</th>
                      <th className="py-3 pr-4">Feasibility</th>
                      <th className="py-3 pr-4">Created</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {summary.recentPlans.map((plan) => (
                      <tr key={plan.id} className="transition hover:bg-white/[0.02]">
                        <td className="py-3.5 pr-4 font-medium text-white">
                          <Link to={`/plans/${plan.id}`} className="hover:text-violet-300">
                            {plan.title}
                          </Link>
                        </td>
                        <td className="py-3.5 pr-4 text-slate-300">{plan.industry}</td>
                        <td className="py-3.5 pr-4">
                          <ScoreBadge score={plan.feasibility_score} />
                        </td>
                        <td className="py-3.5 pr-4 text-slate-400">
                          {formatDate(plan.created_at)}
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex gap-2">
                            <Link
                              to={`/plans/${plan.id}`}
                              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
                            >
                              Plan
                            </Link>
                            <Link
                              to={`/plans/${plan.id}/pitch-deck`}
                              className="rounded-lg border border-brand-purple/30 bg-brand-purple/10 px-2.5 py-1 text-xs font-medium text-violet-200 hover:bg-brand-purple/20"
                            >
                              Deck
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 py-12 text-center">
                <Sparkles className="h-8 w-8 text-brand-purple" />
                <h3 className="mt-3 text-base font-semibold text-white">No startup plans yet</h3>
                <p className="mt-1 max-w-sm text-sm text-slate-400">
                  Submit your first idea to generate a complete AI business plan, SWOT,
                  financials, and 12-slide pitch deck.
                </p>
                <Link to="/new-plan" className="btn-primary mt-5">
                  <PlusCircle className="h-4 w-4" />
                  Create First Plan
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </AppLayout>
  );
}

function StatCard({ icon: Icon, label, value, accent, compactValue = false }) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <div className="rounded-lg border border-white/10 bg-white/5 p-2">
          <Icon className={`h-4 w-4 ${accent}`} />
        </div>
      </div>
      <p className={`mt-3 font-bold text-white ${compactValue ? 'text-xl' : 'text-3xl'}`}>
        {value}
      </p>
    </div>
  );
}

function EmptyChartState({ text }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-white/10 px-6 text-center text-sm text-slate-400">
      {text}
    </div>
  );
}
