import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Captions,
  Compass,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { buildStoryChapters } from '../../engines/v24Engines';

export type TourMode = 'express' | 'cinematic' | 'interactive';

interface GuidedTourModalV24Props {
  open: boolean;
  lang: Lang;
  initialMode?: TourMode;
  onClose: () => void;
  onNavigate: (hash: string) => void;
  onOpenCv: () => void;
}

/** Optional soft Web Audio chime — STRICTLY OFF by default, only fires when user enables sound */
function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.03, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // ignore audio errors
  }
}

export const GuidedTourModalV24: React.FC<GuidedTourModalV24Props> = ({
  open,
  lang,
  initialMode = 'cinematic',
  onClose,
  onNavigate,
  onOpenCv,
}) => {
  const { data } = usePortfolioStore();
  const [mode, setMode] = useState<TourMode>(initialMode);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [soundOn, setSoundOn] = useState(false); // OFF by default
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, open]);

  const baseChapters = useMemo(() => buildStoryChapters({ name: data.profile.name, projects: data.projects, certifications: data.certifications, timeline: data.timeline, lang }), [data, lang]);

  const chapters = useMemo(() => {
    if (mode === 'express') {
      // Express Visit: 30-60s (4 chapters x 11s = 44s) for recruiters
      return [
        { ...baseChapters[0], durationSec: 11 },
        { ...baseChapters[3], durationSec: 12 },
        { ...baseChapters[2], durationSec: 11 },
        {
          id: 'express-contact',
          chapterLabelFr: '04 · CV & Contact',
          chapterLabelEn: '04 · CV & Contact',
          durationSec: 10,
          headlineFr: 'Disponible PFE · 1er février 2027 (4 mois)',
          headlineEn: 'Available for PFE · Feb 1, 2027 (4 months)',
          bodyFr: 'CV dynamique bilingue immédiatement téléchargeable, contact direct Gmail & LinkedIn.',
          bodyEn: 'Bilingual dynamic CV immediately downloadable, direct Gmail & LinkedIn contact.',
          highlightsFr: ['EMSI Tanger · 5e année', '3e place Forum Assur’Carrière 2026', 'Tanger / Rabat / Casablanca'],
          highlightsEn: ['EMSI Tangier · Final year', '3rd place Forum Assur’Carrière 2026', 'Tangier / Rabat / Casablanca'],
          targetHash: '#contact',
        },
      ];
    }
    if (mode === 'cinematic') {
      // Cinematic Tour: 90-120s (6 chapters totaling 96s)
      return [
        { ...baseChapters[0], durationSec: 15 },
        { ...baseChapters[1], durationSec: 16 },
        { ...baseChapters[2], durationSec: 16 },
        { ...baseChapters[3], durationSec: 18 },
        { ...baseChapters[4], durationSec: 18 },
        {
          id: 'cinematic-outro',
          chapterLabelFr: '06 · Dialogue & Contact',
          chapterLabelEn: '06 · Connect',
          durationSec: 13,
          headlineFr: 'Poursuivre l’échange',
          headlineEn: 'Continue the conversation',
          bodyFr: 'Ouvrez l’enveloppe scellée DR pour envoyer un message direct, ou téléchargez le CV dynamique.',
          bodyEn: 'Open the DR wax-sealed envelope to send a direct message, or download the dynamic CV.',
          highlightsFr: ['Email direct & LinkedIn', 'Enveloppe scellée DR', 'CV dynamique FR/EN'],
          highlightsEn: ['Direct email & LinkedIn', 'DR wax-sealed envelope', 'Bilingual dynamic CV'],
          targetHash: '#contact',
        },
      ];
    }
    return baseChapters;
  }, [baseChapters, mode]);

  const active = chapters[idx] ?? chapters[0];
  const totalSec = chapters.reduce((s, c) => s + c.durationSec, 0);

  useEffect(() => {
    setIdx(0);
    setElapsedSec(0);
    setPlaying(mode !== 'interactive');
  }, [mode, open]);

  useEffect(() => {
    if (!open || !playing || mode === 'interactive') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= active.durationSec) {
          if (idx + 1 < chapters.length) {
            setIdx((i) => i + 1);
            if (soundOn) playSoftChime();
            return 0;
          }
          setPlaying(false);
          return active.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [open, playing, mode, idx, active.durationSec, chapters.length, soundOn]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setIdx((i) => Math.min(chapters.length - 1, i + 1));
        setElapsedSec(0);
      }
      if (e.key === 'ArrowLeft') {
        setIdx((i) => Math.max(0, i - 1));
        setElapsedSec(0);
      }
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, chapters.length, onClose]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore fullscreen restrictions
    }
  };

  if (!open) return null;

  const pct = Math.min(100, Math.round((elapsedSec / Math.max(1, active.durationSec)) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'fr' ? 'Visites guidées interactives' : 'Interactive Guided Tours'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0E1B]/70 p-4 backdrop-blur-md"
    >
      <div
        ref={containerRef}
        className="w-full max-w-3xl overflow-hidden rounded-[2rem] border border-[#D9B78C]/40 bg-gradient-to-br from-[#FFF9FB] via-[#FFF0F5] to-[#F9E3EC] shadow-2xl"
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-burgundy/15 px-6 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-burgundy" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-burgundy">
              {lang === 'fr' ? `Visite guidée · ${totalSec}s` : `Guided Tour · ${totalSec}s`}
            </span>
          </div>

          {/* Mode switcher: Express / Cinematic / Interactive */}
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-burgundy/20 bg-white/80 p-0.5 text-[11px] font-semibold">
            {(
              [
                ['express', lang === 'fr' ? 'Express (45s)' : 'Express (45s)'],
                ['cinematic', lang === 'fr' ? 'Cinématique (96s)' : 'Cinematic (96s)'],
                ['interactive', lang === 'fr' ? 'Libre' : 'Free'],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-full px-3 py-1 transition-colors ${
                  mode === m ? 'bg-burgundy text-pearl' : 'text-burgundy hover:bg-burgundy/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSubtitlesOn((s) => !s)}
              aria-label={lang === 'fr' ? 'Activer ou masquer les sous-titres' : 'Toggle subtitles'}
              aria-pressed={subtitlesOn}
              className={`rounded-full border p-1.5 transition-colors ${
                subtitlesOn ? 'border-burgundy bg-burgundy text-pearl' : 'border-burgundy/20 bg-white/80 text-burgundy'
              }`}
            >
              <Captions className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                if (next) playSoftChime();
              }}
              aria-label={lang === 'fr' ? 'Son optionnel (désactivé par défaut)' : 'Optional sound (off by default)'}
              aria-pressed={soundOn}
              className={`rounded-full border p-1.5 transition-colors ${
                soundOn ? 'border-burgundy bg-burgundy text-pearl' : 'border-burgundy/20 bg-white/80 text-burgundy'
              }`}
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={lang === 'fr' ? 'Plein écran' : 'Fullscreen'}
              className="rounded-full border border-burgundy/20 bg-white/80 p-1.5 text-burgundy hover:bg-burgundy hover:text-pearl"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
              className="rounded-full border border-burgundy/20 bg-white/80 p-1.5 text-burgundy hover:bg-burgundy hover:text-pearl"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Chapter progress segments */}
        <div className="grid gap-1.5 px-6 pt-4" style={{ gridTemplateColumns: `repeat(${chapters.length}, minmax(0, 1fr))` }}>
          {chapters.map((ch, i) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                setIdx(i);
                setElapsedSec(0);
              }}
              className="group text-left"
              aria-label={lang === 'fr' ? ch.chapterLabelFr : ch.chapterLabelEn}
            >
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-burgundy/15">
                <div
                  className="h-full rounded-full bg-burgundy transition-all duration-300"
                  style={{ width: i < idx ? '100%' : i === idx ? `${mode === 'interactive' ? 100 : pct}%` : '0%' }}
                />
              </div>
              <span className={`mt-1 block truncate font-mono text-[10px] ${i === idx ? 'font-bold text-burgundy' : 'text-muted'}`}>
                {lang === 'fr' ? ch.chapterLabelFr : ch.chapterLabelEn}
              </span>
            </button>
          ))}
        </div>

        {/* Slide Content */}
        <div className="px-6 py-6 sm:px-8">
          <div className="rounded-3xl border border-white/80 bg-white/85 p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-burgundy">
                {lang === 'fr' ? active.chapterLabelFr : active.chapterLabelEn}
              </span>
              <span className="rounded-full bg-[#FBEAF1] px-2.5 py-0.5 font-mono text-[10px] text-burgundy">
                {lang === 'fr' ? 'Synchronisé · Source centrale' : 'Synced · Central source'}
              </span>
            </div>

            <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-ink">
              {lang === 'fr' ? active.headlineFr : active.headlineEn}
            </h3>

            {subtitlesOn && (
              <p className="mt-3 rounded-2xl border border-burgundy/10 bg-[#FFF7FA] px-4 py-3 text-sm leading-relaxed text-ink">
                {lang === 'fr' ? active.bodyFr : active.bodyEn}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {(lang === 'fr' ? active.highlightsFr : active.highlightsEn).map((h) => (
                <span
                  key={h}
                  className="rounded-full border border-burgundy/20 bg-white px-3 py-1 text-xs font-medium text-burgundy"
                >
                  {h}
                </span>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate(active.targetHash ?? '#chapter-01');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-burgundy/10 px-4 py-2 text-xs font-semibold text-burgundy hover:bg-burgundy hover:text-pearl transition-colors"
              >
                <Compass className="h-3.5 w-3.5" />
                {lang === 'fr' ? 'Aller à ce chapitre' : 'Jump to this chapter'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {mode === 'express' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCv();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-semibold text-pearl hover:bg-burgundy/90 transition-colors"
                >
                  {lang === 'fr' ? 'Ouvrir le CV dynamique' : 'Open dynamic CV'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Transport controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-burgundy/15 bg-white/75 px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIdx((i) => Math.max(0, i - 1));
                setElapsedSec(0);
              }}
              disabled={idx === 0}
              aria-label={lang === 'fr' ? 'Précédent' : 'Previous'}
              className="rounded-full border border-burgundy/25 bg-white p-2 text-burgundy disabled:opacity-40 hover:bg-burgundy/10"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? (lang === 'fr' ? 'Pause' : 'Pause') : (lang === 'fr' ? 'Lecture' : 'Play')}
              className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-semibold text-pearl hover:bg-burgundy/90"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? (lang === 'fr' ? 'Pause' : 'Pause') : (lang === 'fr' ? 'Lecture' : 'Play')}
            </button>

            <button
              type="button"
              onClick={() => {
                setIdx((i) => Math.min(chapters.length - 1, i + 1));
                setElapsedSec(0);
              }}
              disabled={idx === chapters.length - 1}
              aria-label={lang === 'fr' ? 'Suivant' : 'Next'}
              className="rounded-full border border-burgundy/25 bg-white p-2 text-burgundy disabled:opacity-40 hover:bg-burgundy/10"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <span className="font-mono text-[11px] text-muted">
            {idx + 1} / {chapters.length} · {mode === 'interactive' ? (lang === 'fr' ? 'Exploration libre' : 'Free mode') : `${elapsedSec}s / ${active.durationSec}s`}
          </span>
        </div>
      </div>
    </div>
  );
};
