import { ShieldAlert, CheckCircle2, Info } from 'lucide-react';

export function CompetitorSection({ competitorAnalysis }) {
  if (!competitorAnalysis) return null;

  const competitors = competitorAnalysis.competitors || [];

  return (
    <div className="space-y-5">
      <div className="glass-panel flex items-start gap-3 border-amber-500/25 bg-amber-500/[0.06] p-4 text-xs text-amber-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <div>
          <p className="font-semibold text-amber-200">Integrity & Source Tagging Rule</p>
          <p className="mt-0.5 opacity-90">
            {competitorAnalysis.methodologyNote ||
              'No fabricated company statistics or pricing are included. Every competitor is tagged as known_example or hypothetical_archetype.'}
          </p>
        </div>
      </div>

      {competitorAnalysis.positioningOverview && (
        <p className="text-sm leading-relaxed text-slate-300">
          {competitorAnalysis.positioningOverview}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {competitors.map((comp, idx) => {
          const isKnown = comp.sourceType === 'known_example';
          return (
            <div key={idx} className="glass-panel flex flex-col p-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h4 className="text-base font-bold text-white">{comp.name}</h4>
                  <p className="mt-0.5 text-xs capitalize text-slate-400">
                    {comp.type} competitor • {comp.marketPositioning}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    isKnown
                      ? 'border-sky-500/35 bg-sky-500/15 text-sky-200'
                      : 'border-violet-500/35 bg-violet-500/15 text-violet-200'
                  }`}
                >
                  {comp.sourceType}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-300">{comp.overview}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-300">
                    Strengths
                  </p>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {(comp.strengths || []).map((s, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-amber-300">
                    Weaknesses
                  </p>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {(comp.weaknesses || []).map((w, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-brand-purple/25 bg-brand-purple/10 p-3 text-xs text-violet-100">
                <span className="font-semibold text-violet-300">Differentiation Wedge: </span>
                {comp.differentiationOpportunity}
              </div>
            </div>
          );
        })}
      </div>

      {competitorAnalysis.differentiationOpportunities?.length > 0 && (
        <div className="glass-panel p-5">
          <h4 className="mb-2.5 text-sm font-semibold text-white">
            Strategic Differentiation Opportunities
          </h4>
          <ul className="grid gap-2 sm:grid-cols-2">
            {competitorAnalysis.differentiationOpportunities.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-cyan" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
