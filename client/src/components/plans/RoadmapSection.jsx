import { CheckSquare, Flag } from 'lucide-react';

export function RoadmapSection({ phases }) {
  if (!Array.isArray(phases) || phases.length === 0) return null;

  return (
    <div className="relative space-y-4 before:absolute before:bottom-4 before:left-4 before:top-4 before:w-px before:bg-gradient-to-b before:from-brand-purple before:via-brand-indigo/60 before:to-brand-cyan sm:before:left-5">
      {phases.map((item, idx) => (
        <div key={idx} className="relative pl-11 sm:pl-14">
          <span className="absolute left-1.5 top-4 flex h-5 w-5 items-center justify-center rounded-full border border-brand-purple/60 bg-navy-900 text-[10px] font-bold text-violet-200 sm:left-2.5 sm:h-6 sm:w-6">
            {idx + 1}
          </span>
          <div className="glass-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-base font-bold text-white">{item.phase}</h4>
              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-medium text-cyan-200">
                {item.timeline}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-slate-300">{item.objective}</p>
            <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {(item.tasks || []).map((task, tIdx) => (
                <li key={tIdx} className="flex items-start gap-2 text-xs text-slate-300">
                  <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-purple" />
                  <span>{task}</span>
                </li>
              ))}
            </ul>
            {item.milestone && (
              <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-2.5 text-xs text-emerald-300">
                <Flag className="h-3.5 w-3.5 shrink-0" />
                <span className="font-medium">Milestone:</span> {item.milestone}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
