import { X } from 'lucide-react';

export function Modal({ open, title, onClose, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`glass-card relative w-full ${maxWidth} max-h-[90vh] overflow-y-auto border-white/15 bg-navy-900 p-6`}
      >
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-white/10 pb-3">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
