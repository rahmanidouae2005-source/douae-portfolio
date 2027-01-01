import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Award, Briefcase, Compass, Play } from 'lucide-react';
import { Lang } from '../../data/types';
import { MagneticButton, MarqueeBandV22, useTangierClock } from './CreativeMotionV22';

interface HeroV22Props {
  lang: Lang;
  onDiscoverWork: () => void;
  onExploreExperience: () => void;
  onOpenDynamicCv: () => void;
  onOpenRecruiter: () => void;
  onOpenStory: () => void;
}

const ROTATING_WORDS = ['insights.', 'models.', 'clarity.'];

export const HeroV22: React.FC<HeroV22Props> = ({
  lang,
  onDiscoverWork,
  onExploreExperience,
  onOpenDynamicCv,
  onOpenRecruiter,
  onOpenStory,
}) => {
  const fr = lang === 'fr';
  const baseUrl = import.meta.env.BASE_URL || '/';
  const tangierTime = useTangierClock();
  const [wordIdx, setWordIdx] = useState(0);
  const portraitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setWordIdx((i) => (i + 1) % ROTATING_WORDS.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  const onPortraitMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = portraitRef.current;
    if (!el || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--px', `${e.clientX - r.left}px`);
    el.style.setProperty('--py', `${e.clientY - r.top}px`);
    el.style.setProperty('--pspot', '1');
  };

  const onPortraitLeave = () => {
    if (portraitRef.current) portraitRef.current.style.setProperty('--pspot', '0');
  };

  return (
    <>
      <section
        id="chapter-01"
        aria-label="01 — ABOUT ME"
        className="dr-dot-grid relative overflow-hidden bg-gradient-to-b from-[#FCF7FA] via-[#FCF7FA] to-[#F5DCE7]/45 dark:from-[#241A25] dark:via-[#241A25] dark:to-[#1C141E]"
      >
        <div
          aria-hidden="true"
          className="dr-mesh-a pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-[#F5DCE7]/65 blur-3xl dark:bg-[#702D4B]/25"
        />
        <div
          aria-hidden="true"
          className="dr-mesh-b pointer-events-none absolute -right-20 bottom-6 h-96 w-96 rounded-full bg-[#C9A87C]/20 blur-3xl dark:bg-[#C9A87C]/12"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12] dark:opacity-[0.12]"
        >
          <path
            d="M0 440 C 180 410, 260 430, 420 360 C 590 290, 720 330, 910 230 C 1090 140, 1260 175, 1440 85"
            fill="none"
            stroke="#B76E91"
            strokeWidth="1.5"
          />
          <path
            d="M0 470 C 210 445, 340 455, 530 390 C 710 325, 860 350, 1080 265 C 1220 210, 1340 220, 1440 165"
            fill="none"
            stroke="#C9A87C"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:pb-12 lg:pt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#DCA5B5]/35 pb-3 font-mono text-[11px] text-[#5C243E] dark:border-white/10 dark:text-[#E5C9A8]">
            <div className="inline-flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="dr-live-ring absolute inline-flex h-full w-full rounded-full bg-[#B76E91] dark:bg-[#C9A87C]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#702D4B] dark:bg-[#C9A87C]" />
              </span>
              <span className="uppercase tracking-[0.16em]">
                {fr ? 'Disponible · Stage PFE 4 mois dès le 1er fév. 2027' : 'Available · 4-Month PFE from Feb 1, 2027'}
              </span>
            </div>
            <span className="tracking-[0.14em] text-[#702D4B] dark:text-[#C9A87C]">
              Tanger · {tangierTime} GMT+0
            </span>
          </div>

          <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-7 lg:pb-8">
              <p className="inline-flex flex-wrap items-center gap-2.5 text-sm text-[#3E2736] dark:text-[#F5DCE7]">
                <span className="h-2 w-2 rounded-full bg-[#C9A87C]" aria-hidden="true" />
                <span className="font-medium">
                  {fr
                    ? 'Douae Rahmani — Élève-ingénieure en Génie Financier, option Actuariat et Finance'
                    : 'Douae Rahmani — Financial Engineering Student, Actuarial Science & Finance'}
                </span>
              </p>

              <h1 className="dr-hero-title mt-5 font-serif font-medium tracking-tight text-[#241A25] dark:text-[#FCF7FA]">
                <span className="block">From numbers</span>
                <span className="block">
                  to{' '}
                  <em
                    key={ROTATING_WORDS[wordIdx]}
                    className="dr-word-in font-serif italic text-[#702D4B] dark:text-[#DCA5B5]"
                  >
                    {ROTATING_WORDS[wordIdx]}
                  </em>
                </span>
                <span className="block">From insights</span>
                <span className="block">
                  to <em className="font-serif italic text-[#B76E91] dark:text-[#C9A87C]">decisions.</em>
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#3E2736] dark:text-[#E8D4DF] sm:text-lg">
                {fr
                  ? 'Je transforme les données financières et les modèles quantitatifs en analyses claires et décisions concrètes.'
                  : 'I turn financial data and quantitative models into clear insights and concrete decisions.'}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <MagneticButton
                  type="button"
                  onClick={onDiscoverWork}
                  className="inline-flex items-center gap-2 rounded-full bg-[#702D4B] px-6 py-3 text-sm font-medium text-[#FCF7FA] shadow-md shadow-[#702D4B]/20 hover:bg-[#5C243E] dark:bg-[#C9A87C] dark:text-[#241A25]"
                >
                  <span>{fr ? 'Voir mes études de cas' : 'View case studies'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>

                <MagneticButton
                  type="button"
                  onClick={onExploreExperience}
                  className="inline-flex items-center gap-2 rounded-full border border-[#702D4B]/55 bg-transparent px-5 py-3 text-sm font-medium text-[#5C243E] hover:bg-[#F5DCE7]/70 dark:border-white/25 dark:text-[#F5DCE7]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>{fr ? 'Expérience & Terminal' : 'Experience & Terminal'}</span>
                </MagneticButton>

                <a
                  href={`${baseUrl}CV_Douae_RAHMANI.pdf`}
                  download="CV_Douae_RAHMANI.pdf"
                  className="inline-flex items-center gap-1 px-2 py-2 text-sm font-medium text-[#5C243E] underline decoration-[#B76E91]/70 underline-offset-4 hover:text-[#702D4B] dark:text-[#F5DCE7]"
                >
                  <span>{fr ? 'Télécharger le CV' : 'Download CV'}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A87C]/70 bg-[#F5DCE7]/80 px-4 py-1.5 text-xs font-semibold text-[#5C243E] dark:border-[#C9A87C]/40 dark:bg-[#702D4B]/35 dark:text-[#F5DCE7]">
                  <Award className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
                  {fr
                    ? '3e place · Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re)'
                    : '3rd Place · Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize)'}
                </span>
                <button
                  type="button"
                  onClick={onOpenDynamicCv}
                  className="text-xs font-medium text-[#5C243E] underline decoration-[#B76E91]/60 underline-offset-4 dark:text-[#F5DCE7]"
                >
                  {fr ? 'CV dynamique' : 'Dynamic CV'}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-[#5C243E] dark:text-[#D5C3CF]">
                <button
                  type="button"
                  onClick={onOpenRecruiter}
                  className="inline-flex items-center gap-1.5 underline decoration-[#B76E91]/60 underline-offset-4"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{fr ? 'Synthèse Recruteur (30 secondes)' : '30-Second Recruiter View'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenStory}
                  className="inline-flex items-center gap-1.5 underline decoration-[#B76E91]/60 underline-offset-4"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>My Story in Motion (60 s)</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div
                ref={portraitRef}
                onPointerMove={onPortraitMove}
                onPointerLeave={onPortraitLeave}
                className="dr-portrait-stage relative mx-auto w-full max-w-[460px]"
              >
                <div className="dr-portrait-halo" aria-hidden="true" />
                <div className="dr-portrait-grid-reveal" aria-hidden="true" />

                <div className="dr-hero-photo relative mx-auto w-full max-w-[440px]">
                <picture>
                  <source srcSet={`${baseUrl}portrait-douae-cutout.webp`} type="image/webp" />
                  <img
                    src={`${baseUrl}portrait-douae-cutout.png`}
                    alt="Douae Rahmani — Élève-ingénieure en Génie Financier"
                    width={520}
                    height={640}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="dr-hero-cutout relative z-10 mx-auto block h-auto w-full max-w-[440px] object-contain object-bottom"
                  />
                </picture>

                <div className="dr-hero-pill dr-hero-pill-pfe absolute left-0 top-[18%] z-20 whitespace-nowrap rounded-full border border-[#DCA5B5]/70 bg-[#FCF7FA]/92 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#5C243E] shadow-sm dark:border-white/15 dark:bg-[#241A25]/90 dark:text-[#F5DCE7] sm:left-1">
                  PFE · FÉV. 2027
                </div>
                <div className="dr-hero-pill dr-hero-pill-quant absolute right-0 top-[8%] z-20 whitespace-nowrap rounded-full border border-[#C9A87C]/70 bg-[#FCF7FA]/92 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#702D4B] shadow-sm dark:border-[#C9A87C]/40 dark:bg-[#241A25]/90 dark:text-[#C9A87C]">
                  • Quant · Actuariat
                </div>

                <div className="dr-hero-pill dr-hero-pill-signature absolute bottom-[6%] right-0 z-20 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-[#C9A87C]/55 bg-[#FCF7FA]/94 px-2 py-1 shadow-sm dark:border-[#C9A87C]/35 dark:bg-[#241A25]/92">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#C9A87C]/50 bg-[#F5DCE7] font-serif text-xs tracking-wider text-[#702D4B] dark:bg-[#702D4B]/40 dark:text-[#C9A87C]">
                    DR
                  </span>
                  <span className="pr-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#702D4B] dark:text-[#C9A87C]">
                    Living Signature
                  </span>
                </div>

                </div>
                <p className="relative z-20 mt-1 text-center font-mono text-[10px] tracking-[0.08em] text-[#5C243E] dark:text-[#C9A87C]">
                  {fr
                    ? 'Passez le curseur sur le portrait pour révéler la grille financière.'
                    : 'Hover over the portrait to reveal the underlying financial grid.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MarqueeBandV22 lang={lang} />
    </>
  );
};
