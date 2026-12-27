import React from 'react';
import { ArrowRight, Award, CheckCircle2, Circle, Compass, X } from 'lucide-react';
import { PASSPORT_MILESTONES } from '../data/v2Data';
import { Lang, PassportMilestoneId } from '../data/types';

interface PortfolioPassportProps {
  open: boolean;
  lang: Lang;
  unlocked: PassportMilestoneId[];
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
}

export const PortfolioPassport: React.FC<PortfolioPassportProps> = ({
  open,
  lang,
  unlocked,
  onClose,
  onNavigate,
}) => {
  if (!open) return null;

  const total = PASSPORT_MILESTONES.length;
  const pct = Math.round((unlocked.length / total) * 100);
  const remaining = PASSPORT_MILESTONES.filter((m) => !unlocked.includes(m.id));

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Passport"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 h-full overflow-y-auto p-6 flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-500 uppercase tracking-wider">
                <Compass className="w-3.5 h-3.5" />
                Portfolio Passport
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {lang === 'fr' ? 'Votre progression d’exploration' : 'Your Exploration Progress'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900"
              aria-label="Close Passport"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress summary */}
          <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {unlocked.length} / {total} {lang === 'fr' ? 'étapes débloquées' : 'milestones unlocked'}
              </span>
              <span className="font-mono font-bold text-cyan-500">{pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-indigo-400 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            {unlocked.length === total && (
              <div className="flex items-center gap-2 text-xs text-emerald-500 font-semibold pt-1">
                <Award className="w-4 h-4" />
                {lang === 'fr'
                  ? 'Exploration complète — Merci d’avoir testé l’ensemble de la plateforme !'
                  : 'Complete exploration — Thank you for experiencing the full platform!'}
              </div>
            )}
          </div>

          {/* Milestones list */}
          <div className="space-y-2.5">
            {PASSPORT_MILESTONES.map((m) => {
              const done = unlocked.includes(m.id);
              return (
                <div
                  key={m.id}
                  className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                    done
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {m.title[lang]}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {m.description[lang]}
                      </p>
                    </div>
                  </div>
                  {!done && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(m.targetSection);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-500 hover:underline shrink-0"
                    >
                      {lang === 'fr' ? 'Aller' : 'Go'}
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Recommendation footer */}
        {remaining.length > 0 && (
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1.5">
              {lang === 'fr' ? 'Prochaine étape recommandée' : 'Recommended Next Step'}
            </div>
            <button
              type="button"
              onClick={() => {
                onNavigate(remaining[0].targetSection);
                onClose();
              }}
              className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition"
            >
              <span>{remaining[0].actionLabel[lang]}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
