import React, { useMemo, useState } from 'react';
import { Award, BarChart3, Briefcase, Code2, Globe2, GraduationCap } from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { DomainId, Lang } from '../data/types';
import { VaultFragmentId } from '../utils/gamification';
import { VaultFragmentTrigger } from './VaultFragmentTrigger';

interface IntelligenceDashboardProps {
  lang: Lang;
  onSelectProject: (id: string) => void;
  collectedFragments?: VaultFragmentId[];
  onCollectFragment?: (id: VaultFragmentId) => void;
}

export const IntelligenceDashboard: React.FC<IntelligenceDashboardProps> = ({
  lang,
  onSelectProject,
  collectedFragments = [],
  onCollectFragment,
}) => {
  const { data, publishedProjects: CASE_STUDIES, publishedCertifications: CERTIFICATIONS } = usePortfolioStore();
  const PROFILE = data.profile;
  const SKILL_DOMAINS = data.domains;
  const [activeDomain, setActiveDomain] = useState<DomainId | 'all'>('all');

  const stats = useMemo(() => {
    const internships = CASE_STUDIES.filter((c) => c.kind === 'internship').length;
    const projects = CASE_STUDIES.filter((c) => c.kind === 'project').length;
    return {
      totalWorks: CASE_STUDIES.length,
      internships,
      projects,
      certifications: CERTIFICATIONS.length,
      tools: PROFILE.toolsOrdered.length,
      languages: PROFILE.languages.length,
    };
  }, [CASE_STUDIES, CERTIFICATIONS, PROFILE]);

  const domainCounts = useMemo(() => {
    return SKILL_DOMAINS.map((d) => ({
      ...d,
      count: CASE_STUDIES.filter((c) => c.domains.includes(d.id)).length,
    })).sort((a, b) => b.count - a.count);
  }, [CASE_STUDIES, SKILL_DOMAINS]);

  const maxDomainCount = Math.max(...domainCounts.map((d) => d.count), 1);

  const yearProgression = useMemo(() => {
    const years = [2024, 2025, 2026];
    return years.map((y) => ({
      year: y,
      internships: CASE_STUDIES.filter((c) => c.year === y && c.kind === 'internship').length,
      projects: CASE_STUDIES.filter((c) => c.year === y && c.kind === 'project').length,
    }));
  }, [CASE_STUDIES]);

  const filteredWorks = useMemo(() => {
    if (activeDomain === 'all') return CASE_STUDIES;
    return CASE_STUDIES.filter((c) => c.domains.includes(activeDomain));
  }, [activeDomain]);

  return (
    <section id="dashboard" className="py-16 lg:py-24 border-t border-slate-200/70 dark:border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
              {lang === 'fr' ? '01 · Tableau de bord analytique' : '01 · Analytical Overview'}
            </p>
            {onCollectFragment && <div className="mt-2"><VaultFragmentTrigger fragmentId="SIGMA-01" code="Σ-01" collected={collectedFragments.includes('SIGMA-01')} lang={lang} onCollect={onCollectFragment} /></div>}
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white mt-1">
              {lang === 'fr' ? 'Professional Intelligence Dashboard' : 'Professional Intelligence Dashboard'}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">
            {lang === 'fr'
              ? 'Indicateurs calculés dynamiquement à partir des réalisations, stages, certifications et outils vérifiés sur le CV — aucun pourcentage arbitraire.'
              : 'Indicators dynamically computed from CV-verified projects, internships, certifications, and tools — zero arbitrary mastery percentages.'}
          </p>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bento-card p-5">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-mono">
              <span>{lang === 'fr' ? 'RÉALISATIONS' : 'REALIZATIONS'}</span>
              <Briefcase className="w-4 h-4 text-cyan-500" />
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-slate-950 dark:text-white">
              {stats.totalWorks}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {stats.internships} {lang === 'fr' ? 'stages' : 'internships'} · {stats.projects}{' '}
              {lang === 'fr' ? 'projets' : 'projects'}
            </div>
          </div>

          <div className="bento-card p-5">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-mono">
              <span>{lang === 'fr' ? 'CERTIFICATIONS' : 'CERTIFICATIONS'}</span>
              <GraduationCap className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-slate-950 dark:text-white">
              {stats.certifications}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              IBM · UIUC · EDUCBA · UVA · OFPPT
            </div>
          </div>

          <div className="bento-card p-5">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-mono">
              <span>{lang === 'fr' ? 'OUTILS MAÎTRISÉS' : 'CORE TOOLS'}</span>
              <Code2 className="w-4 h-4 text-sky-400" />
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-slate-950 dark:text-white">
              {stats.tools}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Python, R, Excel, SPSS, Sage, SIMPL
            </div>
          </div>

          <div className="bento-card p-5">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-mono">
              <span>{lang === 'fr' ? 'LANGUES' : 'LANGUAGES'}</span>
              <Globe2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-slate-950 dark:text-white">
              {stats.languages}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              AR (nat.) · FR (C1) · EN (C1)
            </div>
          </div>

          <div className="bento-card p-5 col-span-2 lg:col-span-1 border-amber-500/30">
            <div className="flex items-center justify-between text-amber-600 dark:text-amber-300 text-xs font-mono">
              <span>DISTINCTION</span>
              <Award className="w-4 h-4" />
            </div>
            <div className="mt-3 font-display text-2xl font-bold text-slate-950 dark:text-white">
              3<sup className="text-sm">e</sup> {lang === 'fr' ? 'place' : 'place'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Forum Assur’Carrière · FMA 2026
            </div>
          </div>
        </div>

        {/* Bento Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Domain Distribution Interactive Chart */}
          <div className="bento-card p-6 lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-cyan-500" />
                  {lang === 'fr'
                    ? 'Répartition des réalisations par domaine'
                    : 'Projects & Internships by Domain'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'fr'
                    ? 'Cliquez sur un domaine pour filtrer le réseau des réalisations ci-contre.'
                    : 'Click a domain bar to filter the linked realizations panel.'}
                </p>
              </div>
              {activeDomain !== 'all' && (
                <button
                  type="button"
                  onClick={() => setActiveDomain('all')}
                  className="text-xs font-mono text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  {lang === 'fr' ? 'Réinitialiser' : 'Reset'}
                </button>
              )}
            </div>

            <div className="space-y-3">
              {domainCounts.map((d) => {
                const isSelected = activeDomain === d.id;
                const pct = Math.round((d.count / maxDomainCount) * 100);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveDomain(isSelected ? 'all' : d.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-cyan-400/60 bg-cyan-500/10'
                        : 'border-transparent hover:bg-slate-100/80 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {d.label[lang]}
                      </span>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {d.count} {lang === 'fr' ? 'réalisation(s)' : 'item(s)'}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: d.accent }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Chronological Progression + Filtered Linked Realizations */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Chronological Activity Chart */}
            <div className="bento-card p-6">
              <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                {lang === 'fr' ? 'Progression chronologique (2024–2026)' : 'Chronological Progression (2024–2026)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
                {lang === 'fr'
                  ? 'Montée en complexité de la comptabilité générale vers la modélisation actuarielle.'
                  : 'Progression from general accounting to quantitative & actuarial modeling.'}
              </p>

              <div className="grid grid-cols-3 gap-4 items-end h-36 pt-2">
                {yearProgression.map((item) => {
                  const total = item.internships + item.projects;
                  const hPct = Math.max(24, (total / 4) * 100);
                  return (
                    <div key={item.year} className="flex flex-col items-center h-full justify-end">
                      <span className="font-mono text-xs text-cyan-600 dark:text-cyan-300 mb-1">
                        {total}
                      </span>
                      <div
                        className="w-full max-w-[68px] rounded-t-xl bg-gradient-to-t from-indigo-500/70 to-cyan-400/90 transition-all duration-500 flex flex-col justify-end overflow-hidden"
                        style={{ height: `${hPct}%` }}
                      />
                      <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 mt-2">
                        {item.year}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.internships}S · {item.projects}P
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Linked Realizations Matrix */}
            <div className="bento-card p-6 flex-1">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                  {lang === 'fr' ? 'Réalisations associées' : 'Linked Realizations'}
                </h3>
                <span className="font-mono text-xs text-cyan-600 dark:text-cyan-400">
                  {filteredWorks.length} / {CASE_STUDIES.length}
                </span>
              </div>
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {filteredWorks.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onSelectProject(w.id)}
                    className="w-full text-left px-3 py-2 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-cyan-400/50 bg-slate-50/70 dark:bg-midnight-950/60 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {w.title[lang]}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {w.organization[lang]} · {w.period[lang]}
                      </div>
                    </div>
                    <span className="shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">
                      {w.kind === 'internship'
                        ? lang === 'fr'
                          ? 'Stage'
                          : 'Intern'
                        : lang === 'fr'
                        ? 'Projet'
                        : 'Project'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
