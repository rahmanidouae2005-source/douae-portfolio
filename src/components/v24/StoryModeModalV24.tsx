import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { buildStoryChapters } from '../../engines/v24Engines';

interface StoryModeModalV24Props {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onNavigate: (hash: string) => void;
}

export const StoryModeModalV24: React.FC<StoryModeModalV24Props> = ({
  open,
  lang,
  onClose,
  onNavigate,
}) => {
  const { data, publishedProjects, publishedCertifications, publishedTimeline } = usePortfolioStore();
  const chapters = useMemo(
    () =>
      buildStoryChapters({
        name: data.profile.name,
        projects: publishedProjects,
        certifications: publishedCertifications,
        timeline: publishedTimeline,
        lang,
      }),
    [data.profile.name, publishedProjects, publishedCertifications, publishedTimeline, lang]
  );

  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) return;
    setIdx(0);
    setProgress(0);
    setPlaying(true);
  }, [open]);

  useEffect(() => {
    if (!open || !playing) return;
    const durationMs = (chapters[idx]?.durationSec ?? 15) * 1000;
    const stepMs = 100;
    const id = window.setInterval(() => {
      setProgress((p) => {
        const next = p + (stepMs / durationMs) * 100;
        if (next >= 100) {
          if (idx < chapters.length - 1) {
            setIdx((i) => i + 1);
            return 0;
          }
          setPlaying(false);
          return 100;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [open, playing, idx, chapters]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        setIdx((i) => Math.min(chapters.length - 1, i + 1));
        setProgress(0);
      } else if (e.key === 'ArrowLeft') {
        setIdx((i) => Math.max(0, i - 1));
        setProgress(0);
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, chapters.length, onClose]);

  if (!open) return null;
  const current = chapters[idx];
  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/70 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'fr' ? 'Mon histoire en 60 secondes' : 'My Story in 60 Seconds'}
    >
      <div className="relative w-full max-w-2xl rounded-3xl bg-ivory border border-burgundy/30 shadow-2xl overflow-hidden">
        {/* Top segmented progress bars */}
        <div className="px-6 pt-5 flex gap-1.5">
          {chapters.map((ch, i) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                setIdx(i);
                setProgress(0);
              }}
              aria-label={lang === 'fr' ? ch.kickerFr : ch.kickerEn}
              className="flex-1 h-1.5 rounded-full bg-ballet/60 overflow-hidden cursor-pointer"
            >
              <div
                className="h-full bg-burgundy transition-all duration-100"
                style={{ width: i < idx ? '100%' : i === idx ? progress + '%' : '0%' }}
              />
            </button>
          ))}
        </div>

        {/* Header */}
        <div className="px-6 pt-4 pb-3 flex items-center justify-between border-b border-line/70">
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-burgundy font-semibold">
            {lang === 'fr' ? current.kickerFr : current.kickerEn} · {idx + 1}/{chapters.length}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full border border-line bg-white text-ink hover:border-burgundy"
            aria-label={lang === 'fr' ? 'Fermer le mode histoire' : 'Close story mode'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Story Body */}
        <div className="p-6 sm:p-8 space-y-5 min-h-[290px]">
          <h2 className="font-serif text-2xl sm:text-3xl text-ink leading-snug">
            {lang === 'fr' ? current.titleFr : current.titleEn}
          </h2>
          <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
            {lang === 'fr' ? current.narrationFr : current.narrationEn}
          </p>
          <ul className="space-y-2">
            {(lang === 'fr' ? current.highlightsFr : current.highlightsEn).map((h, i) => (
              <li key={i} className="text-xs sm:text-sm text-ink flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-burgundy shrink-0 mt-0.5" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Controls Footer */}
        <div className="px-6 py-4 bg-pearl/80 border-t border-line/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIdx((i) => Math.max(0, i - 1));
                setProgress(0);
              }}
              disabled={idx === 0}
              className="p-2 rounded-full border border-line bg-white text-ink disabled:opacity-40 hover:border-burgundy"
              aria-label={lang === 'fr' ? 'Chapitre précédent' : 'Previous chapter'}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-burgundy text-pearl text-xs font-medium"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{playing ? (lang === 'fr' ? 'Pause' : 'Pause') : lang === 'fr' ? 'Lire' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIdx((i) => Math.min(chapters.length - 1, i + 1));
                setProgress(0);
              }}
              disabled={idx === chapters.length - 1}
              className="p-2 rounded-full border border-line bg-white text-ink disabled:opacity-40 hover:border-burgundy"
              aria-label={lang === 'fr' ? 'Chapitre suivant' : 'Next chapter'}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate(current.ctaHash);
            }}
            className="text-xs font-medium text-burgundy underline decoration-champagne underline-offset-4 hover:text-ink"
          >
            {lang === 'fr' ? current.ctaLabelFr : current.ctaLabelEn} →
          </button>
        </div>
      </div>
    </div>
  );
};
