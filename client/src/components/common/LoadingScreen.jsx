import { Loader2 } from 'lucide-react';

export function LoadingScreen({ message = 'Loading PitchCraft AI...', subMessage = '' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-purple/30 bg-brand-purple/10 shadow-glow-sm">
        <Loader2 className="h-8 w-8 animate-spin text-brand-purple" />
      </div>
      <div>
        <p className="text-base font-semibold text-white">{message}</p>
        {subMessage && <p className="mt-1 text-sm text-slate-400">{subMessage}</p>}
      </div>
    </div>
  );
}
