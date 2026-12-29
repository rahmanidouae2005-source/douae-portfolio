import React, { useState } from 'react';
import { Award, Briefcase, Compass, GraduationCap, Users } from 'lucide-react';
import { ENGAGEMENTS } from '../data/portfolioData';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';
import { VaultFragmentId } from '../utils/gamification';
import { VaultFragmentTrigger } from './VaultFragmentTrigger';

interface AcademicTimelineProps {
  lang: Lang;
  onSelectProject: (id: string) => void;
  collectedFragments?: VaultFragmentId[];
  onCollectFragment?: (id: VaultFragmentId) => void;
}

export const AcademicTimeline: React.FC<AcademicTimelineProps> = ({
  lang,
  onSelectProject,
  collectedFragments = [],
  onCollectFragment,
}) => {
  const { data, publishedCertifications: CERTIFICATIONS, publishedTimeline: TIMELINE_STEPS } = usePortfolioStore();
  const PROFILE = data.profile;
  const [catFilter, setCatFilter] = useState<'all' | 'education' | 'internship' | 'distinction'>('all');

  const steps = TIMELINE_STEPS.filter((s) =>
    catFilter === 'all' ? true : s.category === catFilter
  );

  return (
    <section id="timeline" className="py-16 lg:py-24 border-t border-slate-200/70 dark:border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs  text-deeprose dark:text-dusty">
              {lang === 'fr' ? '02 · Parcours, Distinction & Certifications' : '02 · Career, Distinction & Certifications'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-slate-950 dark:text-white mt-1">
              {lang === 'fr' ? 'Parcours Académique & Professionnel' : 'Academic & Career Timeline'}
            </h2>
            {onCollectFragment && <div className="mt-2"><VaultFragmentTrigger fragmentId="FMA-04" code="★-04" collected={collectedFragments.includes('FMA-04')} lang={lang} onCollect={onCollectFragment} /></div>}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', fr: 'Tout', en: 'All' },
                { id: 'distinction', fr: 'Distinction', en: 'Award' },
                { id: 'internship', fr: 'Stages', en: 'Internships' },
                { id: 'education', fr: 'Formation', en: 'Education' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCatFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                  catFilter === f.id
                    ? 'bg-slate-950 dark:bg-cyan-400 text-white dark:text-midnight-950 border-transparent'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-400/60'
                }`}
              >
                {f[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Highlight Banner: 3rd Place Forum Assur'Carrière */}
        <div className="bento-card p-6 sm:p-7 border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-transparent to-cyan-500/10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-amber-700 dark:text-amber-300">
                <Award className="w-4 h-4" />
                {PROFILE.distinction.date[lang]}
              </div>
              <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                {PROFILE.distinction.badge[lang]}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 max-w-2xl">
                {PROFILE.distinction.detail[lang]}
              </p>
            </div>
            <div className="shrink-0 px-5 py-3 rounded-2xl border border-amber-500/40 bg-amber-500/15 text-center">
              <div className="font-display text-3xl font-bold text-amber-700 dark:text-amber-300">
                3<sup className="text-base">e</sup>
              </div>
              <div className="text-[11px] font-mono text-amber-800 dark:text-amber-200">
                FMA · 2026
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Timeline + Right Column (Certifications & Engagements) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 relative pl-6 border-l border-slate-300 dark:border-slate-800 space-y-5">
            {steps.map((step) => {
              const Icon =
                step.category === 'distinction'
                  ? Award
                  : step.category === 'internship'
                  ? Briefcase
                  : GraduationCap;
              return (
                <div key={step.id} className="relative reveal-step">
                  <span
                    className={`absolute -left-[33px] top-4 h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                      step.highlight
                        ? 'bg-amber-400 border-amber-200'
                        : 'bg-cyan-400 border-white dark:border-midnight-950'
                    }`}
                  />
                  <div className="bento-card p-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="inline-flex items-center gap-1.5 text-deeprose dark:text-ballet">
                        <Icon className="w-3.5 h-3.5" />
                        {step.period[lang]}
                      </span>
                      {step.location && (
                        <span className="text-slate-500 dark:text-slate-400">
                          {step.location[lang]}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-medium text-slate-950 dark:text-white">
                      {step.title[lang]}
                    </h3>
                    <div className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                      {step.organization[lang]}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {step.description[lang]}
                    </p>
                    {step.linkedProjectId && (
                      <button
                        type="button"
                        onClick={() => onSelectProject(step.linkedProjectId!)}
                        className="text-xs font-mono text-cyan-600 dark:text-cyan-300 hover:underline pt-1"
                      >
                        {lang === 'fr' ? 'Ouvrir l’étude de cas détaillée →' : 'Open detailed case study →'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Certifications + Engagements */}
          <div className="lg:col-span-5 space-y-6">
            {/* Certifications */}
            <div className="bento-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-medium text-slate-950 dark:text-white">
                  {lang === 'fr' ? 'Certifications (5)' : 'Certifications (5)'}
                </h3>
                <GraduationCap className="w-5 h-5 text-deeprose dark:text-ballet" />
              </div>
              <div className="divide-y" style={{ borderColor: 'var(--lux-border)' }}>
                {CERTIFICATIONS.map((c) => (
                  <div
                    key={c.id}
                    className="py-3.5 first:pt-0 last:pb-0"
                    style={{ borderColor: 'var(--lux-border)' }}
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {c.title[lang]}
                    </div>
                    <div className="text-xs font-mono text-deeprose dark:text-ballet mt-0.5">
                      {c.issuer} {c.platform ? `· ${c.platform}` : ''}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {c.summary[lang]}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Engagements */}
            <div className="bento-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-medium text-slate-950 dark:text-white">
                  {lang === 'fr' ? 'Engagements & Leadership' : 'Leadership & Volunteering'}
                </h3>
                <Users className="w-5 h-5 text-champagne" />
              </div>
              <div className="space-y-2.5">
                {ENGAGEMENTS.map((e) => (
                  <div
                    key={e.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        {e.role[lang]}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        {e.org}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {e.period[lang]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Currently Learning & Professional Roadmap — clearly separated from completed credentials */}
        <div
          className="bento-card p-6 sm:p-8 space-y-6"
          data-testid="currently-learning-roadmap"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--lux-border)' }}>
            <div className="space-y-1">
              <div className="text-xs font-mono uppercase tracking-wider flex items-center gap-2" style={{ color: 'var(--lux-primary)' }}>
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'fr' ? 'En cours & Feuille de route professionnelle' : 'Currently Learning & Professional Roadmap'}
              </div>
              <h3 className="font-display text-2xl font-medium" style={{ color: 'var(--lux-ink)' }}>
                {lang === 'fr'
                  ? 'Progression actuelle & prochaines étapes (2027+)'
                  : 'Current Learning Focus & Next Milestones (2027+)'}
              </h3>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-md border self-start sm:self-auto" style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink-muted)' }}>
              {lang === 'fr' ? 'Distinct des diplômes & expériences déjà validés' : 'Separate from completed credentials'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                tagFr: 'EN COURS · 2026–2027',
                tagEn: 'IN PROGRESS · 2026–2027',
                titleFr: 'Approfondissement quantitatif & Data',
                titleEn: 'Quantitative & Data Deepening',
                descFr: 'Modélisation stochastique et séries temporelles sous Python et R (RStudio / Google Colab), analyse de risques financiers et valorisation DCF/WACC.',
                descEn: 'Stochastic modeling and financial time series in Python and R (RStudio / Google Colab), financial risk analytics, and DCF/WACC valuation.',
              },
              {
                tagFr: 'OBJECTIF · FÉVRIER 2027',
                tagEn: 'GOAL · FEBRUARY 2027',
                titleFr: 'Stage PFE (4 mois) — Finance / Actuariat / Risques',
                titleEn: '4-Month PFE Internship — Finance / Actuarial / Risk',
                descFr: 'Rejoindre une équipe en ingénierie financière, actuariat, gestion des risques ou contrôle financier (banque, assurance, réassurance ou grand groupe).',
                descEn: 'Join a Financial Engineering, Actuarial, Risk Management, or Financial Control team in banking, insurance, reinsurance, or corporate finance.',
              },
              {
                tagFr: 'HORIZON · 2027–2028',
                tagEn: 'HORIZON · 2027–2028',
                titleFr: 'Master 2 Actuariat / Finance Quantitative',
                titleEn: 'Master 2 Actuarial Science / Quantitative Finance',
                descFr: 'Poursuite en Master 2 spécialisé (France / international) pour consolider les mathématiques actuarielles, la tarification et la gouvernance des risques.',
                descEn: 'Pursue a specialized Master 2 (France / international) to deepen actuarial mathematics, pricing, and quantitative risk governance.',
              },
            ].map((item) => (
              <div
                key={item.titleEn}
                className="p-4 rounded-xl border space-y-2"
                style={{
                  backgroundColor: 'var(--lux-surface-soft)',
                  borderColor: 'var(--lux-border)',
                }}
              >
                <div className="text-[11px] font-mono" style={{ color: 'var(--lux-primary)' }}>
                  {lang === 'fr' ? item.tagFr : item.tagEn}
                </div>
                <div className="font-display text-lg font-medium leading-snug" style={{ color: 'var(--lux-ink)' }}>
                  {lang === 'fr' ? item.titleFr : item.titleEn}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
                  {lang === 'fr' ? item.descFr : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
