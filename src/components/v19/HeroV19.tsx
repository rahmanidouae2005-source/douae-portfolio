import React, { useState } from 'react';
import { ArrowRight, Award, Compass, Sparkles, X } from 'lucide-react';
import { Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface HeroV19Props {
  lang: Lang;
  onDiscoverWork: () => void;
  onExploreWorld: () => void;
  onOpenDynamicCv: () => void;
}

export const HeroV19: React.FC<HeroV19Props> = ({ lang, onDiscoverWork, onExploreWorld, onOpenDynamicCv }) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const [timelineOpen, setTimelineOpen] = useState(false);

  const publishedTimeline = data.timeline.filter((t) => t.status === 'published');

  return (
    <section
      id="meet"
      aria-label="Chapter 1 — WHO I AM"
      className="relative overflow-hidden bg-gradient-to-b from-[#FCF6F8] via-[#FAF0F4] to-[#FCF6F8] px-4 pb-20 pt-12 sm:px-6 sm:pt-20 dark:from-[#241A25] dark:via-[#2C1C2E] dark:to-[#241A25]"
    >
      {/* Subtle pearly radial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[440px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(220,165,181,0.28),transparent_68%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(183,110,145,0.22),transparent_68%)]"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Editorial Copy Column */}
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A87C]/70 bg-[#FCF6F8] font-serif text-xs font-semibold text-[#702D4B] shadow-sm dark:bg-[#312134] dark:text-[#C9A87C]">
              DR
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#702D4B] dark:text-[#C9A87C]">
              01 · WHO I AM · DOUAE RAHMANI
            </span>
          </div>

          <h1 className="font-serif text-5xl font-medium leading-[1.04] tracking-tight text-[#241A25] sm:text-6xl lg:text-7xl dark:text-[#FCF6F8]">
            Beyond numbers.
            <span className="block italic text-[#702D4B] dark:text-[#DCA5B5]">Beyond limits.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#4F3846] sm:text-lg dark:text-[#E8D4DF]">
            {fr
              ? 'Élève-ingénieure en Génie Financier, Actuariat & Finance (EMSI Tanger) — en recherche d’un stage PFE de 4 mois dès le 1er février 2027.'
              : '5th-year Financial Engineering student (Actuarial Science & Finance, EMSI Tangier) — seeking a 4-month PFE internship starting February 1, 2027.'}
          </p>

          {/* Flagship Distinction Pill (3rd place Forum Assur'Carrière 2026) */}
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C9A87C]/55 bg-[#F5DFE8]/65 px-4 py-1.5 text-xs font-medium text-[#241A25] dark:border-[#C9A87C]/35 dark:bg-[#332136] dark:text-[#FCF6F8]">
            <Award className="h-3.5 w-3.5 text-[#702D4B] dark:text-[#C9A87C]" />
            <span>
              {fr
                ? '3e place · Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re)'
                : '3rd Place · Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize)'}
            </span>
          </div>

          {/* Exactly 2 Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onDiscoverWork}
              className="inline-flex items-center gap-2 rounded-full bg-[#702D4B] px-6 py-3.5 text-sm font-semibold text-[#FCF6F8] shadow-[0_12px_30px_rgba(112,45,75,0.24)] transition hover:bg-[#5B223C] dark:bg-[#C9A87C] dark:text-[#241A25] dark:hover:bg-[#d8bc95]"
            >
              <span>Discover My Work</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onExploreWorld}
              className="inline-flex items-center gap-2 rounded-full border border-[#702D4B]/35 bg-[#FCF6F8]/90 px-6 py-3.5 text-sm font-semibold text-[#702D4B] transition hover:bg-[#F5DFE8] dark:border-[#DCA5B5]/40 dark:bg-white/5 dark:text-[#FCF6F8] dark:hover:bg-white/10"
            >
              <Compass className="h-4 w-4" />
              <span>Explore My World</span>
            </button>
          </div>

          {/* Progressive Disclosure Links (30s Recruiter + 2min Discovery) */}
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-[#4F3846] dark:text-[#DCA5B5]">
            <button
              type="button"
              onClick={() => setTimelineOpen(true)}
              className="underline decoration-[#C9A87C] underline-offset-4 hover:text-[#702D4B] dark:hover:text-[#FCF6F8]"
            >
              {fr ? 'Parcours & formations (EMSI · TMSA · DRI · STM)' : 'Academic & internship path (EMSI · TMSA · DRI · STM)'}
            </button>
            <button
              type="button"
              onClick={onOpenDynamicCv}
              className="underline decoration-[#C9A87C] underline-offset-4 hover:text-[#702D4B] dark:hover:text-[#FCF6F8]"
            >
              {fr ? 'CV Digital (30 s)' : 'Digital CV (30s)'}
            </button>
          </div>
        </div>

        {/* Authentic Natural-Colour Portrait Column */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="relative w-full max-w-[360px]">
            <div className="overflow-hidden rounded-[32px] border border-[#DCA5B5]/55 bg-[#F5DFE8]/40 p-2 shadow-[0_28px_70px_rgba(36,26,37,0.14)] dark:border-[#C9A87C]/30 dark:bg-white/5">
              <img
                src="/portrait-douae.webp"
                alt="Douae Rahmani — Élève-ingénieure en Génie Financier, Actuariat et Finance"
                width={360}
                height={450}
                fetchPriority="high"
                className="aspect-[4/5] w-full rounded-[26px] object-cover object-top"
              />
            </div>
            <div className="mt-3 flex items-center justify-between px-2 font-mono text-[11px] text-[#4F3846] dark:text-[#DCA5B5]">
              <span>Tanger, Maroc</span>
              <span className="inline-flex items-center gap-1 text-[#702D4B] dark:text-[#C9A87C]">
                <Sparkles className="h-3 w-3" />
                Less noise. More intelligence.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progressive Disclosure Modal: Full Authentic Path */}
      {timelineOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={fr ? 'Parcours authentique' : 'Authentic Path'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/70 p-4 backdrop-blur-md"
          onClick={() => setTimelineOpen(false)}
        >
          <div
            className="max-h-[82vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-[#DCA5B5]/40 bg-[#FCF6F8] p-6 shadow-2xl dark:border-white/15 dark:bg-[#241A25]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DCA5B5]/30 pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#702D4B] dark:text-[#C9A87C]">
                  DOUAE RAHMANI
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#241A25] dark:text-[#FCF6F8]">
                  {fr ? 'Parcours académique & expériences' : 'Academic & Experience Path'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTimelineOpen(false)}
                aria-label="Close"
                className="rounded-full border border-[#DCA5B5]/50 p-1.5 text-[#241A25] dark:text-[#FCF6F8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-5 space-y-4 border-l border-[#C9A87C]/60 pl-5">
              {publishedTimeline.map((step) => (
                <li key={step.id} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#702D4B] ring-4 ring-[#FCF6F8] dark:bg-[#C9A87C] dark:ring-[#241A25]" />
                  <div className="font-mono text-[11px] text-[#702D4B] dark:text-[#C9A87C]">{step.period[lang]}</div>
                  <div className="text-sm font-semibold text-[#241A25] dark:text-[#FCF6F8]">{step.title[lang]}</div>
                  <div className="text-xs font-medium text-[#4F3846] dark:text-[#DCA5B5]">{step.organization[lang]}</div>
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
