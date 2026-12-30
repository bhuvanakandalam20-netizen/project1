import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  RefreshCw,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Printer,
  Plus,
  Trash2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { Toast } from '../components/common/Toast';
import { apiClient } from '../services/apiClient';

export default function PitchDeckPage() {
  const { id } = useParams();

  const [plan, setPlan] = useState(null);
  const [deckTitle, setDeckTitle] = useState('');
  const [slides, setSlides] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiClient
      .getPlan(id)
      .then((data) => {
        if (!active) return;
        setPlan(data.plan);
        setDeckTitle(data.pitchDeck?.deck_title || `${data.plan.title} — Investor Pitch Deck`);
        setSlides(Array.isArray(data.pitchDeck?.slides_json) ? data.pitchDeck.slides_json : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load pitch deck.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  // Keyboard navigation in fullscreen presentation mode
  const handleKeyDown = useCallback(
    (e) => {
      if (!presenting) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Escape') {
        setPresenting(false);
      }
    },
    [presenting, slides.length]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const activeSlide = slides[activeIndex] || null;

  const updateSlideField = (field, value) => {
    setSlides((prev) =>
      prev.map((slide, idx) => (idx === activeIndex ? { ...slide, [field]: value } : slide))
    );
    setDirty(true);
  };

  const updateBullet = (bulletIdx, value) => {
    setSlides((prev) =>
      prev.map((slide, idx) => {
        if (idx !== activeIndex) return slide;
        const nextPoints = [...(slide.keyPoints || [])];
        nextPoints[bulletIdx] = value;
        return { ...slide, keyPoints: nextPoints };
      })
    );
    setDirty(true);
  };

  const addBullet = () => {
    if (!activeSlide || (activeSlide.keyPoints?.length || 0) >= 8) return;
    updateSlideField('keyPoints', [...(activeSlide.keyPoints || []), 'New key talking point']);
  };

  const removeBullet = (bulletIdx) => {
    if (!activeSlide || (activeSlide.keyPoints?.length || 0) <= 1) return;
    updateSlideField(
      'keyPoints',
      activeSlide.keyPoints.filter((_, idx) => idx !== bulletIdx)
    );
  };

  const updateMetric = (field, value) => {
    setSlides((prev) =>
      prev.map((slide, idx) => {
        if (idx !== activeIndex) return slide;
        const current = slide.metricHighlight || { label: '', value: '', isIllustrative: true };
        return { ...slide, metricHighlight: { ...current, [field]: value } };
      })
    );
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const normalized = slides.map((s, idx) => ({
        ...s,
        slideNumber: idx + 1,
        keyPoints: (s.keyPoints || []).filter((k) => k.trim().length > 0),
      }));
      const { pitchDeck } = await apiClient.savePitchDeck(id, {
        deckTitle,
        slides: normalized,
      });
      setDeckTitle(pitchDeck.deck_title);
      setSlides(pitchDeck.slides_json);
      setDirty(false);
      setToast({ type: 'success', message: 'Pitch deck saved to Supabase!' });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Failed to save pitch deck.' });
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const { pitchDeck, isDemo } = await apiClient.regeneratePitchDeck(id);
      setDeckTitle(pitchDeck.deck_title);
      setSlides(pitchDeck.slides_json);
      setActiveIndex(0);
      setDirty(false);
      setToast({
        type: 'success',
        message: isDemo
          ? 'Regenerated 12 slides in Demo Mode.'
          : '12-slide pitch deck regenerated with Gemini AI!',
      });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Could not regenerate pitch deck.' });
    } finally {
      setRegenerating(false);
    }
  };

  const handleExportPdf = () => {
    document.body.classList.add('print-landscape');
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.body.classList.remove('print-landscape');
      }, 300);
    }, 80);
  };

  if (loading) {
    return (
      <AppLayout>
        <LoadingScreen message="Loading 12-slide pitch deck editor..." />
      </AppLayout>
    );
  }

  if (error || !plan) {
    return (
      <AppLayout>
        <div className="glass-card border-rose-500/30 bg-rose-500/10 p-6 text-rose-200">
          <p className="font-semibold">{error || 'Pitch deck not found.'}</p>
          <Link to="/plans" className="btn-secondary mt-4">
            <ArrowLeft className="h-4 w-4" />
            Back to Plans
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {/* Fullscreen Presentation Overlay */}
      {presenting && activeSlide && (
        <div className="no-print fixed inset-0 z-50 flex flex-col justify-between bg-navy-950 p-6 sm:p-12">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-widest text-violet-300">
              Slide {activeSlide.slideNumber} of {slides.length} • {activeSlide.sectionType}
            </div>
            <button
              type="button"
              onClick={() => setPresenting(false)}
              className="btn-secondary py-2 text-xs"
            >
              <Minimize2 className="h-4 w-4" />
              Exit Presentation (Esc)
            </button>
          </div>

          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center py-8">
            <div className="glass-card border-brand-purple/35 bg-gradient-to-br from-navy-900 via-navy-900/95 to-brand-violet/20 p-10 sm:p-14">
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="max-w-3xl">
                  <span className="badge-pill">{activeSlide.sectionType}</span>
                  <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-5xl">
                    {activeSlide.title}
                  </h2>
                  {activeSlide.subtitle && (
                    <p className="mt-3 text-lg text-slate-300">{activeSlide.subtitle}</p>
                  )}
                </div>
                {activeSlide.metricHighlight?.value && (
                  <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-5 py-4 text-center">
                    <p className="text-xs uppercase tracking-wider text-cyan-200">
                      {activeSlide.metricHighlight.label || 'Highlight'}
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-white">
                      {activeSlide.metricHighlight.value}
                    </p>
                    {activeSlide.metricHighlight.isIllustrative && (
                      <p className="mt-0.5 text-[10px] text-cyan-200/70">Illustrative</p>
                    )}
                  </div>
                )}
              </div>

              <ul className="mt-8 space-y-4">
                {(activeSlide.keyPoints || []).map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-3.5 text-lg text-slate-100">
                    <span className="mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-purple" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              className="btn-secondary"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <span className="text-xs text-slate-400">
              Use Arrow keys to navigate • Space for next
            </span>
            <button
              type="button"
              disabled={activeIndex >= slides.length - 1}
              onClick={() => setActiveIndex((i) => Math.min(slides.length - 1, i + 1))}
              className="btn-primary"
            >
              Next Slide
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Editor Header */}
      <div className="no-print mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/plans/${plan.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Business Plan
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRegenerate}
              disabled={regenerating || saving}
              className="btn-secondary py-2 text-xs"
            >
              {regenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Regenerate 12 Slides
            </button>
            <button
              type="button"
              onClick={() => setPresenting(true)}
              disabled={slides.length === 0}
              className="btn-secondary py-2 text-xs"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Present Fullscreen
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={slides.length === 0}
              className="btn-secondary py-2 text-xs"
            >
              <Printer className="h-3.5 w-3.5" />
              Export PDF
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || slides.length !== 12}
              className="btn-primary py-2 text-xs"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {dirty ? 'Save Changes *' : 'Save Deck'}
            </button>
          </div>
        </div>

        <div className="glass-card flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label htmlFor="deckTitle" className="sr-only">
              Pitch Deck Title
            </label>
            <input
              id="deckTitle"
              type="text"
              value={deckTitle}
              onChange={(e) => {
                setDeckTitle(e.target.value);
                setDirty(true);
              }}
              className="w-full bg-transparent text-xl font-bold text-white focus:outline-none"
            />
          </div>
          <span className="badge-pill shrink-0">
            <Sparkles className="h-3.5 w-3.5" />
            {slides.length} Slides
          </span>
        </div>
      </div>

      {/* Main Editor Grid */}
      {slides.length === 0 ? (
        <div className="no-print glass-card flex flex-col items-center justify-center p-12 text-center">
          <p className="text-base font-semibold text-white">No pitch deck slides found yet.</p>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={regenerating}
            className="btn-primary mt-4"
          >
            {regenerating ? 'Generating...' : 'Generate 12-Slide Pitch Deck'}
          </button>
        </div>
      ) : (
        <div className="no-print grid gap-6 lg:grid-cols-12">
          {/* Slide Thumbnails Rail */}
          <div className="lg:col-span-3">
            <div className="glass-card max-h-[75vh] space-y-2 overflow-y-auto p-3">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isActive
                        ? 'border-brand-purple/60 bg-brand-purple/15 shadow-glow-sm'
                        : 'border-white/5 bg-white/[0.02] hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-violet-300">
                        Slide {slide.slideNumber}
                      </span>
                      <span className="truncate pl-2 text-slate-400">{slide.sectionType}</span>
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold text-white">
                      {slide.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Slide Preview + Inline Editor */}
          <div className="space-y-6 lg:col-span-9">
            {activeSlide && (
              <>
                {/* Visual Slide Stage */}
                <div className="glass-card border-brand-purple/30 bg-gradient-to-br from-navy-900 via-navy-900/90 to-brand-violet/15 p-7 sm:p-10">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-2xl">
                      <span className="badge-pill text-[11px]">
                        {activeSlide.slideNumber} / 12 • {activeSlide.sectionType}
                      </span>
                      <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
                        {activeSlide.title}
                      </h2>
                      {activeSlide.subtitle && (
                        <p className="mt-2 text-sm text-slate-300">{activeSlide.subtitle}</p>
                      )}
                    </div>
                    {activeSlide.metricHighlight?.value && (
                      <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-cyan-200">
                          {activeSlide.metricHighlight.label || 'Metric'}
                        </p>
                        <p className="mt-0.5 text-xl font-extrabold text-white">
                          {activeSlide.metricHighlight.value}
                        </p>
                      </div>
                    )}
                  </div>

                  <ul className="mt-6 space-y-2.5">
                    {(activeSlide.keyPoints || []).map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-purple" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Inline Editor Controls */}
                <div className="glass-card space-y-4 p-6">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-violet-300">
                    Inline Slide Editor — Slide {activeSlide.slideNumber}
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Slide Title
                      </label>
                      <input
                        type="text"
                        value={activeSlide.title || ''}
                        onChange={(e) => updateSlideField('title', e.target.value)}
                        className="glass-input"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Subtitle
                      </label>
                      <input
                        type="text"
                        value={activeSlide.subtitle || ''}
                        onChange={(e) => updateSlideField('subtitle', e.target.value)}
                        className="glass-input"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Highlight Metric Label
                      </label>
                      <input
                        type="text"
                        value={activeSlide.metricHighlight?.label || ''}
                        onChange={(e) => updateMetric('label', e.target.value)}
                        placeholder="e.g., Feasibility"
                        className="glass-input"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Highlight Metric Value
                      </label>
                      <input
                        type="text"
                        value={activeSlide.metricHighlight?.value || ''}
                        onChange={(e) => updateMetric('value', e.target.value)}
                        placeholder="e.g., 78 / 100"
                        className="glass-input"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-300">
                        Key Talking Points (1–8 bullets)
                      </label>
                      <button
                        type="button"
                        onClick={addBullet}
                        disabled={(activeSlide.keyPoints?.length || 0) >= 8}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-violet-300 hover:text-violet-200 disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Bullet
                      </button>
                    </div>
                    <div className="space-y-2">
                      {(activeSlide.keyPoints || []).map((pt, bIdx) => (
                        <div key={bIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={pt}
                            onChange={(e) => updateBullet(bIdx, e.target.value)}
                            className="glass-input"
                          />
                          <button
                            type="button"
                            onClick={() => removeBullet(bIdx)}
                            disabled={(activeSlide.keyPoints?.length || 0) <= 1}
                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-30"
                            aria-label="Remove bullet"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Speaker Notes
                    </label>
                    <textarea
                      rows={3}
                      value={activeSlide.speakerNotes || ''}
                      onChange={(e) => updateSlideField('speakerNotes', e.target.value)}
                      className="glass-input"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Print-Only All 12 Slides Layout */}
      <div className="print-only">
        {slides.map((slide) => (
          <div key={slide.slideNumber} className="print-slide-page">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest">
                {deckTitle} • Slide {slide.slideNumber} of 12 • {slide.sectionType}
              </p>
              <h2 className="mt-4 text-3xl font-extrabold">{slide.title}</h2>
              {slide.subtitle && <p className="mt-2 text-base">{slide.subtitle}</p>}
              <ul className="mt-8 space-y-3 text-base">
                {(slide.keyPoints || []).map((pt, idx) => (
                  <li key={idx}>• {pt}</li>
                ))}
              </ul>
            </div>
            {slide.speakerNotes && (
              <div className="mt-8 border-t pt-3 text-xs">
                <strong>Speaker Notes:</strong> {slide.speakerNotes}
              </div>
            )}
          </div>
        ))}
      </div>

      <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
    </AppLayout>
  );
}
