import React from 'react';
import {
  ArrowRight,
  Briefcase,
  Compass,
  GraduationCap,
  LineChart,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { VISITOR_PROFILES } from '../data/v2Data';
import { Lang, VisitorProfileId } from '../data/types';

interface VisitorJourneyModalProps {
  open: boolean;
  lang: Lang;
  currentProfile: VisitorProfileId | null;
  onSelect: (profile: VisitorProfileId) => void;
  onSkip: () => void;
}

const ICONS: Record<VisitorProfileId, React.ReactNode> = {
  recruiter: <Briefcase className="w-5 h-5 text-cyan-400" />,
  'finance-pro': <LineChart className="w-5 h-5 text-indigo-400" />,
  student: <GraduationCap className="w-5 h-5 text-emerald-400" />,
  explorer: <Compass className="w-5 h-5 text-amber-400" />,
};

export const VisitorJourneyModal: React.FC<VisitorJourneyModalProps> = ({
  open,
  lang,
  currentProfile,
  onSelect,
  onSkip,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'fr' ? 'Parcours visiteur personnalisé' : 'Personalized visitor journey'}
    >
      <div className="bento-card w-full max-w-2xl p-6 sm:p-8 relative my-auto">
        <button
          type="button"
          onClick={onSkip}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800 transition"
          aria-label={lang === 'fr' ? 'Ignorer' : 'Skip'}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-300 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>DOUAE RAHMANI — BEYOND THE PORTFOLIO</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          {lang === 'fr'
            ? 'Comment souhaitez-vous explorer mon univers ?'
            : 'How would you like to explore my universe?'}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {lang === 'fr'
            ? 'Choisissez un profil pour adapter automatiquement l’ordre des sections, les projets recommandés et les défis proposés. Modifiable à tout moment, mémorisé localement.'
            : 'Pick a profile to dynamically adapt section order, recommended projects, and featured challenges. Changeable anytime, stored locally without an account.'}
        </p>

        <div className="mt-6 grid sm:grid-cols-2 gap-3.5">
          {VISITOR_PROFILES.map((p) => {
            const active = currentProfile === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect(p.id)}
                className={`text-left p-4 rounded-xl border transition-all group ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/10 ring-1 ring-cyan-400/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 hover:border-cyan-400/50 hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-slate-900/5 dark:bg-slate-800/80 flex items-center justify-center">
                    {ICONS[p.id]}
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition" />
                </div>
                <div className="mt-3 font-semibold text-slate-900 dark:text-white">
                  {p.label[lang]}
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {p.tagline[lang]}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/70 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'fr'
              ? 'Aucune donnée personnelle collectée · Préférence enregistrée sur cet appareil.'
              : 'Zero personal data collected · Preference saved locally on this device.'}
          </span>
          <button
            type="button"
            onClick={onSkip}
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-500 underline underline-offset-4"
          >
            {lang === 'fr' ? 'Ignorer et explorer librement' : 'Skip & explore freely'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface VisitorProfileBannerProps {
  lang: Lang;
  profileId: VisitorProfileId | null;
  onChangeProfile: () => void;
  onNavigate: (sectionId: string) => void;
}

export const VisitorProfileBanner: React.FC<VisitorProfileBannerProps> = ({
  lang,
  profileId,
  onChangeProfile,
  onNavigate,
}) => {
  if (!profileId) return null;
  const cfg = VISITOR_PROFILES.find((p) => p.id === profileId);
  if (!cfg) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="bento-card p-4 sm:p-5 border-cyan-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shrink-0">
            {ICONS[cfg.id]}
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {cfg.bannerTitle[lang]}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {cfg.bannerSubtitle[lang]}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(cfg.primaryCta.target)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition"
          >
            {cfg.primaryCta.label[lang]}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onChangeProfile}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-cyan-400 transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {lang === 'fr' ? 'Changer de profil' : 'Switch profile'}
          </button>
        </div>
      </div>
    </div>
  );
};
