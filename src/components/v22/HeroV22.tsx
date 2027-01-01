import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Award, Briefcase, Compass, FileText, Play } from 'lucide-react';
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
        {/* Ambient drifting mesh orbs (soft girly luxury, zero glare) */}
        <div
          aria-hidden="true"
          className="dr-mesh-a pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-[#F5DCE7]/65 blur-3xl dark:bg-[#702D4B]/25"
        />
        <div
          aria-hidden="true"
          className="dr-mesh-b pointer-events-none absolute -right-20 bottom-6 h-96 w-96 rounded-full bg-[#C9A87C]/20 blur-3xl dark:bg-[#C9A87C]/12"
        />

        {/* Whisper-subtle financial equity curve backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14] dark:opacity-[0.12]"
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

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:pb-20 lg:pt-14">
          {/* Live Tangier Status Strip (inspired by Amine's live status badge) */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#DCA5B5]/35 pb-3 font-mono text-[11px] text-[#5C243E] dark:border-white/10 dark:text-[#E5C9A8]">
            <div className="inline-flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="dr-live-ring absolute inline-flex h-full w-full rounded-full bg-[#B76E91] dark:bg-[#C9A87C]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#702D4B] dark:bg-[#C9A87C]" />
              </span>
              <span className="uppercase tracking-[0.16em]">
                {fr ? 'Disponible · Stage PFE 4 mois dès le 1er fév. 2027' : 'Available · 4-Month PFE from Feb 1, 2027'}
              </span>
            </div>
            <span className="tracking-[0.14em] text-[#702D4B]/80 dark:text-[#C9A87C]">
              Tanger · {tangierTime} GMT+0
            </span>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
                <span>01 · ABOUT ME</span>
                <span aria-hidden="true">·</span>
                <span>FINANCIAL INTELLIGENCE, BEAUTIFULLY ENGINEERED</span>
              </div>

              <h1 className="mt-5 font-serif text-5xl font-medium leading-[1.03] tracking-tight text-[#241A25] dark:text-[#FCF7FA] sm:text-6xl lg:text-[4.25rem]">
                From numbers to{' '}
                <em
                  key={ROTATING_WORDS[wordIdx]}
                  className="dr-word-in font-serif italic text-[#702D4B] dark:text-[#DCA5B5]"
                >
                  {ROTATING_WORDS[wordIdx]}
                </em>
                <br />
                From insights to{' '}
                <em className="font-serif italic text-[#702D4B] dark:text-[#C9A87C]">decisions.</em>
              </h1>

              <p className="mt-6 max-w-2xl text-base font-medium leading-relaxed text-[#241A25] dark:text-[#F5DCE7] sm:text-lg">
                {fr
                  ? 'Douae Rahmani — Élève-ingénieure en Génie Financier, option Actuariat et Finance (EMSI Tanger)'
                  : 'Douae Rahmani — Final-year Financial Engineering Student, Actuarial Science & Finance (EMSI Tangier)'}
              </p>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4C3B49] dark:text-[#D5C3CF] sm:text-base">
                {fr
                  ? 'Je transforme les données financières, les modèles quantitatifs et les contraintes de risque en analyses claires et décisions concrètes. Recherche un stage PFE de 4 mois dès le 1er février 2027.'
                  : 'I turn financial data, quantitative models and risk constraints into clear insights and actionable decisions. Seeking a 4-month PFE internship starting February 1, 2027.'}
              </p>

              {/* Forum Assur'Carrière 2026 — 3rd Place Highlight */}
              <div className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C9A87C]/65 bg-[#F5DCE7]/75 px-4 py-1.5 text-xs font-medium text-[#5C243E] shadow-sm dark:border-[#C9A87C]/40 dark:bg-[#702D4B]/35 dark:text-[#F5DCE7]">
                <Award className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
                <span>
                  {fr
                    ? '3e place · Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re)'
                    : '3rd Place · Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize)'}
                </span>
              </div>

              {/* Primary Magnetic CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <MagneticButton
                  type="button"
                  onClick={onDiscoverWork}
                  className="inline-flex items-center gap-2 rounded-full bg-[#702D4B] px-6 py-3 font-mono text-xs font-medium uppercase tracking-wider text-[#FCF7FA] shadow-md shadow-[#702D4B]/20 hover:bg-[#5C243E] dark:bg-[#C9A87C] dark:text-[#241A25] dark:hover:bg-[#DCA5B5]"
                >
                  <span>{fr ? 'Voir mes études de cas' : 'View Case Studies'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </MagneticButton>

                <MagneticButton
                  type="button"
                  onClick={onExploreExperience}
                  className="inline-flex items-center gap-2 rounded-full border border-[#B76E91]/65 bg-white/85 px-5 py-3 font-mono text-xs font-medium uppercase tracking-wider text-[#5C243E] hover:border-[#702D4B] hover:bg-[#F5DCE7]/60 dark:border-white/20 dark:bg-white/5 dark:text-[#F5DCE7] dark:hover:bg-white/10"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{fr ? 'Expérience & Terminal' : 'Experience & Terminal'}</span>
                </MagneticButton>

                <MagneticButton
                  type="button"
                  onClick={onOpenDynamicCv}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C9A87C]/70 bg-transparent px-5 py-3 font-mono text-xs font-medium uppercase tracking-wider text-[#5C243E] hover:bg-[#F5DCE7]/50 dark:text-[#C9A87C] dark:hover:bg-white/5"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>CV</span>
                </MagneticButton>
              </div>

              {/* Direct Recruiter 30s & 60s Story links */}
              <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-[#5C243E] dark:text-[#D5C3CF]">
                <button
                  type="button"
                  onClick={onOpenRecruiter}
                  className="inline-flex items-center gap-1.5 underline decoration-[#B76E91]/60 underline-offset-4 transition hover:text-[#702D4B] dark:hover:text-[#C9A87C]"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{fr ? 'Synthèse Recruteur (30 secondes)' : '30-Second Recruiter View'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenStory}
                  className="inline-flex items-center gap-1.5 underline decoration-[#B76E91]/60 underline-offset-4 transition hover:text-[#702D4B] dark:hover:text-[#C9A87C]"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{fr ? 'My Story in Motion (60 s)' : 'My Story in Motion (60 s)'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: LARGE Authentic Portrait + Hover Grid Reveal + Floating Contextual Pills */}
            <div className="lg:col-span-5">
              <div
                ref={portraitRef}
                onPointerMove={onPortraitMove}
                onPointerLeave={onPortraitLeave}
                className="dr-portrait-stage relative mx-auto max-w-[390px]"
              >
                {/* Hover-revealed architectural finance grid behind the portrait */}
                <div className="dr-portrait-grid-reveal" aria-hidden="true" />

                <div className="relative overflow-hidden rounded-[2rem] border border-[#DCA5B5]/70 bg-white/95 p-3 shadow-2xl shadow-[#702D4B]/12 dark:border-white/15 dark:bg-[#1A131C]">
                  <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-[1.5rem] bg-[#F5DCE7]/40">
                    <img
                      src={`${baseUrl}portrait-douae.webp`}
                      alt="Douae Rahmani — Élève-ingénieure en Génie Financier"
                      width={358}
                      height={385}
                      loading="eager"
                      fetchPriority="high"
                      className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.02]"
                    />
                    {/* Top-left contextual badge */}
                    <div className="absolute left-3 top-3 rounded-full border border-white/40 bg-[#241A25]/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FCF7FA] backdrop-blur-md">
                      PFE · FÉV. 2027
                    </div>
                    {/* Top-right floating finance pill (Amine-inspired) */}
                    <div className="absolute right-3 top-3 rounded-full border border-[#C9A87C]/60 bg-[#241A25]/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A87C] backdrop-blur-md">
                      • Quant · Actuariat
                    </div>
                  </div>

                  {/* Signature DR Monogram Bar */}
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[#241A25] px-4 py-3 text-[#FCF7FA] dark:bg-[#120D14]">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A87C]/40 bg-[#702D4B]/30 font-serif text-lg tracking-wider text-[#C9A87C]">
                        DR
                      </span>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A87C]">
                          DR · LIVING SIGNATURE
                        </p>
                        <p className="text-xs text-[#F5DCE7]/90">
                          {fr ? 'Actuariat · Finance Quant. · Risques' : 'Actuarial · Quant Finance · Risk'}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#DCA5B5]">EMSI</span>
                  </div>
                </div>

                {/* Subtle interactive hint below portrait */}
                <p className="mt-3 text-center font-mono text-[10px] tracking-[0.12em] text-[#702D4B]/75 dark:text-[#C9A87C]/75">
                  {fr
                    ? 'Passez le curseur sur le portrait pour révéler la grille financière.'
                    : 'Hover over the portrait to reveal the underlying financial grid.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Infinite Finance Credentials Marquee Band */}
      <MarqueeBandV22 lang={lang} />
    </>
  );
};
