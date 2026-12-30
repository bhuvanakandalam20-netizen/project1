import { AlertTriangle } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { formatCurrency, formatCompactCurrency } from '../../constants/domains';

export function FinancialCharts({ financials }) {
  if (!financials) return null;

  const currency = financials.currency || 'INR';
  const monthlyData = financials.monthlyRevenueScenarios || [];
  const initTotal = (financials.initialInvestmentCategories || []).reduce(
    (sum, item) => sum + (Number(item.estimatedAmount) || 0),
    0
  );
  const monthlyOpTotal = (financials.monthlyOperationalCosts || []).reduce(
    (sum, item) => sum + (Number(item.estimatedAmount) || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Explicit Illustrative Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-100">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <div>
          <p className="font-semibold text-amber-200">
            Illustrative Financial Planning Estimates ({currency})
          </p>
          <p className="mt-0.5 opacity-90">{financials.disclaimer}</p>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass-panel p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Estimated Initial Investment
          </p>
          <p className="mt-1.5 text-2xl font-bold text-white">
            {formatCurrency(initTotal, currency)}
          </p>
        </div>
        <div className="glass-panel p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Estimated Monthly Operating Cost
          </p>
          <p className="mt-1.5 text-2xl font-bold text-white">
            {formatCurrency(monthlyOpTotal, currency)}
            <span className="text-sm font-normal text-slate-400"> / mo</span>
          </p>
        </div>
      </div>

      {/* Recharts Revenue Scenarios */}
      <div className="glass-panel p-5">
        <div className="mb-4">
          <h4 className="text-base font-semibold text-white">
            Monthly Revenue Scenarios vs Operating Cost ({currency})
          </h4>
          <p className="text-xs text-slate-400">
            Conservative, Base, and Optimistic illustrative trajectories.
          </p>
        </div>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="optGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="consGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickFormatter={(v) => formatCompactCurrency(v, currency)}
              />
              <Tooltip
                formatter={(value) => formatCurrency(value, currency)}
                contentStyle={{
                  backgroundColor: '#0A0F24',
                  borderColor: 'rgba(139,92,246,0.4)',
                  borderRadius: 12,
                  color: '#f8fafc',
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="optimistic"
                name="Optimistic"
                stroke="#10B981"
                strokeWidth={2}
                fill="url(#optGrad)"
              />
              <Area
                type="monotone"
                dataKey="base"
                name="Base"
                stroke="#8B5CF6"
                strokeWidth={2.5}
                fill="url(#baseGrad)"
              />
              <Area
                type="monotone"
                dataKey="conservative"
                name="Conservative"
                stroke="#06B6D4"
                strokeWidth={2}
                fill="url(#consGrad)"
              />
              <Area
                type="monotone"
                dataKey="operatingCost"
                name="Operating Cost"
                stroke="#F43F5E"
                strokeWidth={2}
                strokeDasharray="5 4"
                fillOpacity={0}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Breakdown Tables */}
      <div className="grid gap-5 lg:grid-cols-2">
        <CostTable
          title="Initial Investment Categories"
          items={financials.initialInvestmentCategories || []}
          currency={currency}
          total={initTotal}
        />
        <CostTable
          title="Monthly Operational Costs"
          items={financials.monthlyOperationalCosts || []}
          currency={currency}
          total={monthlyOpTotal}
        />
      </div>

      {/* Break-even & Risks */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="glass-panel p-5">
          <h4 className="mb-2 text-sm font-semibold text-white">Break-Even Explanation</h4>
          <p className="text-sm leading-relaxed text-slate-300">
            {financials.breakEvenExplanation}
          </p>
        </div>
        <div className="glass-panel p-5">
          <h4 className="mb-2 text-sm font-semibold text-white">Key Financial Risks</h4>
          <ul className="space-y-2 text-sm text-slate-300">
            {(financials.financialRisks || []).map((risk, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function CostTable({ title, items, currency, total }) {
  return (
    <div className="glass-panel overflow-hidden p-5">
      <h4 className="mb-3 text-sm font-semibold text-white">{title}</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 uppercase tracking-wider text-slate-400">
              <th className="py-2 pr-3">Category</th>
              <th className="py-2 text-right">Estimate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-2.5 pr-3">
                  <div className="font-medium text-slate-100">{item.category}</div>
                  {item.notes && <div className="text-[11px] text-slate-400">{item.notes}</div>}
                </td>
                <td className="whitespace-nowrap py-2.5 text-right font-semibold text-violet-200">
                  {formatCurrency(item.estimatedAmount, currency)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-white/15">
              <td className="pt-3 text-xs font-bold text-white">Total</td>
              <td className="pt-3 text-right text-sm font-bold text-white">
                {formatCurrency(total, currency)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
