import { Sparkles } from 'lucide-react';

export function BrandLogo({ size = 'md', showTagline = false }) {
  const iconWrap = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`${iconWrap} flex items-center justify-center bg-gradient-to-br from-brand-violet via-brand-purple to-brand-cyan shadow-glow-sm`}
      >
        <Sparkles className={size === 'sm' ? 'h-4 w-4 text-white' : 'h-5 w-5 text-white'} />
      </div>
      <div className="leading-tight">
        <div className={`${textSize} font-bold tracking-tight text-white`}>
          PitchCraft <span className="gradient-text">AI</span>
        </div>
        {showTagline && (
          <div className="text-[11px] text-slate-400">Idea to Business Plan</div>
        )}
      </div>
    </div>
  );
}
