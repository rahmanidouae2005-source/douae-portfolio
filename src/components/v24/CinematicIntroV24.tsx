import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Briefcase, FastForward, FlaskConical, Sparkles } from 'lucide-react';
import { Lang } from '../../data/types';

export type IntroEntryAction = 'world' | 'lab' | 'recruiter';

interface CinematicIntroV24Props {
  open: boolean;
  lang: Lang;
  initialDurationSec?: number;
  onEnter: (action: IntroEntryAction) => void;
}

const INTRO_SEEN_KEY = 'dr-v24-intro-seen';

export function hasSeenIntro(): boolean {
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  try {
    window.localStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export function readIntroDurationFromUrl(fallback = 12): number {
  try {
    const raw = new URLSearchParams(window.location.search).get('introDuration');
    if (!raw) return fallback;
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 1 && n <= 24) return n;
  } catch {
    // ignore
  }
  return fallback;
}

export const CinematicIntroV24: React.FC<CinematicIntroV24Props> = ({
  open,
  lang,
  initialDurationSec = 12,
  onEnter,
}) => {
  const [durationSec, setDurationSec] = useState<number>(() => readIntroDurationFromUrl(initialDurationSec));
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [exiting, setExiting] = useState<boolean>(false);
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.5 });
  const [ripple, setRipple] = useState<{ x: number; y: number; id: number } | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const isCompactDevice = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    []
  );
  const startRef = useRef<number>(0);
  const [particlesReady, setParticlesReady] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  useEffect(() => {
    if (!open || reducedMotion) return;
    let idle: number | undefined;
    let timer: number | undefined;
    const frame = window.requestAnimationFrame(() => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };
      if (w.requestIdleCallback) idle = w.requestIdleCallback(() => setParticlesReady(true), { timeout: 600 });
      else timer = window.setTimeout(() => setParticlesReady(true), 250);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      const w = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idle !== undefined) w.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [open, reducedMotion]);

  // Reset & run 0 -> durationSec timeline when opened (NEVER auto-dismisses at 100%)
  useEffect(() => {
    if (!open) return;
    setExiting(false);
    if (reducedMotion) {
      setElapsedMs(durationSec * 1000);
      return;
    }
    setElapsedMs(0);
    startRef.current = performance.now();
    const totalMs = durationSec * 1000;
    let lastPaint = 0;

    const tick = (now: number) => {
      if (document.hidden) {
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }
      const next = Math.min(totalMs, now - startRef.current);
      if (next >= totalMs || now - lastPaint >= 33) {
        lastPaint = now;
        setElapsedMs(next);
      }
      if (next < totalMs) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [open, durationSec, reducedMotion]);

  const triggerExit = useCallback(
    (action: IntroEntryAction) => {
      if (exiting) return;
      markIntroSeen();
      if (reducedMotion) {
        onEnter(action);
        return;
      }
      setExiting(true);
      window.setTimeout(() => {
        onEnter(action);
      }, 520);
    },
    [exiting, onEnter, reducedMotion]
  );

  // Explicit Enter key triggers entry (never accidental space/click on background)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.target === document.body || (e.target as HTMLElement)?.dataset?.introRoot === 'true')) {
        e.preventDefault();
        triggerExit('world');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, triggerExit]);

  if (!open) return null;

  const progress = Math.min(1, durationSec > 0 ? elapsedMs / (durationSec * 1000) : 1);
  // 4 acts: 0-0.25 silk, 0.25-0.50 DR stroke, 0.50-0.75 sculpture morph, 0.75-1.00 editorial reveal + living idle
  const monogramDraw = Math.max(0, Math.min(1, (progress - 0.22) / 0.28));
  const sculptureReveal = Math.max(0, Math.min(1, (progress - 0.48) / 0.26));
  const titleReveal = Math.max(0, Math.min(1, (progress - 0.72) / 0.14));
  const buttonsReveal = Math.max(0, Math.min(1, (progress - 0.84) / 0.14));
  const isLivingIdle = progress >= 1;

  const actLabel =
    progress < 0.25
      ? lang === 'fr' ? 'Acte I · Soie digitale & lumière nacrée' : 'Act I · Digital silk & pearly light'
      : progress < 0.5
        ? lang === 'fr' ? 'Acte II · Signature DR' : 'Act II · DR Monogram'
        : progress < 0.75
          ? lang === 'fr' ? 'Acte III · Sculpture financière' : 'Act III · Financial sculpture'
          : lang === 'fr' ? 'Acte IV · Bienvenue dans mon univers' : 'Act IV · Step into my world';

  const tiltX = reducedMotion ? 0 : (pointer.x - 0.5) * 18;
  const tiltY = reducedMotion ? 0 : (pointer.y - 0.5) * 14;
  const particles = isCompactDevice ? 6 : 12;

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    // Interacting with background NEVER triggers entry — only creates a delicate pearly ripple
    const rect = e.currentTarget.getBoundingClientRect();
    setRipple({ x: e.clientX - rect.left, y: e.clientY - rect.top, id: Date.now() });
  };

  return (
    <div
      data-intro-root="true"
      data-intro-state={isLivingIdle ? 'idle' : 'playing'}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'fr' ? 'Introduction cinématique — Douae Rahmani' : 'Cinematic introduction — Douae Rahmani'}
      onMouseMove={(e) => {
        if (reducedMotion) return;
        setPointer({
          x: e.clientX / Math.max(1, window.innerWidth),
          y: e.clientY / Math.max(1, window.innerHeight),
        });
      }}
      onClick={handleStageTap}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: `radial-gradient(circle at ${Math.round(pointer.x * 100)}% ${Math.round(pointer.y * 100)}%, rgba(255,244,248,0.98) 0%, #FCE8F0 42%, #F6D8E4 78%, #EFE0D5 100%)`,
      }}
    >
      {/* Pearly dual-veil split panels for cinematic exit */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#FFF7FA] to-[#FADCE8]/90 transition-transform duration-500 ease-out ${
          exiting ? '-translate-x-full' : 'translate-x-0 opacity-0'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#FFF7FA] to-[#FADCE8]/90 transition-transform duration-500 ease-out ${
          exiting ? 'translate-x-full' : 'translate-x-0 opacity-0'
        }`}
      />

      {/* Digital silk ambient SVG ribbons */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 700"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
        style={{
          transform: `translate3d(${-tiltX * 0.6}px, ${-tiltY * 0.6}px, 0)`,
          transition: 'transform 220ms ease-out',
        }}
      >
        <defs>
          <linearGradient id="silkRose" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="48%" stopColor="#E998B8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#D9B78C" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path
          d="M-60 480 C 240 240, 520 620, 860 320 C 1020 180, 1140 260, 1280 180 L 1280 720 L -60 720 Z"
          fill="url(#silkRose)"
        />
        <path
          d="M-40 210 C 260 370, 560 90, 920 260 C 1080 330, 1160 200, 1260 150"
          fill="none"
          stroke="#D9B78C"
          strokeOpacity="0.45"
          strokeWidth="1.6"
        />
      </svg>

      {/* Delicate pearly particles */}
      {!reducedMotion && particlesReady && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: particles }).map((_, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-white/80 shadow-[0_0_12px_rgba(217,183,140,0.65)]"
              style={{
                width: `${4 + (i % 3) * 3}px`,
                height: `${4 + (i % 3) * 3}px`,
                left: `${(i * 83 + 11) % 94}%`,
                top: `${(i * 47 + 14) % 86}%`,
                opacity: 0.35 + (i % 4) * 0.14,
                transform: `translate3d(${tiltX * ((i % 3) * 0.35)}px, ${tiltY * ((i % 3) * 0.35)}px, 0)`,
                transition: 'transform 260ms ease-out',
              }}
            />
          ))}
        </div>
      )}

      {/* Touch / click non-entering pearly ripple */}
      {ripple && !reducedMotion && (
        <span
          key={ripple.id}
          aria-hidden="true"
          className="pointer-events-none absolute h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D9B78C]/60 bg-white/30 animate-ping"
          style={{ left: ripple.x, top: ripple.y }}
        />
      )}

      {/* Top bar: Act indicator, duration selector, and ALWAYS-VISIBLE Skip button (t=0) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-burgundy/20 bg-white/75 px-3 py-1.5 text-[11px] font-mono text-burgundy backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#C9A472]" />
          <span>{actLabel}</span>
          <span className="inline-block w-[4.5ch] tabular-nums text-[#5D4655]">· {Math.round(progress * 100)}%</span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="hidden sm:inline-flex items-center gap-1 rounded-full border border-burgundy/15 bg-white/70 p-0.5 text-[10px] font-mono backdrop-blur-md"
            aria-label={lang === 'fr' ? 'Durée de l’introduction' : 'Intro duration'}
          >
            {[6, 12, 18].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setDurationSec(sec)}
                className={`rounded-full px-2 py-1 transition-colors ${
                  durationSec === sec ? 'bg-burgundy text-pearl' : 'text-burgundy hover:bg-burgundy/10'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => triggerExit('world')}
            className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/30 bg-white/90 px-4 py-1.5 text-xs font-semibold text-burgundy shadow-sm backdrop-blur-md hover:bg-burgundy hover:text-pearl transition-colors"
          >
            <FastForward className="h-3.5 w-3.5" />
            {lang === 'fr' ? 'Passer l’intro' : 'Skip intro'}
          </button>
        </div>
      </div>

      {/* Center Stage: Monogram -> Financial Sculpture -> Editorial Title & 3 Explicit Entry CTAs */}
      <div
        className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 text-center"
        style={{
          transform: exiting
            ? 'scale(1.18) translateY(-10px)'
            : `translate3d(${tiltX * 0.5}px, ${tiltY * 0.5}px, 0)`,
          transition: exiting ? 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)' : 'transform 180ms ease-out',
        }}
      >
        {/* Animated DR Monogram + Morphing Financial Sculpture */}
        <div className="relative mb-5 flex h-44 w-64 items-center justify-center sm:h-52 sm:w-80">
          <svg viewBox="0 0 320 200" className="h-full w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="drRoseGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#702343" />
                <stop offset="52%" stopColor="#B85B83" />
                <stop offset="100%" stopColor="#D9B78C" />
              </linearGradient>
            </defs>

            {/* Act III Financial Sculpture trajectories */}
            <g style={{ opacity: sculptureReveal, transition: 'opacity 300ms ease-out' }}>
              <path
                d="M16 154 Q 82 140 132 96 T 248 54 T 304 34"
                fill="none"
                stroke="#D9B78C"
                strokeWidth="2.2"
                strokeDasharray="360"
                strokeDashoffset={360 * (1 - sculptureReveal)}
              />
              <path
                d="M22 170 Q 100 120 170 116 T 298 68"
                fill="none"
                stroke="#A7436B"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="340"
                strokeDashoffset={340 * (1 - sculptureReveal)}
              />
              {[52, 98, 148, 206, 260].map((x, idx) => (
                <g key={x} opacity={sculptureReveal}>
                  <line
                    x1={x}
                    y1={164 - idx * 14}
                    x2={x}
                    y2={132 - idx * 20}
                    stroke="#702343"
                    strokeOpacity="0.35"
                    strokeWidth="2"
                  />
                  <circle cx={x} cy={132 - idx * 20} r="3.2" fill="#D9B78C" />
                </g>
              ))}
            </g>

            {/* Act II Self-Drawing DR Monogram */}
            <g
              style={{
                transformOrigin: '160px 100px',
                transform: isLivingIdle ? 'scale(1.02)' : 'scale(1)',
                transition: 'transform 600ms ease-in-out',
              }}
            >
              <circle
                cx="160"
                cy="100"
                r="66"
                fill="rgba(255,255,255,0.45)"
                stroke="url(#drRoseGold)"
                strokeWidth="1.6"
                strokeDasharray="415"
                strokeDashoffset={415 * (1 - monogramDraw)}
              />
              {/* Letter D */}
              <path
                d="M118 66 L118 134 M118 66 C150 66, 166 78, 166 100 C166 122, 150 134, 118 134"
                fill="none"
                stroke="url(#drRoseGold)"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="240"
                strokeDashoffset={240 * (1 - monogramDraw)}
              />
              {/* Letter R */}
              <path
                d="M168 134 L168 66 C192 66, 206 74, 206 87 C206 100, 192 106, 168 106 M185 106 L208 134"
                fill="none"
                stroke="url(#drRoseGold)"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="240"
                strokeDashoffset={240 * (1 - monogramDraw)}
              />
            </g>
          </svg>
        </div>

        {/* Act IV Editorial Typography */}
        <div
          style={{
            opacity: titleReveal,
            transform: `translateY(${(1 - titleReveal) * 14}px)`,
            transition: 'opacity 320ms ease-out, transform 320ms ease-out',
          }}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-burgundy">
            DOUAE RAHMANI
          </p>
          <h1 className="mt-2 font-serif text-2xl sm:text-4xl font-semibold tracking-tight text-ink">
            FINANCIAL INTELLIGENCE, BEAUTIFULLY ENGINEERED.
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.22em] text-[#8E3A5E]">
            STEP INTO MY WORLD.
          </p>
        </div>

        {/* 3 Explicit Entry Buttons — ONLY these (+ Skip / Enter key) open the portfolio */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            opacity: buttonsReveal,
            transform: `translateY(${(1 - buttonsReveal) * 12}px)`,
            transition: 'opacity 320ms ease-out, transform 320ms ease-out',
          }}
          className="mt-6 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={() => triggerExit('world')}
            className="inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-semibold text-pearl shadow-lg hover:scale-[1.03] hover:bg-burgundy/90 transition-transform"
          >
            {lang === 'fr' ? 'Entrer dans mon univers' : 'Enter my world'}
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => triggerExit('lab')}
            className="inline-flex items-center gap-2 rounded-full border border-burgundy/35 bg-white/85 px-5 py-3 text-sm font-semibold text-burgundy shadow-sm backdrop-blur-md hover:scale-[1.02] hover:bg-white transition-transform"
          >
            <FlaskConical className="h-4 w-4" />
            {lang === 'fr' ? 'Explorer le laboratoire financier' : 'Explore the financial lab'}
          </button>

          <button
            type="button"
            onClick={() => triggerExit('recruiter')}
            className="inline-flex items-center gap-2 rounded-full border border-[#D9B78C] bg-[#FFF8F0]/90 px-5 py-3 text-sm font-semibold text-burgundy shadow-sm backdrop-blur-md hover:scale-[1.02] hover:bg-white transition-transform"
          >
            <Briefcase className="h-4 w-4" />
            {lang === 'fr' ? 'Accès Recruteur' : 'Recruiter access'}
          </button>
        </div>
      </div>

      {/* Bottom progress ribbon + honest living-idle hint */}
      <div className="relative z-10 px-6 pb-5">
        <div className="mx-auto max-w-md">
          <div className="h-1 w-full overflow-hidden rounded-full bg-burgundy/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#702343] via-[#B85B83] to-[#D9B78C]"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-center font-mono text-[10px] text-burgundy/80">
            {isLivingIdle
              ? lang === 'fr'
                ? 'État vivant actif — choisissez une porte d’entrée ou appuyez sur Entrée.'
                : 'Living idle active — choose an entry point or press Enter.'
              : lang === 'fr'
                ? 'Aucun son automatique · Cliquez sur « Passer l’intro » à tout moment'
                : 'No autoplay audio · Click “Skip intro” at any time'}
          </p>
        </div>
      </div>
    </div>
  );
};
