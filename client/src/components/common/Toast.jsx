import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export function Toast({ type = 'success', message, onClose }) {
  if (!message) return null;
  const isError = type === 'error';

  return (
    <div
      className={`no-print fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl ${
        isError
          ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
          : 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
      }`}
      role="status"
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
      )}
      <span className="flex-1 leading-snug">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-slate-300 transition hover:text-white"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
