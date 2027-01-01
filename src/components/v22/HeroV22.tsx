import React from 'react';
import { ArrowRight, Award, Briefcase, Compass, FileText, Play } from 'lucide-react';
import { Lang } from '../../data/types';

interface HeroV22Props {
  lang: Lang;
  onDiscoverWork: () => void;
  onExploreExperience: () => void;
  onOpenDynamicCv: () => void;
  onOpenRecruiter: () => void;
  onOpenStory: () => void;
}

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

  return (
    <section
      id="chapter-01"
      aria-label="01 — ABOUT ME"
      className="relative overflow-hidden border-b border-[#DCA5B5]/45 bg-gradient-to-b from-[#FCF7FA] via-[#F5DCE7]/25 to-[#FCF7FA] dark:border-white/10 dark:from-[#241A25] dark:via-[#2C1C2D] dark:to-[#241A25]"
    >
      {/* Whisper-subtle editorial financial curve backdrop (inspired by luxury finance benchmarks, zero distraction) */}
      <svg
        viewBox="0 0 1200 420"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full opacity-35 dark:opacity-20"
      >
        <path
          d="M0 360 C 220 330, 340 270, 560 245 S 920 135, 1200 90"
          fill="none"
          stroke="#B76E91"
          strokeWidth="1.5"
        />
        <path
          d="M0 385 C 260 355, 420 295, 640 275 S 960 185, 1200 140"
          fill="none"
          stroke="#C9A87C"
          strokeWidth="1.2"
          strokeDasharray="4 6"
        />
      </svg>

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
        {/* Left: Strong Editorial Positioning */}
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#702D4B] dark:text-[#C9A87C]">
            <span>01 · ABOUT ME</span>
            <span aria-hidden="true">·</span>
            <span>FINANCIAL INTELLIGENCE, BEAUTIFULLY ENGINEERED</span>
          </div>

          <h1 className="font-serif text-4xl font-medium leading-[1.04] tracking-tight text-[#241A25] sm:text-5xl lg:text-[60px] dark:text-[#FCF7FA]">
            From numbers to{' '}
            <span className="italic text-[#702D4B] dark:text-[#DCA5B5]">insights.</span>
            <br />
            From insights to{' '}
            <span className="italic text-[#702D4B] dark:text-[#C9A87C]">decisions.</span>
          </h1>

          <div className="space-y-2">
            <p className="text-base font-semibold text-[#241A25] dark:text-[#FCF7FA]">
              Douae Rahmani —{' '}
              {fr
                ? 'Élève-ingénieure en Génie Financier, option Actuariat et Finance (EMSI Tanger)'
                : '5th-Year Financial Engineering Student, Actuarial Science & Finance Track (EMSI Tangier)'}
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-[#3E2736] dark:text-[#F0E3EA]">
              {fr
                ? 'Je transforme les données financières, les modèles quantitatifs et les contraintes de risque en analyses claires et décisions concrètes. Recherche un stage PFE de 4 mois dès le 1er février 2027.'
                : 'Transforming financial data, quantitative models, and risk constraints into clear insights and actionable decisions. Seeking a 4-month PFE internship starting February 1, 2027.'}
            </p>
          </div>

          {/* Highlighted Authentic Distinction */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#B76E91]/55 bg-[#F5DCE7]/80 px-4 py-2 text-xs font-semibold text-[#5C243E] dark:border-[#C9A87C]/50 dark:bg-[#3A2338] dark:text-[#FCF7FA]">
            <Award className="h-4 w-4 shrink-0 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
            <span>
              {fr
                ? '3e place · Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re)'
                : '3rd Place · Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize)'}
            </span>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onDiscoverWork}
              className="inline-flex items-center gap-2 rounded-full bg-[#702D4B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.13em] text-[#FCF7FA] shadow-md transition hover:bg-[#5C243E] dark:bg-[#F5DCE7] dark:text-[#241A25]"
            >
              <span>{fr ? 'Voir mes études de cas' : 'Selected Work'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onExploreExperience}
              className="inline-flex items-center gap-2 rounded-full border border-[#702D4B]/55 bg-[#FCF7FA] px-5 py-3 text-xs font-semibold uppercase tracking-[0.13em] text-[#5C243E] transition hover:bg-[#F5DCE7]/70 dark:border-[#DCA5B5]/60 dark:bg-white/5 dark:text-[#FCF7FA]"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>{fr ? 'Expérience & Terminal' : 'Experience & Terminal'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenDynamicCv}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#B76E91]/55 bg-white px-4 py-3 text-xs font-semibold text-[#5C243E] hover:bg-[#F5DCE7]/60 dark:border-white/15 dark:bg-white/5 dark:text-[#F5DCE7]"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CV</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold text-[#5C243E] dark:text-[#DCA5B5]">
            <button type="button" onClick={onOpenRecruiter} className="inline-flex items-center gap-1.5 underline decoration-[#B76E91] underline-offset-4 hover:text-[#241A25] dark:hover:text-white">
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{fr ? 'Synthèse Recruteur (30 secondes)' : '30-Second Recruiter View'}</span>
            </button>
            <button type="button" onClick={onOpenStory} className="inline-flex items-center gap-1.5 underline decoration-[#B76E91] underline-offset-4 hover:text-[#241A25] dark:hover:text-white">
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>My Story in Motion (60 s)</span>
            </button>
          </div>
        </div>

        {/* Right: Restored LARGE Authentic Portrait + Lighter Living DR Monogram Signature */}
        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-sm overflow-hidden rounded-[32px] border border-[#DCA5B5]/70 bg-white p-3 shadow-[0_24px_70px_rgba(112,45,75,0.14)] dark:border-white/15 dark:bg-[#2B1D2D]">
            <div className="relative overflow-hidden rounded-[24px] bg-[#F5DCE7]/40">
              <img
                src={`${baseUrl}portrait-douae.webp`}
                alt="Douae Rahmani — Génie Financier, Actuariat & Finance"
                width={420}
                height={480}
                fetchPriority="high"
                className="aspect-[4/4.3] w-full object-cover object-top"
              />
              <div className="absolute left-3 top-3 rounded-full border border-[#C9A87C]/70 bg-[#241A25]/85 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#FCF7FA] backdrop-blur-sm">
                PFE · FÉV. 2027
              </div>
            </div>

            {/* Lighter Living DR Monogram Signature Strip */}
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[#241A25] px-4 py-3 text-[#FCF7FA]">
              <div className="flex items-center gap-2.5">
                <svg viewBox="0 0 64 36" className="h-7 w-12 shrink-0" aria-hidden="true">
                  <path d="M6 6 L6 30 M6 6 C22 6, 26 12, 26 18 C26 24, 22 30, 6 30" fill="none" stroke="#F5DCE7" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M34 6 L34 30 M34 6 C48 6, 52 10, 52 14.5 C52 19, 47 21, 34 21 M43 21 L54 30" fill="none" stroke="#C9A87C" strokeWidth="2.8" strokeLinecap="round" />
                </svg>
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A87C]">
                    DR · LIVING SIGNATURE
                  </p>
                  <p className="text-[11px] text-[#F5DCE7]">
                    {fr ? 'Actuariat · Finance Quant. · Risques' : 'Actuarial · Quant Finance · Risk'}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-[#DCA5B5]">EMSI</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
