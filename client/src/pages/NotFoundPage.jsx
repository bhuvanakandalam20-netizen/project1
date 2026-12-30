import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-950 px-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-purple/30 bg-brand-purple/10 text-violet-300 shadow-glow-sm">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="text-5xl font-extrabold text-white">404</h1>
      <p className="mt-2 text-lg font-semibold text-slate-200">Page not found</p>
      <p className="mt-1 max-w-sm text-sm text-slate-400">
        The PitchCraft AI route you requested doesn&apos;t exist or may have moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}
