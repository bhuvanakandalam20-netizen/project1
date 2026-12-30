import { getScoreTone } from '../../constants/domains';

export function ScoreBadge({ score, showLabel = false, size = 'md' }) {
  const num = typeof score === 'number' ? Math.round(score) : null;
  if (num === null) {
    return (
      <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-slate-400">
        N/A
      </span>
    );
  }
  const tone = getScoreTone(num);
  const pad = size === 'lg' ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${tone.border} ${tone.bg} ${tone.text} ${pad}`}
    >
      <span>{num}/100</span>
      {showLabel && <span className="font-medium opacity-90">• {tone.label}</span>}
    </span>
  );
}
