import React from 'react';
import {
  ArrowUpRight,
  Award,
  Box,
  Briefcase,
  FileText,
  Gamepad2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';

interface DigitalTwinSectionProps {
  lang: Lang;
  onOpenOffice: () => void;
  onOpenGame: () => void;
  onOpenAdmin: () => void;
  onOpenDynamicCv: () => void;
}

export const DigitalTwinSection: React.FC<DigitalTwinSectionProps> = ({
  lang,
  onOpenOffice,
  onOpenGame,
  onOpenAdmin,
  onOpenDynamicCv,
}) => {
  const { publishedProjects, publishedCertifications, publishedSkills, syncMode } = usePortfolioStore();

  return (
    <section
      id="digital-twin"
      className="relative py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      aria-labelledby="digital-twin-heading"
    >
      <div className="bento-card p-6 sm:p-10 border border-cyan-500/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider border border-rosegold/30 bg-ballet/50 dark:bg-burgundy/25 text-burgundy dark:text-dusty">
              <Sparkles className="w-3.5 h-3.5" />
              DOUAE DIGITAL TWIN · INSIDE MY WORLD
            </div>

            <h2
              id="digital-twin-heading"
              className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              {lang === 'fr'
                ? 'Explorez mon bureau professionnel 3D & vivez mes missions analytiques'
                : 'Explore my 3D virtual office & experience my analytical missions'}
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {lang === 'fr'
                ? 'Explore my world. Experience my expertise. Une plateforme digitale réaliste synchronisée en temps réel : bureau exécutif 3D Three.js (avec alternative plan 2D), aventure professionnelle « The Douae Experience », CV dynamique ATS et studio d’administration privé.'
                : 'Explore my world. Experience my expertise. A realistic, real-time synchronized digital platform: Three.js 3D executive office (with 2D architectural fallback), A Day With Douae interactive missions, dynamic ATS CV, and private DR Admin Studio.'}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                data-testid="open-3d-office-btn"
                onClick={onOpenOffice}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 dark:bg-cyan-500 text-white dark:text-slate-950 font-semibold text-sm hover:opacity-90 transition shadow-lg"
              >
                <Box className="w-4 h-4" />
                {lang === 'fr' ? 'Entrer dans le Bureau Virtuel 3D' : 'Enter 3D Virtual Office'}
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                data-testid="open-day-game-btn"
                onClick={onOpenGame}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white font-semibold text-sm hover:border-cyan-400 transition"
              >
                <Gamepad2 className="w-4 h-4 text-rosegold" />
                {lang === 'fr' ? 'A Day With Douae (5 missions)' : 'A Day With Douae (5 missions)'}
              </button>

              <button
                type="button"
                data-testid="open-dynamic-cv-btn"
                onClick={onOpenDynamicCv}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:border-cyan-400 transition"
              >
                <FileText className="w-4 h-4 text-emerald-500" />
                {lang === 'fr' ? 'CV Dynamique ATS' : 'Dynamic ATS CV'}
              </button>

              <button
                type="button"
                data-testid="open-admin-studio-btn"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:border-cyan-400 transition"
              >
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                DR Admin Studio
              </button>
            </div>
          </div>

          {/* Live Synchronized Architecture Card */}
          <div className="lg:w-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Single Source of Truth
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                {syncMode === 'supabase' ? 'Supabase Realtime' : 'Realtime Sync'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-center">
                <Briefcase className="w-4 h-4 text-cyan-500 mx-auto" />
                <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white" data-testid="live-projects-count">
                  {publishedProjects.length}
                </p>
                <p className="text-[10px] text-slate-500">Projets</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-center">
                <Award className="w-4 h-4 text-emerald-500 mx-auto" />
                <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white" data-testid="live-certs-count">
                  {publishedCertifications.length}
                </p>
                <p className="text-[10px] text-slate-500">Certifs</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-center">
                <Sparkles className="w-4 h-4 text-indigo-500 mx-auto" />
                <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white" data-testid="live-skills-count">
                  {publishedSkills.length}
                </p>
                <p className="text-[10px] text-slate-500">Skills</p>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {lang === 'fr'
                ? 'Le moteur 3D Three.js est chargé uniquement à la demande pour préserver une ouverture instantanée du portfolio.'
                : 'The Three.js 3D engine loads strictly on demand so the main portfolio opens instantaneously.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
