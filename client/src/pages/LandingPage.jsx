import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  BrainCircuit,
  Target,
  ShieldCheck,
  Presentation,
  TrendingUp,
  Map,
  CheckCircle2,
  Layers,
  Zap,
  Lock,
  FileDown,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: BrainCircuit,
    title: 'AI Feasibility Analyzer',
    description:
      'Get an honest 0–100 feasibility score backed by weighted scoring criteria, strengths, weaknesses, and actionable pivots.',
  },
  {
    icon: Target,
    title: 'Audience & Business Models',
    description:
      'Pinpoint primary segments, pain points, acquisition channels, and ranked monetization models tailored to your market.',
  },
  {
    icon: ShieldCheck,
    title: 'Honest Competitor Mapping',
    description:
      'Zero fabricated stats or pricing. Every competitor is tagged as known_example or hypothetical_archetype.',
  },
  {
    icon: Presentation,
    title: '12-Slide Pitch Deck Editor',
    description:
      'Generate, inline-edit, present fullscreen, save to Supabase, and export investor-ready slides in one click.',
  },
  {
    icon: TrendingUp,
    title: 'Financial Scenarios & Charts',
    description:
      'Visualize Conservative, Base, and Optimistic monthly projections in INR, USD, EUR, or GBP with Recharts.',
  },
  {
    icon: Map,
    title: '7-Phase Execution Roadmap',
    description:
      'Turn strategy into action from Idea Validation and MVP build to launch, feedback loops, and growth planning.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Describe Your Startup Idea',
    description:
      'Share the problem, target user, industry domain, location, currency, and starting budget using our guided Zod-validated form.',
  },
  {
    step: '02',
    title: 'Gemini 2.5 Flash Analyzes & Plans',
    description:
      'Our server-side AI engine builds a structured business plan, SWOT, competitor map, financial scenarios, and 12-slide deck.',
  },
  {
    step: '03',
    title: 'Edit, Present & Export PDF',
    description:
      'Refine slides inline, track all ventures in your analytics dashboard, and export print-ready PDFs for investors or hackathons.',
  },
];

const PREVIEW_TABS = [
  {
    id: 'summary',
    label: 'Feasibility',
    title: 'KisanGrid — Smart Cold-Storage Micro-Hubs',
    badge: 'AgriTech • India • INR',
    score: '78 / 100',
    bullets: [
      'Weighted evaluation flags strong post-harvest spoilage pain across Tier-2 agricultural clusters.',
      'Recommended Model: Hybrid Subscription + Pay-per-crate Storage Commission.',
      'Key Risk: Rural power uptime & seasonal utilization swings require modular solar backups.',
    ],
  },
  {
    id: 'swot',
    label: 'SWOT Matrix',
    title: 'Balanced Strategic Snapshot',
    badge: '4 Color-Coded Quadrants',
    score: 'Sample Preview',
    bullets: [
      'Strength: Lower spoilage losses create measurable ROI for farmer producer organizations.',
      'Weakness: Hardware capex demands tight pilot clustering before geographic expansion.',
      'Opportunity: Rising demand for farm-to-fork cold chain traceability from D2C grocers.',
    ],
  },
  {
    id: 'deck',
    label: '12-Slide Deck',
    title: 'Investor-Ready Narrative Flow',
    badge: 'Inline Editor + Fullscreen',
    score: '12 Slides',
    bullets: [
      'Slides 1–4: Title, Problem Statement, Proposed Solution & Product Overview.',
      'Slides 5–8: Target Market, Competitor Analysis, Business Model & Revenue Model.',
      'Slides 9–12: Marketing Strategy, Financial Overview, Roadmap & Future Vision.',
    ],
  },
];

const BENEFITS = [
  {
    icon: Zap,
    title: 'Hours Saved Per Venture',
    text: 'Go from raw napkin idea to a structured executive plan and slide deck in under a minute.',
  },
  {
    icon: Lock,
    title: 'Strict Security & RLS',
    text: 'Supabase Auth + PostgreSQL Row Level Security isolate every founder’s plans privately.',
  },
  {
    icon: Layers,
    title: 'Validated AI Outputs',
    text: 'Every Gemini JSON response passes strict Zod validation with automatic retry protection.',
  },
  {
    icon: FileDown,
    title: 'Print-Ready PDF Exports',
    text: 'Dedicated print stylesheets produce clean Business Plans, SWOT cards, Financials, and Decks.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('summary');
  const preview = PREVIEW_TABS.find((t) => t.id === activeTab) || PREVIEW_TABS[0];

  return (
    <div className="min-h-screen overflow-x-clip bg-navy-950 text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-white">
              How It Works
            </a>
            <a href="#preview" className="transition hover:text-white">
              Sample Preview
            </a>
            <a href="#benefits" className="transition hover:text-white">
              Benefits
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" className="btn-primary py-2 text-xs sm:text-sm">
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white sm:inline-flex"
                >
                  Log In
                </Link>
                <Link to="/signup" className="btn-primary py-2 text-xs sm:text-sm">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pb-28 lg:pt-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-[520px] max-w-5xl rounded-full bg-gradient-to-tr from-brand-violet/25 via-brand-indigo/15 to-brand-cyan/20 blur-[120px]"
        />

        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-purple/30 bg-brand-purple/10 px-4 py-1.5 text-xs font-medium text-violet-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-brand-purple" />
            Powered by Google Gemini 2.5 Flash & Supabase RLS
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            From One Idea to a{' '}
            <span className="gradient-text">Powerful Business Plan.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            PitchCraft AI transforms raw startup concepts into structured feasibility analyses,
            SWOT matrices, honest competitor maps, financial scenario charts, and editable
            12-slide investor pitch decks.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link to={user ? '/new-plan' : '/signup'} className="btn-primary w-full px-7 py-3.5 text-base sm:w-auto">
              Generate My Business Plan
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#preview" className="btn-secondary w-full px-6 py-3.5 text-base sm:w-auto">
              Explore Sample Output
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              No fabricated competitor stats
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              INR, USD, EUR & GBP support
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Print-ready PDF export
            </span>
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section id="features" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge-pill">Platform Capabilities</span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Everything founders need before pitching
            </h2>
            <p className="mt-3 text-slate-400">
              Built like a real SaaS workspace — structured Zod validation, persistent Supabase
              storage, Recharts visualizations, and strict AI integrity guardrails.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="glass-card group p-6 transition hover:-translate-y-1 hover:border-brand-purple/40"
              >
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-brand-purple/30 bg-brand-purple/10 text-violet-300 transition group-hover:shadow-glow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-white/10 bg-navy-900/40 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge-pill">How It Works</span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Three steps from spark to investor deck
            </h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ step, title, description }) => (
              <div key={step} className="glass-card relative p-6">
                <div className="text-4xl font-extrabold text-brand-purple/40">{step}</div>
                <h3 className="mt-3 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Plan Preview */}
      <section id="preview" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span className="badge-pill">Illustrative Sample Preview</span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Inspect the depth of every generated plan
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Preview example below is static for illustration. Real plans inside the app are
              generated live by Gemini 2.5 Flash and saved to your account.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {PREVIEW_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-brand-purple text-white shadow-glow-sm'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="glass-card mt-6 border-brand-purple/25 p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-violet-300">
                  {preview.badge}
                </p>
                <h3 className="mt-1 text-2xl font-bold text-white">{preview.title}</h3>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-1 text-sm font-semibold text-emerald-300">
                {preview.score}
              </span>
            </div>

            <ul className="mt-5 space-y-3">
              {preview.bullets.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-purple" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section id="benefits" className="border-t border-white/10 bg-navy-900/30 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="glass-panel p-5">
                <Icon className="h-5 w-5 text-brand-cyan" />
                <h3 className="mt-3 text-base font-semibold text-white">{title}</h3>
                <p className="mt-1.5 text-sm text-slate-400">{text}</p>
              </div>
            ))}
          </div>

          <div className="glass-card mt-14 flex flex-col items-center justify-between gap-6 border-brand-purple/30 bg-gradient-to-r from-brand-violet/20 via-navy-900/90 to-brand-indigo/20 p-8 text-center md:flex-row md:text-left">
            <div>
              <h3 className="text-2xl font-bold text-white">
                Ready to validate your next startup idea?
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Create your free workspace and generate a complete business plan + 12-slide deck.
              </p>
            </div>
            <Link to={user ? '/new-plan' : '/signup'} className="btn-primary shrink-0 px-6 py-3">
              Launch Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <BrandLogo size="sm" />
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} PitchCraft AI — From One Idea to a Powerful Business Plan.
          </p>
          <div className="flex gap-5 text-xs text-slate-400">
            <Link to="/login" className="hover:text-white">
              Log In
            </Link>
            <Link to="/signup" className="hover:text-white">
              Sign Up
            </Link>
            <a href="#features" className="hover:text-white">
              Features
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
