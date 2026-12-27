import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  FolderKanban,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CASE_STUDIES, SKILL_DOMAINS } from '../data/portfolioData';
import { CaseStudy, DomainId, Lang } from '../data/types';

interface ProjectIntelligenceCenterProps {
  lang: Lang;
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
}

const ALL_TOOLS = ['Python', 'Excel', 'SIMPL', 'Sage', 'PowerPoint', 'Word'];

const CaseStudyViz: React.FC<{ vizType: CaseStudy['vizType']; lang: Lang }> = ({ vizType, lang }) => {
  // Methodological / schematic SVG diagrams — never fake real company figures
  if (vizType === 'ipo-event') {
    return (
      <svg viewBox="0 0 560 150" className="w-full h-36 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800 p-2">
        <text x="16" y="22" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
          {lang === 'fr' ? 'SCHÉMA MÉTHODOLOGIQUE — FENÊTRES D’ÉTUDE D’ÉVÉNEMENT (CAPM)' : 'METHODOLOGY DIAGRAM — EVENT STUDY WINDOWS (CAPM)'}
        </text>
        <line x1="28" y1="90" x2="532" y2="90" stroke="currentColor" className="text-slate-400" strokeWidth="1.5" />
        {/* Estimation Window */}
        <rect x="40" y="62" width="200" height="22" rx="6" fill="rgba(129,140,248,0.22)" stroke="#818CF8" />
        <text x="140" y="77" textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-200 text-[10px] font-mono">
          {lang === 'fr' ? 'Fenêtre d’estimation (CAPM)' : 'Estimation Window (CAPM)'}
        </text>
        {/* Event Day */}
        <line x1="310" y1="38" x2="310" y2="122" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="310" cy="90" r="5" fill="#22D3EE" />
        <text x="310" y="138" textAnchor="middle" className="fill-cyan-600 dark:fill-cyan-300 text-[10px] font-mono font-semibold">
          t = 0 (IPO Cash Plus)
        </text>
        {/* Short-term & Medium-term Windows */}
        <rect x="275" y="62" width="75" height="22" rx="6" fill="rgba(34,211,238,0.22)" stroke="#22D3EE" />
        <text x="312" y="54" textAnchor="middle" className="fill-cyan-700 dark:fill-cyan-300 text-[9px] font-mono">
          {lang === 'fr' ? 'Court terme (modéré)' : 'Short-term (moderate)'}
        </text>
        <rect x="358" y="62" width="150" height="22" rx="6" fill="rgba(148,163,184,0.16)" stroke="#94A3B8" />
        <text x="433" y="77" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono">
          {lang === 'fr' ? 'Moyen terme (non signif.)' : 'Medium-term (not signif.)'}
        </text>
      </svg>
    );
  }

  const stepsByType: Record<CaseStudy['vizType'], string[]> = {
    'tmsa-pipeline': lang === 'fr'
      ? ['États financiers & Budgets', 'Modèles Python (Risques)', 'Analyse des écarts', 'Dashboards Excel KPI']
      : ['Financials & Budgets', 'Python Risk Models', 'Variance Analysis', 'Excel KPI Dashboards'],
    'ipo-event': [],
    'montage-structure': lang === 'fr'
      ? ['Besoins CapEx & BFR', 'Mix FP / Dette / Crédit-bail', 'Tableaux d’amortissement', 'VAN · TRI · Remboursement']
      : ['CapEx & WCR Needs', 'Equity / Debt / Lease', 'Amortization Tables', 'NPV · IRR · Repayment'],
    'ocp-diagnostic': lang === 'fr'
      ? ['Bilan Fonctionnel', 'Rentabilité & SIG', 'Trésorerie & BFR', 'Plan Financement & Budget']
      : ['Functional Balance Sheet', 'Profitability Ratios', 'Cash & WCR', 'Financing Plan & Budget'],
    'dri-control': lang === 'fr'
      ? ['Déclarations SIMPL / SIT', 'Contrôle IS · TVA · IR', 'Détection d’incohérences', 'Contrôle sur pièces']
      : ['SIMPL / SIT Filings', 'CIT · VAT · PIT Checks', 'Anomaly Detection', 'Documentary Audit'],
    'stm-accounting': lang === 'fr'
      ? ['Pièces comptables', 'Saisie Sage (CGNC)', 'Déclarations mensuelles', 'États fiscaux']
      : ['Accounting Vouchers', 'Sage Entries (CGNC)', 'Monthly Tax Returns', 'Fiscal Statements'],
    'entrepreneuriat-bp': lang === 'fr'
      ? ['Étude de marché', 'Business Model', 'Business Plan', 'Prévisions financières']
      : ['Market Study', 'Business Model', 'Business Plan', 'Financial Forecasts'],
    'akdital-ratios': lang === 'fr'
      ? ['États financiers', 'Ratios financiers', 'Performance', 'Position concurrentielle']
      : ['Financial Statements', 'Financial Ratios', 'Performance', 'Competitive Position'],
  };

  const steps = stepsByType[vizType];
  return (
    <div className="rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800 p-4">
      <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
        {lang === 'fr' ? 'Architecture méthodologique (schéma illustratif)' : 'Methodological Architecture (illustrative flow)'}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {steps.map((s, idx) => (
          <div
            key={s}
            className="p-3 rounded-lg bg-white dark:bg-midnight-900 border border-slate-200 dark:border-slate-700/80 relative"
          >
            <span className="font-mono text-[10px] text-cyan-600 dark:text-cyan-400">
              0{idx + 1}
            </span>
            <div className="text-xs font-medium text-slate-800 dark:text-slate-100 mt-1">
              {s}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProjectIntelligenceCenter: React.FC<ProjectIntelligenceCenterProps> = ({
  lang,
  selectedProjectId,
  onSelectProject,
}) => {
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'internship' | 'project'>('all');
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>('all');
  const [toolFilter, setToolFilter] = useState<string>('all');

  const activeCase = useMemo(
    () => CASE_STUDIES.find((c) => c.id === selectedProjectId) || null,
    [selectedProjectId]
  );

  // Close modal on Escape
  useEffect(() => {
    if (!activeCase) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCase, onSelectProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CASE_STUDIES.filter((c) => {
      if (kindFilter !== 'all' && c.kind !== kindFilter) return false;
      if (domainFilter !== 'all' && !c.domains.includes(domainFilter)) return false;
      if (toolFilter !== 'all' && !c.tools.includes(toolFilter)) return false;
      if (!q) return true;
      const hay = [
        c.title[lang],
        c.organization[lang],
        c.tagline[lang],
        c.tools.join(' '),
        c.results[lang],
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, kindFilter, domainFilter, toolFilter, lang]);

  const handleCardMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <section id="projects" className="py-16 lg:py-24 border-t border-slate-200/70 dark:border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
              {lang === 'fr' ? '03 · Études de cas & Stages' : '03 · Case Studies & Internships'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white mt-1">
              Project Intelligence Center
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg">
            {lang === 'fr'
              ? 'Filtrez par type, domaine ou outil et ouvrez chaque réalisation pour explorer l’étude de cas complète en 10 sections.'
              : 'Filter by type, domain, or tool and open any realization to inspect its full 10-section case study.'}
          </p>
        </div>

        {/* Search & Multi-criteria Filters */}
        <div className="bento-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'fr'
                    ? 'Rechercher (ex. Python, CAPM, TMSA, Cash Plus, VAN, SIMPL)...'
                    : 'Search (e.g. Python, CAPM, TMSA, Cash Plus, NPV, SIMPL)...'
                }
                aria-label={lang === 'fr' ? 'Rechercher un projet' : 'Search projects'}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-100/80 dark:bg-midnight-950 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              />
            </div>

            {/* Kind Filter */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'all', fr: 'Tout (8)', en: 'All (8)' },
                  { id: 'internship', fr: 'Stages (3)', en: 'Internships (3)' },
                  { id: 'project', fr: 'Projets (5)', en: 'Projects (5)' },
                ] as const
              ).map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setKindFilter(k.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                    kindFilter === k.id
                      ? 'bg-slate-950 dark:bg-cyan-400 text-white dark:text-midnight-950 border-transparent'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-400/50'
                  }`}
                >
                  {k[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Domain & Tool Filter Row */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-800">
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'FILTRES :' : 'FILTERS:'}
            </span>
            <select
              aria-label={lang === 'fr' ? 'Filtrer par domaine' : 'Filter by domain'}
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value as DomainId | 'all')}
              className="px-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-midnight-950 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              <option value="all">{lang === 'fr' ? 'Tous les domaines' : 'All domains'}</option>
              {SKILL_DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label[lang]}
                </option>
              ))}
            </select>

            <select
              aria-label={lang === 'fr' ? 'Filtrer par outil' : 'Filter by tool'}
              value={toolFilter}
              onChange={(e) => setToolFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-midnight-950 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              <option value="all">{lang === 'fr' ? 'Tous les outils' : 'All tools'}</option>
              {ALL_TOOLS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            {(query || kindFilter !== 'all' || domainFilter !== 'all' || toolFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setKindFilter('all');
                  setDomainFilter('all');
                  setToolFilter('all');
                }}
                className="text-xs font-mono text-cyan-600 dark:text-cyan-400 hover:underline ml-auto"
              >
                {lang === 'fr' ? 'Réinitialiser les filtres' : 'Reset filters'}
              </button>
            )}
          </div>
        </div>

        {/* Asymmetric Bento Gallery */}
        {filtered.length === 0 ? (
          <div className="bento-card p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {lang === 'fr'
                ? 'Aucune réalisation ne correspond à ces critères.'
                : 'No realization matches the selected filters.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setKindFilter('all');
                setDomainFilter('all');
                setToolFilter('all');
              }}
              className="text-xs font-mono text-cyan-600 dark:text-cyan-400 underline"
            >
              {lang === 'fr' ? 'Afficher les 8 réalisations' : 'Show all 8 realizations'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {filtered.map((item, idx) => {
              const spanClass =
                item.featured && idx < 2 ? 'lg:col-span-6' : 'lg:col-span-4';
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseMove={handleCardMove}
                  onClick={() => onSelectProject(item.id)}
                  className={`bento-card spotlight-card p-6 text-left flex flex-col justify-between gap-4 hover:-translate-y-1 ${spanClass}`}
                >
                  <div className="relative z-10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono ${
                          item.kind === 'internship'
                            ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30'
                            : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30'
                        }`}
                      >
                        {item.kind === 'internship' ? (
                          <Briefcase className="w-3 h-3" />
                        ) : (
                          <FolderKanban className="w-3 h-3" />
                        )}
                        {item.kind === 'internship'
                          ? lang === 'fr'
                            ? 'Stage'
                            : 'Internship'
                          : lang === 'fr'
                          ? 'Projet Académique'
                          : 'Academic Project'}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {item.period[lang]}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-slate-950 dark:text-white leading-snug">
                        {item.title[lang]}
                      </h3>
                      <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400 mt-1">
                        {item.organization[lang]}
                      </p>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.tagline[lang]}
                    </p>
                  </div>

                  <div className="relative z-10 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {item.tools.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-midnight-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-cyan-600 dark:text-cyan-300 shrink-0">
                      {lang === 'fr' ? 'Étude de cas' : 'Case study'}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 10-Section Case Study Modal */}
      {activeCase && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-md"
          onClick={() => onSelectProject(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-midnight-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-600 dark:text-cyan-400">
                  <span>
                    {activeCase.kind === 'internship'
                      ? lang === 'fr'
                        ? 'STAGE PROFESSIONNEL'
                        : 'PROFESSIONAL INTERNSHIP'
                      : lang === 'fr'
                      ? 'PROJET ACADÉMIQUE'
                      : 'ACADEMIC PROJECT'}
                  </span>
                  <span>·</span>
                  <span>{activeCase.period[lang]}</span>
                </div>
                <h3
                  id="case-study-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-1"
                >
                  {activeCase.title[lang]}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {activeCase.organization[lang]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                aria-label={lang === 'fr' ? 'Fermer' : 'Close'}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 10 Structured Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800">
                <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mb-1.5">
                  01 · {lang === 'fr' ? 'CONTEXTE & PROBLÉMATIQUE' : 'CONTEXT & PROBLEM'}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeCase.context[lang]}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800">
                <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mb-1.5">
                  02 · {lang === 'fr' ? 'OBJECTIFS' : 'OBJECTIVES'}
                </div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {activeCase.objectives[lang].map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800">
                <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mb-1.5">
                  03 · {lang === 'fr' ? 'MÉTHODOLOGIE' : 'METHODOLOGY'}
                </div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {activeCase.methodology[lang].map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800 space-y-3">
                <div>
                  <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mb-1">
                    04 · {lang === 'fr' ? 'DONNÉES UTILISÉES' : 'DATA USED'}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeCase.dataUsed[lang]}
                  </p>
                </div>
                <div>
                  <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mb-1.5">
                    05 · {lang === 'fr' ? 'OUTILS MOBILISÉS' : 'TOOLS USED'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCase.tools.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-1 rounded-lg text-xs font-mono bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800">
                <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mb-1.5">
                  06 · {lang === 'fr' ? 'MODÈLES & ANALYSES RÉALISÉS' : 'MODELS & ANALYSES'}
                </div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {activeCase.modelsAndAnalyses[lang].map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/25">
                <div className="font-mono text-xs text-emerald-700 dark:text-emerald-300 mb-1.5">
                  07 · {lang === 'fr' ? 'RÉSULTATS (FAITS CV)' : 'RESULTS (CV-VERIFIED)'}
                </div>
                <p className="text-slate-800 dark:text-slate-100 leading-relaxed">
                  {activeCase.results[lang]}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-2">
                  {activeCase.resultsNote[lang]}
                </p>
              </div>
            </div>

            {/* 08 · Visualization */}
            <div>
              <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mb-2">
                08 · {lang === 'fr' ? 'VISUALISATION MÉTHODOLOGIQUE' : 'METHODOLOGICAL VISUALIZATION'}
              </div>
              <CaseStudyViz vizType={activeCase.vizType} lang={lang} />
            </div>

            {/* 09 & 10 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800">
                <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mb-2">
                  09 · {lang === 'fr' ? 'COMPÉTENCES DÉMONTRÉES' : 'SKILLS DEMONSTRATED'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeCase.skillsDemonstrated[lang].map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-full text-xs bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 border border-indigo-500/20"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-midnight-950/70 border border-slate-200/80 dark:border-slate-800">
                <div className="font-mono text-xs text-cyan-600 dark:text-cyan-400 mb-1.5">
                  10 · {lang === 'fr' ? 'LIMITES & PERSPECTIVES' : 'LIMITS & PERSPECTIVES'}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeCase.limitsAndPerspectives[lang]}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
