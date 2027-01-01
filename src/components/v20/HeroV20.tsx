import React, { Suspense, lazy, useState } from 'react';
import { ArrowRight, Award, Compass, PlayCircle, Sparkles, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { VisitorPersona } from './NavbarV20';

const LivingSculpture3D = lazy(() =>
  import('./LivingSculpture3D').then((m) => ({ default: m.LivingSculpture3D }))
);

interface HeroV20Props {
  lang: Lang;
  persona: VisitorPersona;
  setPersona: (p: VisitorPersona) => void;
  onDiscoverWork: () => void;
  onExploreWorld: () => void;
  onOpenDynamicCv: () => void;
  onOpenStory: () => void;
}

export const HeroV20: React.FC<HeroV20Props> = ({
  lang,
  persona,
  setPersona,
  onDiscoverWork,
  onExploreWorld,
  onOpenDynamicCv,
  onOpenStory,
}) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [heroVol, setHeroVol] = useState(16);
  const [enable3DHero, setEnable3DHero] = useState(false);

  const publishedTimeline = data.timeline.filter((t) => t.status === 'published');

  const personaNote = {
    recruiter: fr
      ? 'Parcours Recruteur : CV Digital en 1 clic, 3 études phares et preuves vérifiées.'
      : 'Recruiter Focus: 1-click Digital CV, 3 flagship case studies, and verified proof.',
    explorer: fr
      ? 'Parcours Explorer : découvrez la sculpture vivante, la Séance 90 s et l’Histoire interactive.'
      : 'Explorer Focus: enjoy the living sculpture, 90-second market session, and interactive story.',
    analyst: fr
      ? 'Parcours Analyst : plongez dans la Time Machine GBM, Monte-Carlo, VaR/ES et Actuariat.'
      : 'Analyst Focus: dive into the GBM Time Machine, Monte Carlo, VaR/ES, and Actuarial models.',
  }[persona];

  return (
    <section
      id="chapter-01"
      aria-label="CHAPTER 01 — WHO I AM"
      className="relative overflow-hidden bg-gradient-to-b from-[#FCF7FA] via-[#FAF0F5] to-[#FCF7FA] px-4 pb-20 pt-10 sm:px-6 sm:pt-16 dark:from-[#241A25] dark:via-[#2D1D2F] dark:to-[#241A25]"
    >
      {/* Pearly aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(233,181,207,0.32),transparent_68%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(183,110,145,0.22),transparent_68%)]"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
        {/* Left: Editorial Copy */}
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A87C]/70 bg-[#FCF7FA] font-serif text-xs font-semibold text-[#702D4B] shadow-sm dark:bg-[#312134] dark:text-[#C9A87C]">
              DR
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
              CHAPTER 01 · WHO I AM · DOUAE RAHMANI
            </span>
          </div>

          <h1 className="font-serif text-5xl font-medium leading-[1.03] tracking-tight text-[#241A25] sm:text-6xl lg:text-[68px] dark:text-[#FCF7FA]">
            Where numbers
            <span className="block italic text-[#702D4B] dark:text-[#E9B5CF]">become art.</span>
          </h1>

          <p className="font-serif text-lg italic text-[#702D4B] dark:text-[#C9A87C]">
            &ldquo;I don&apos;t just analyze numbers. I explore what they can become.&rdquo;
          </p>

          <p className="max-w-xl text-sm leading-relaxed text-[#4F3846] sm:text-base dark:text-[#E8D4DF]">
            {fr
              ? 'Élève-ingénieure en Génie Financier, Actuariat & Finance (EMSI Tanger) — en recherche d’un stage PFE de 4 mois dès le 1er février 2027.'
              : '5th-year Financial Engineering student (Actuarial Science & Finance, EMSI Tangier) — seeking a 4-month PFE internship starting February 1, 2027.'}
          </p>

          {/* 3rd Place Forum Assur'Carrière 2026 Highlight */}
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C9A87C]/60 bg-[#F5DCE7]/70 px-4 py-1.5 text-xs font-medium text-[#241A25] dark:border-[#C9A87C]/35 dark:bg-[#332136] dark:text-[#FCF7FA]">
            <Award className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" />
            <span>
              {fr
                ? '3e place · Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re)'
                : '3rd Place · Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize)'}
            </span>
          </div>

          {/* Optional Non-Blocking Persona Switch */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {(['recruiter', 'explorer', 'analyst'] as VisitorPersona[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPersona(p)}
                className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                  persona === p
                    ? 'bg-[#241A25] text-[#FCF7FA] dark:bg-[#C9A87C] dark:text-[#241A25]'
                    : 'border border-[#E9B5CF]/70 bg-[#FCF7FA]/80 text-[#4F3846] hover:bg-[#F5DCE7] dark:border-white/15 dark:bg-white/5 dark:text-[#E8D4DF]'
                }`}
              >
                {p}
              </button>
            ))}
            <span className="text-xs text-[#4F3846] dark:text-[#E9B5CF]">{personaNote}</span>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onDiscoverWork}
              className="inline-flex items-center gap-2 rounded-full bg-[#702D4B] px-6 py-3.5 text-sm font-semibold text-[#FCF7FA] shadow-[0_12px_30px_rgba(112,45,75,0.25)] transition hover:bg-[#5B223C] dark:bg-[#C9A87C] dark:text-[#241A25]"
            >
              <span>Discover My Work</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onExploreWorld}
              className="inline-flex items-center gap-2 rounded-full border border-[#702D4B]/35 bg-[#FCF7FA]/90 px-6 py-3.5 text-sm font-semibold text-[#702D4B] transition hover:bg-[#F5DCE7] dark:border-[#E9B5CF]/40 dark:bg-white/5 dark:text-[#FCF7FA]"
            >
              <Compass className="h-4 w-4" />
              <span>Experience My World</span>
            </button>
            <button
              type="button"
              onClick={onOpenStory}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A87C]/60 bg-[#FCF7FA]/80 px-4 py-3 text-xs font-semibold text-[#702D4B] hover:bg-[#F5DCE7] dark:bg-white/5 dark:text-[#C9A87C]"
            >
              <PlayCircle className="h-4 w-4" />
              <span>Story 90 s</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#4F3846] dark:text-[#E9B5CF]">
            <button
              type="button"
              onClick={() => setTimelineOpen(true)}
              className="underline decoration-[#C9A87C] underline-offset-4 hover:text-[#702D4B]"
            >
              {fr ? 'Parcours & formations (EMSI · TMSA · DRI · STM)' : 'Academic & internship path (EMSI · TMSA · DRI · STM)'}
            </button>
            <button
              type="button"
              onClick={onOpenDynamicCv}
              className="underline decoration-[#C9A87C] underline-offset-4 hover:text-[#702D4B]"
            >
              {fr ? 'Accès rapide CV Digital' : 'Quick Digital CV'}
            </button>
          </div>
        </div>

        {/* Right: Portrait + Interactive Living Hero Sculpture Strip (Instant 2D Poster, Lazy 3D Opt-in) */}
        <div className="flex flex-col items-center gap-4 lg:col-span-5 lg:items-end">
          <div className="w-full max-w-[380px] overflow-hidden rounded-[32px] border border-[#E9B5CF]/65 bg-[#FCF7FA] p-2.5 shadow-[0_28px_70px_rgba(36,26,37,0.14)] dark:border-[#C9A87C]/30 dark:bg-[#2E1F30]">
            <img
              src="/portrait-douae.webp"
              alt="Douae Rahmani — Élève-ingénieure en Génie Financier, Actuariat et Finance"
              width={360}
              height={420}
              fetchPriority="high"
              className="aspect-[4/4.3] w-full rounded-[24px] object-cover object-top"
            />

            {/* Living Financial Sculpture Mini-Canvas (2D poster instant -> 3D lazy opt-in) */}
            <div className="mt-2.5 rounded-[20px] border border-[#C9A87C]/35 bg-[#241A25] p-3 text-[#FCF7FA]">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-mono">
                <span className="inline-flex items-center gap-1 text-[#C9A87C]">
                  <Sparkles className="h-3 w-3" />
                  LIVING SCULPTURE · σ={heroVol}%
                </span>
                <button
                  type="button"
                  onClick={() => setEnable3DHero((v) => !v)}
                  className="rounded-full border border-[#C9A87C]/50 px-2 py-0.5 text-[10px] text-[#FCF7FA] hover:bg-[#C9A87C]/20"
                >
                  {enable3DHero ? '2D Poster' : 'Animer 3D'}
                </button>
              </div>

              <div className="h-24 w-full overflow-hidden rounded-xl bg-[#1A111D]">
                {enable3DHero ? (
                  <Suspense fallback={<div className="flex h-full items-center justify-center font-mono text-[10px] text-[#E9B5CF]">Loading 3D...</div>}>
                    <LivingSculpture3D mode="volatility-surface" volatility={heroVol} expectedReturn={9.5} correlation={0.25} onWebGlUnavailable={() => setEnable3DHero(false)} />
                  </Suspense>
                ) : (
                  <svg viewBox="0 0 320 96" className="h-full w-full" aria-label="Volatility sculpture 2D poster">
                    {[0, 1, 2, 3, 4].map((row) => {
                      const d = Array.from({ length: 18 }, (_, i) => {
                        const x = 10 + i * 17.5;
                        const y = 26 + row * 12 + Math.sin(i * 0.48 + row * 0.7) * (heroVol / 2.2);
                        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                      }).join(' ');
                      return <path key={row} d={d} fill="none" stroke={row % 2 === 0 ? '#C9A87C' : '#E9B5CF'} strokeWidth="1.5" opacity={0.45 + row * 0.1} />;
                    })}
                  </svg>
                )}
              </div>

              <label className="mt-2 flex items-center gap-2 text-[10px] font-mono text-[#E9B5CF]">
                <span>σ</span>
                <input
                  type="range"
                  min={8}
                  max={30}
                  value={heroVol}
                  aria-label="Hero sculpture volatility"
                  onChange={(e) => setHeroVol(Number(e.target.value))}
                  className="w-full accent-[#C9A87C]"
                />
                <span>{heroVol}%</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Progressive Disclosure Modal: Full Authentic Path */}
      {timelineOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/70 p-4 backdrop-blur-md"
          onClick={() => setTimelineOpen(false)}
        >
          <div
            className="max-h-[82vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-[#E9B5CF]/50 bg-[#FCF7FA] p-6 shadow-2xl dark:border-white/15 dark:bg-[#241A25]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E9B5CF]/35 pb-3">
              <h3 className="font-serif text-2xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                {fr ? 'Parcours académique & expériences' : 'Academic & Experience Path'}
              </h3>
              <button type="button" onClick={() => setTimelineOpen(false)} aria-label="Close" className="rounded-full border border-[#E9B5CF]/60 p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-5 space-y-4 border-l border-[#C9A87C]/60 pl-5">
              {publishedTimeline.map((step) => (
                <li key={step.id} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#702D4B] ring-4 ring-[#FCF7FA] dark:bg-[#C9A87C] dark:ring-[#241A25]" />
                  <div className="font-mono text-[11px] text-[#702D4B] dark:text-[#C9A87C]">{step.period[lang]}</div>
                  <div className="text-sm font-semibold text-[#241A25] dark:text-[#FCF7FA]">{step.title[lang]}</div>
                  <div className="text-xs text-[#4F3846] dark:text-[#E9B5CF]">{step.organization[lang]}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#4F3846] dark:text-[#E8D4DF]">{step.description[lang]}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
};
