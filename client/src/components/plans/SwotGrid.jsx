import { ShieldCheck, AlertTriangle, Sparkles, Flame } from 'lucide-react';

const QUADRANTS = [
  {
    key: 'strengths',
    title: 'Strengths',
    subtitle: 'Internal Advantages',
    icon: ShieldCheck,
    border: 'border-emerald-500/35',
    bg: 'bg-emerald-500/[0.07]',
    badge: 'bg-emerald-500/20 text-emerald-300',
    dot: 'bg-emerald-400',
  },
  {
    key: 'weaknesses',
    title: 'Weaknesses',
    subtitle: 'Internal Gaps & Risks',
    icon: AlertTriangle,
    border: 'border-amber-500/35',
    bg: 'bg-amber-500/[0.07]',
    badge: 'bg-amber-500/20 text-amber-300',
    dot: 'bg-amber-400',
  },
  {
    key: 'opportunities',
    title: 'Opportunities',
    subtitle: 'External Tailwinds',
    icon: Sparkles,
    border: 'border-sky-500/35',
    bg: 'bg-sky-500/[0.07]',
    badge: 'bg-sky-500/20 text-sky-300',
    dot: 'bg-sky-400',
  },
  {
    key: 'threats',
    title: 'Threats',
    subtitle: 'External Pressures',
    icon: Flame,
    border: 'border-rose-500/35',
    bg: 'bg-rose-500/[0.07]',
    badge: 'bg-rose-500/20 text-rose-300',
    dot: 'bg-rose-400',
  },
];

export function SwotGrid({ swot }) {
  if (!swot) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {QUADRANTS.map(({ key, title, subtitle, icon: Icon, border, bg, badge, dot }) => {
        const items = Array.isArray(swot[key]) ? swot[key] : [];
        return (
          <div key={key} className={`rounded-2xl border p-5 ${border} ${bg}`}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white">{title}</h3>
                <p className="text-xs text-slate-400">{subtitle}</p>
              </div>
              <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${badge}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <ul className="space-y-2.5">
              {items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
