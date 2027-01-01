import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Lang } from '../../data/types';
import { PROBLEM_SOLVING_STEPS_V22 } from '../../engines/v22Engines';

gsap.registerPlugin(ScrollTrigger);

export function useCreativeMotion() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, y / max)));
      setScrolled(y > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      return () => window.removeEventListener('scroll', onScroll);
    }

    // Smooth scroll with Lenis on desktop pointer devices only (keeps mobile native & ultra-fast)
    let lenis: Lenis | null = null;
    let rafId = 0;
    const finePointer = window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 1024;
    if (finePointer) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', () => {
        ScrollTrigger.update();
        onScroll();
      });
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    // GSAP ScrollTrigger staggered entrance reveals (opacity + subtle translateY, zero layout shift)
    const ctx = gsap.context(() => {
      const nodes = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      nodes.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
      ctx.revert();
    };
  }, []);

  return { scrollProgress, scrolled };
}

export function useTangierClock() {
  const [timeStr, setTimeStr] = useState(() => {
    try {
      return new Intl.DateTimeFormat('fr-FR', {
        timeZone: 'Africa/Casablanca',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date());
    } catch {
      return '12:00:00';
    }
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      try {
        setTimeStr(
          new Intl.DateTimeFormat('fr-FR', {
            timeZone: 'Africa/Casablanca',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }).format(new Date())
        );
      } catch {
        // ignore
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return timeStr;
}

export const SpotlightCard: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className = '', children }) => {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div ref={ref} onPointerMove={onMove} className={`dr-spotlight-card ${className}`}>
      {children}
    </div>
  );
};

export const MagneticButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { strength?: number }
> = ({ strength = 0.18, className = '', children, onPointerMove, onPointerLeave, ...rest }) => {
  const ref = useRef<HTMLButtonElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(e);
    if (e.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = Math.max(-6, Math.min(6, (e.clientX - (r.left + r.width / 2)) * strength));
    const dy = Math.max(-4, Math.min(4, (e.clientY - (r.top + r.height / 2)) * strength));
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    onPointerLeave?.(e);
    if (ref.current) ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <button
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`transition-transform duration-200 ease-out ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

const MARQUEE_ITEMS_FR = [
  'Génie Financier',
  'Actuariat & Finance',
  'Finance Quantitative',
  'Gestion des Risques',
  'Python · R · Excel · SPSS · Sage · SIMPL',
  '3e Place · Forum Assur’Carrière 2026',
  'Stage TMSA · Tanger Med',
  'Stage PFE · 1er Février 2027',
];

const MARQUEE_ITEMS_EN = [
  'Financial Engineering',
  'Actuarial Science',
  'Quantitative Finance',
  'Risk & Internal Control',
  'Python · R · Excel · SPSS · Sage · SIMPL',
  '3rd Place · Forum Assur’Carrière 2026',
  'TMSA · Tanger Med Internship',
  '4-Month PFE · Feb 1, 2027',
];

export const MarqueeBandV22: React.FC<{ lang: Lang }> = ({ lang }) => {
  const items = lang === 'fr' ? MARQUEE_ITEMS_FR : MARQUEE_ITEMS_EN;
  const doubled = [...items, ...items];

  return (
    <div
      aria-label={lang === 'fr' ? 'Domaines et repères clés' : 'Key disciplines and milestones'}
      className="relative overflow-hidden border-y border-[#DCA5B5]/45 bg-[#F5DCE7]/40 py-3.5 dark:border-white/10 dark:bg-[#1C141E]/85"
    >
      <div className="dr-marquee-track items-center gap-8 whitespace-nowrap">
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#5C243E] dark:text-[#E5C9A8]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C9A87C]" aria-hidden="true" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

export const OrbitalProcessDialV22: React.FC<{
  activeIndex: number;
  onSelect: (index: number) => void;
  lang: Lang;
}> = ({ activeIndex, onSelect, lang }) => {
  const steps = PROBLEM_SOLVING_STEPS_V22;
  const anglePerStep = 360 / steps.length;
  const activeStep = steps[activeIndex] ?? steps[0];

  return (
    <div className="relative mx-auto flex h-[280px] w-[280px] items-center justify-center sm:h-[310px] sm:w-[310px]">
      <svg viewBox="0 0 280 280" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="drOrbitalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B76E91" />
            <stop offset="100%" stopColor="#C9A87C" />
          </linearGradient>
        </defs>
        <circle cx="140" cy="140" r="108" fill="none" stroke="rgba(183,110,145,0.22)" strokeWidth="1.2" strokeDasharray="4 6" />
        <circle
          cx="140"
          cy="140"
          r="108"
          fill="none"
          stroke="url(#drOrbitalGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="113 565"
          style={{
            transformOrigin: '140px 140px',
            transform: `rotate(${activeIndex * anglePerStep - 90}deg)`,
            transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        <circle cx="140" cy="140" r="64" fill="rgba(112,45,75,0.28)" stroke="rgba(201,168,124,0.45)" strokeWidth="1" />
        <line
          x1="140"
          y1="76"
          x2="140"
          y2="34"
          stroke="#C9A87C"
          strokeWidth="1.5"
          className="dr-wire-flow"
          style={{
            transformOrigin: '140px 140px',
            transform: `rotate(${activeIndex * anglePerStep}deg)`,
            transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>

      {/* Center readout */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A87C]">
          0{activeIndex + 1} / 0{steps.length}
        </span>
        <span className="mt-1 font-serif text-xl font-medium text-[#FCF7FA]">
          {activeStep.code}
        </span>
        <span className="mt-0.5 max-w-[110px] text-[10px] text-[#DCA5B5]">
          {lang === 'fr' ? 'Cliquez un nœud' : 'Select any node'}
        </span>
      </div>

      {/* 6 interactive orbital buttons */}
      {steps.map((step, idx) => {
        const rad = ((idx * anglePerStep - 90) * Math.PI) / 180;
        const radius = 108;
        const leftPct = ((140 + radius * Math.cos(rad)) / 280) * 100;
        const topPct = ((140 + radius * Math.sin(rad)) / 280) * 100;
        const isActive = idx === activeIndex;
        return (
          <button
            key={step.code}
            type="button"
            onClick={() => onSelect(idx)}
            aria-label={`0${step.step} ${step.code}`}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border font-mono text-[11px] font-semibold transition-all duration-300 ${
              isActive
                ? 'scale-110 border-[#702D4B] bg-[#702D4B] text-[#FCF7FA] shadow-lg shadow-[#702D4B]/30 dark:border-[#C9A87C] dark:bg-[#C9A87C] dark:text-[#241A25]'
                : 'border-[#DCA5B5]/70 bg-[#FCF7FA] text-[#5C243E] hover:border-[#702D4B] dark:border-white/15 dark:bg-[#241A25] dark:text-[#E5C9A8]'
            }`}
          >
            0{step.step}
          </button>
        );
      })}
    </div>
  );
};

export interface TimelineItemV22 {
  id: string;
  year: number;
  period: { fr: string; en: string };
  title: { fr: string; en: string };
  organization: { fr: string; en: string };
  description: { fr: string; en: string };
  category: string;
}

export const StickyTimelineV22: React.FC<{
  items: TimelineItemV22[];
  lang: Lang;
}> = ({ items, lang }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-tl-idx'));
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        });
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: 0.1 }
    );
    refs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items.length]);

  const current = items[activeIdx] ?? items[0];
  if (!current) return null;
  const pct = items.length > 1 ? Math.round(((activeIdx + 1) / items.length) * 100) : 100;
  const dashOffset = 220 - (220 * pct) / 100;

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-12">
      {/* Left Sticky Year & Ring Card (inspired by Amine's sticky experience panel) */}
      <div className="lg:col-span-4">
        <SpotlightCard className="sticky top-24 rounded-3xl border border-[#DCA5B5]/60 bg-white/95 p-6 shadow-sm dark:border-white/10 dark:bg-[#1D151F]">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#702D4B] dark:text-[#C9A87C]">
            <span>{lang === 'fr' ? 'CHRONOLOGIE ACTIVE' : 'ACTIVE MILESTONE'}</span>
            <span>
              {String(activeIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
          </div>

          <div className="mt-5 flex items-center gap-4">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90" aria-hidden="true">
                <circle cx="40" cy="40" r="35" fill="none" stroke="rgba(183,110,145,0.2)" strokeWidth="3" />
                <circle
                  cx="40"
                  cy="40"
                  r="35"
                  fill="none"
                  stroke="#C9A87C"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="220"
                  strokeDashoffset={dashOffset}
                  style={{ transition: 'stroke-dashoffset 450ms ease' }}
                />
              </svg>
              <span className="absolute font-mono text-xs font-semibold text-[#702D4B] dark:text-[#C9A87C]">
                {pct}%
              </span>
            </div>
            <div>
              <div className="font-serif text-4xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                {current.year}
              </div>
              <div className="font-mono text-[11px] text-[#702D4B] dark:text-[#C9A87C]">
                {current.period[lang]}
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-[#DCA5B5]/35 pt-4 dark:border-white/10">
            <p className="font-serif text-xl text-[#241A25] dark:text-[#FCF7FA]">{current.organization[lang]}</p>
            <p className="mt-1 text-xs text-[#5B4958] dark:text-[#D5C3CF]">{current.title[lang]}</p>
          </div>

          {/* Mini chronology progress track */}
          <div className="mt-5 flex items-center gap-1.5">
            {items.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  refs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                aria-label={`${it.year} ${it.title[lang]}`}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  idx === activeIdx
                    ? 'bg-[#702D4B] dark:bg-[#C9A87C]'
                    : idx < activeIdx
                      ? 'bg-[#B76E91]/60 dark:bg-[#C9A87C]/45'
                      : 'bg-[#DCA5B5]/35 dark:bg-white/10'
                }`}
              />
            ))}
          </div>
        </SpotlightCard>
      </div>

      {/* Right Glowing Vertical Spine + Milestone Cards */}
      <div className="relative space-y-4 pl-7 lg:col-span-8">
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-2.5 top-2 w-[2px] bg-gradient-to-b from-[#702D4B] via-[#C9A87C] to-[#DCA5B5]/30"
        />
        {items.map((item, idx) => {
          const isActive = idx === activeIdx;
          return (
            <div
              key={item.id}
              data-tl-idx={idx}
              ref={(el) => {
                refs.current[idx] = el;
              }}
              onClick={() => setActiveIdx(idx)}
              className="relative cursor-pointer"
            >
              <span
                aria-hidden="true"
                className={`absolute -left-[25px] top-6 h-3.5 w-3.5 rounded-full border-2 transition-all ${
                  isActive
                    ? 'scale-110 border-[#C9A87C] bg-[#702D4B] shadow-[0_0_0_5px_rgba(201,168,124,0.22)]'
                    : 'border-[#DCA5B5] bg-[#FCF7FA] dark:bg-[#241A25]'
                }`}
              />
              <SpotlightCard
                className={`rounded-2xl border p-5 transition-all ${
                  isActive
                    ? 'border-[#702D4B]/60 bg-white shadow-md dark:border-[#C9A87C]/50 dark:bg-[#241A25]'
                    : 'border-[#DCA5B5]/45 bg-white/80 hover:border-[#B76E91] dark:border-white/10 dark:bg-[#1D151F]/80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[#702D4B] dark:text-[#C9A87C]">
                    {item.period[lang]}
                  </span>
                  <span className="rounded-full bg-[#F5DCE7]/70 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#5C243E] dark:bg-white/10 dark:text-[#E5C9A8]">
                    {String(idx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </span>
                </div>
                <h4 className="mt-2 font-serif text-xl text-[#241A25] dark:text-[#FCF7FA]">{item.title[lang]}</h4>
                <p className="font-mono text-[11px] text-[#702D4B] dark:text-[#C9A87C]">{item.organization[lang]}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#4C3B49] dark:text-[#D5C3CF]">
                  {item.description[lang]}
                </p>
              </SpotlightCard>
            </div>
          );
        })}
      </div>
    </div>
  );
};
