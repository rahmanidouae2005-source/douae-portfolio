import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  FlaskConical,
  FolderKanban,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { CaseStudy, DomainId, Lang } from '../data/types';
import { VaultFragmentId } from '../utils/gamification';
import { VaultFragmentTrigger } from './VaultFragmentTrigger';

interface ProjectIntelligenceCenterProps {
  lang: Lang;
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  recommendedProjectIds?: string[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onSandboxInteract?: () => void;
  collectedFragments?: VaultFragmentId[];
  onCollectFragment?: (id: VaultFragmentId) => void;
}

const ProjectSandbox: React.FC<{
  project: CaseStudy;
  lang: Lang;
  onInteract: () => void;
}> = ({ project, lang, onInteract }) => {
  // Generic interactive sliders tailored per project vizType
  const [p1, setP1] = useState(50);
  const [p2, setP2] = useState(35);
  const [p3, setP3] = useState(20);

  const handle = (setter: React.Dispatch<React.SetStateAction<number>>, val: number) => {
    setter(val);
    onInteract();
  };

  let title = '';
  let controls: { label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void }[] = [];
  let metrics: { label: string; value: string; accent: string }[] = [];
  let takeaway = '';

  if (project.id === 'tmsa') {
    const budget = 80 + p1 * 1.2; // M MAD
    const overrunPct = (p2 - 25) * 0.4; // -10% to +30%
    const rateStress = 3 + p3 * 0.08; // 3% to 11%
    const realized = budget * (1 + overrunPct / 100);
    const dscr = Math.max(0.6, 1.85 - (overrunPct * 0.02 + (rateStress - 4.5) * 0.08));
    title = lang === 'fr' ? 'Sandbox : Écart budgétaire & stress-test financement portuaire' : 'Sandbox: Port Infrastructure Budget Variance & Stress Test';
    controls = [
      { label: lang === 'fr' ? 'CAPEX budgété (M MAD)' : 'Budgeted CAPEX (M MAD)', value: p1, min: 10, max: 100, unit: 'M', onChange: (v) => handle(setP1, v) },
      { label: lang === 'fr' ? 'Glissement coût / aléas (%)' : 'Cost Variance / Shock (%)', value: p2, min: 0, max: 80, unit: '%', onChange: (v) => handle(setP2, v) },
      { label: lang === 'fr' ? 'Stress taux de financement' : 'Financing Rate Stress', value: p3, min: 0, max: 100, unit: 'idx', onChange: (v) => handle(setP3, v) },
    ];
    metrics = [
      { label: lang === 'fr' ? 'CAPEX réalisé simulé' : 'Simulated Actual CAPEX', value: `${realized.toFixed(1)} M MAD`, accent: 'text-cyan-400' },
      { label: lang === 'fr' ? 'Écart budgétaire' : 'Budget Variance', value: `${overrunPct >= 0 ? '+' : ''}${overrunPct.toFixed(1)}%`, accent: overrunPct > 10 ? 'text-rose-400' : 'text-emerald-400' },
      { label: 'DSCR simulé', value: `${dscr.toFixed(2)}x`, accent: dscr < 1.2 ? 'text-amber-400' : 'text-indigo-400' },
    ];
    takeaway = lang === 'fr'
      ? 'Illustre l’impact combiné d’un dérapage CAPEX et d’une hausse du coût de la dette sur le ratio de couverture du service de la dette (DSCR).'
      : 'Illustrates how CAPEX overrun and funding-rate stress jointly impact Debt Service Coverage Ratio (DSCR).';
  } else if (project.id === 'ipo-cash-plus') {
    const beta = 0.6 + (p1 / 100) * 1.1; // 0.6 .. 1.7
    const mktRet = (p2 - 50) * 0.12; // -6% .. +6%
    const obsRet = (p3 - 40) * 0.18; // -7.2% .. +10.8%
    const expRet = 0.05 + beta * mktRet;
    const ar = obsRet - expRet;
    const car = ar * 3.2; // pedagogical 5-day cumulation
    title = lang === 'fr' ? 'Sandbox : Fenêtre d’événement IPO (CAPM, AR & CAR)' : 'Sandbox: IPO Event Window Explorer (CAPM, AR & CAR)';
    controls = [
      { label: lang === 'fr' ? 'Bêta estimé (β)' : 'Estimated Beta (β)', value: p1, min: 0, max: 100, unit: '', onChange: (v) => handle(setP1, v) },
      { label: lang === 'fr' ? 'Rendement indice marché (Rm)' : 'Market Index Return (Rm)', value: p2, min: 0, max: 100, unit: '', onChange: (v) => handle(setP2, v) },
      { label: lang === 'fr' ? 'Rendement observé titre (Ri)' : 'Observed Stock Return (Ri)', value: p3, min: 0, max: 100, unit: '', onChange: (v) => handle(setP3, v) },
    ];
    metrics = [
      { label: 'β (CAPM)', value: beta.toFixed(2), accent: 'text-indigo-400' },
      { label: 'AR (t₀)', value: `${ar >= 0 ? '+' : ''}${ar.toFixed(2)}%`, accent: ar >= 0 ? 'text-emerald-400' : 'text-rose-400' },
      { label: 'CAR [-2,+2]', value: `${car >= 0 ? '+' : ''}${car.toFixed(2)}%`, accent: 'text-cyan-400' },
    ];
    takeaway = lang === 'fr'
      ? 'Formule AR = Ri − E[Ri | CAPM]. Permet d’observer la sensibilité du rendement anormal cumulé (CAR) au bêta et au contexte de marché.'
      : 'Formula AR = Ri − E[Ri | CAPM]. Demonstrates sensitivity of Cumulative Abnormal Return (CAR) to beta and market regime.';
  } else if (project.id === 'montage-financier') {
    const equityPct = Math.max(15, Math.min(85, p1));
    const debtPct = Math.max(5, Math.min(85 - equityPct, p2));
    const leasePct = Math.max(0, 100 - equityPct - debtPct);
    const wacc = (equityPct * 0.11 + debtPct * 0.058 * 0.8 + leasePct * 0.072 * 0.8) / 100;
    const cf = 36 + p3 * 0.4; // annual cash flow kMAD
    const capex = 150;
    let npv = -capex;
    for (let t = 1; t <= 5; t++) npv += cf / Math.pow(1 + wacc, t);
    title = lang === 'fr' ? 'Sandbox : Arbitrage Fonds Propres / Dette / Crédit-Bail & VAN' : 'Sandbox: Equity / Debt / Leasing Mix & NPV Tester';
    controls = [
      { label: lang === 'fr' ? 'Part Fonds Propres (%)' : 'Equity Share (%)', value: p1, min: 15, max: 85, unit: '%', onChange: (v) => handle(setP1, v) },
      { label: lang === 'fr' ? 'Part Dette Bancaire (%)' : 'Bank Debt Share (%)', value: p2, min: 5, max: 70, unit: '%', onChange: (v) => handle(setP2, v) },
      { label: lang === 'fr' ? 'Flux annuel net simulé' : 'Simulated Annual Cash Flow', value: p3, min: 0, max: 100, unit: '', onChange: (v) => handle(setP3, v) },
    ];
    metrics = [
      { label: lang === 'fr' ? 'Crédit-bail résiduel' : 'Residual Leasing', value: `${leasePct.toFixed(0)}%`, accent: 'text-amber-400' },
      { label: 'WACC simulé', value: `${(wacc * 100).toFixed(2)}%`, accent: 'text-indigo-400' },
      { label: 'VAN (5 ans)', value: `${npv >= 0 ? '+' : ''}${npv.toFixed(1)} kMAD`, accent: npv >= 0 ? 'text-emerald-400' : 'text-rose-400' },
    ];
    takeaway = lang === 'fr'
      ? 'Teste l’effet du bouclier fiscal de la dette sur le WACC et la création de valeur (VAN) d’un investissement.'
      : 'Tests the debt tax-shield impact on WACC and project value creation (NPV).';
  } else {
    // Corporate diagnostic / BFR / ratios / audit sandbox
    const dso = 30 + Math.round(p1 * 0.9); // days sales outstanding
    const dpo = 25 + Math.round(p2 * 0.7); // days payable outstanding
    const margin = 6 + p3 * 0.22; // EBITDA margin %
    const bfrDays = dso + 28 - dpo;
    const cashImpact = (45 - bfrDays) * 1.4;
    title = lang === 'fr' ? 'Sandbox : Sensibilité BFR, Délais & Trésorerie Nette' : 'Sandbox: Working Capital (BFR), Terms & Net Cash Sensitivity';
    controls = [
      { label: lang === 'fr' ? 'Délai clients (DSO jours)' : 'Receivables Days (DSO)', value: p1, min: 0, max: 100, unit: '', onChange: (v) => handle(setP1, v) },
      { label: lang === 'fr' ? 'Délai fournisseurs (DPO jours)' : 'Payables Days (DPO)', value: p2, min: 0, max: 100, unit: '', onChange: (v) => handle(setP2, v) },
      { label: lang === 'fr' ? 'Marge opérationnelle (%)' : 'Operating Margin (%)', value: p3, min: 0, max: 100, unit: '', onChange: (v) => handle(setP3, v) },
    ];
    metrics = [
      { label: lang === 'fr' ? 'BFR en jours de CA' : 'Working Capital (days)', value: `${bfrDays} j`, accent: bfrDays > 55 ? 'text-rose-400' : 'text-cyan-400' },
      { label: lang === 'fr' ? 'Marge EBE simulée' : 'Simulated EBITDA Margin', value: `${margin.toFixed(1)}%`, accent: 'text-indigo-400' },
      { label: lang === 'fr' ? 'Impact trésorerie' : 'Cash Impact', value: `${cashImpact >= 0 ? '+' : ''}${cashImpact.toFixed(1)} M`, accent: cashImpact >= 0 ? 'text-emerald-400' : 'text-rose-400' },
    ];
    takeaway = lang === 'fr'
      ? 'Illustre la sensibilité de la trésorerie nette (TN = FR − BFR) à la gestion des délais clients/fournisseurs et à la rentabilité.'
      : 'Illustrates Net Cash sensitivity (TN = FR − BFR) to receivables/payables management and operating margin.';
  }

  return (
    <div className="space-y-5">
      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
        <FlaskConical className="w-4 h-4 shrink-0" />
        <span>
          {lang === 'fr'
            ? 'Simulation pédagogique — paramètres synthétiques permettant d’expérimenter les concepts du projet (non issu de données confidentielles).'
            : 'Pedagogical simulation — synthetic parameters to explore the project concepts (not confidential company data).'}
        </span>
      </div>

      <h4 className="text-base font-bold text-slate-900 dark:text-white">{title}</h4>

      <div className="grid sm:grid-cols-3 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</div>
            <div className={`text-lg font-bold font-mono mt-0.5 ${m.accent}`}>{m.value}</div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {controls.map((c) => (
          <div key={c.label} className="space-y-1">
            <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300">
              <span>{c.label}</span>
              <span className="font-mono">{c.value}{c.unit}</span>
            </div>
            <input
              type="range"
              min={c.min}
              max={c.max}
              value={c.value}
              onChange={(e) => c.onChange(Number(e.target.value))}
              className="fin-slider w-full"
              aria-label={c.label}
            />
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{takeaway}</p>
    </div>
  );
};

export const ProjectIntelligenceCenter: React.FC<ProjectIntelligenceCenterProps> = ({
  lang,
  selectedProjectId,
  onSelectProject,
  recommendedProjectIds = [],
  favoriteIds,
  onToggleFavorite,
  onSandboxInteract,
  collectedFragments = [],
  onCollectFragment,
}) => {
  const { data, publishedProjects: CASE_STUDIES } = usePortfolioStore();
  const SKILL_DOMAINS = data.domains;
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'internship' | 'project' | 'favorites'>('all');
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>('all');
  const [modalTab, setModalTab] = useState<'study' | 'sandbox'>('study');

  const selectedProject = useMemo(
    () => CASE_STUDIES.find((c) => c.id === selectedProjectId) || null,
    [selectedProjectId, CASE_STUDIES]
  );

  useEffect(() => {
    setModalTab('study');
  }, [selectedProjectId]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProject, onSelectProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CASE_STUDIES.filter((c) => {
      if (kindFilter === 'favorites' && !favoriteIds.includes(c.id)) return false;
      if ((kindFilter === 'internship' || kindFilter === 'project') && c.kind !== kindFilter) return false;
      if (domainFilter !== 'all' && !c.domains.includes(domainFilter)) return false;
      if (!q) return true;
      const hay = [
        c.title.fr,
        c.title.en,
        c.organization.fr,
        c.organization.en,
        c.tagline.fr,
        c.tagline.en,
        ...c.tools,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    }).sort((a, b) => {
      const aRec = recommendedProjectIds.includes(a.id) ? 1 : 0;
      const bRec = recommendedProjectIds.includes(b.id) ? 1 : 0;
      if (aRec !== bRec) return bRec - aRec;
      return b.year - a.year;
    });
  }, [query, kindFilter, domainFilter, favoriteIds, recommendedProjectIds]);

  const handleSpot = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <section id="projects" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-300 text-xs font-semibold mb-3">
              <FolderKanban className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Interactive Project Explorer' : 'Interactive Project Explorer'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              {lang === 'fr' ? 'Stages & Projets — Études de cas & Sandboxes' : 'Internships & Projects — Case Studies & Sandboxes'}
            </h2>
            {onCollectFragment && <div className="mt-2"><VaultFragmentTrigger fragmentId="CAPM-02" code="β-02" collected={collectedFragments.includes('CAPM-02')} lang={lang} onCollect={onCollectFragment} /></div>}
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              {lang === 'fr'
                ? 'Chaque réalisation inclut une étude de cas structurée en 10 sections et un mode « Explore the Project Yourself » pour manipuler les concepts.'
                : 'Each project includes a 10-section structured case study and an "Explore the Project Yourself" interactive sandbox.'}
            </p>
          </div>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {filtered.length} / {CASE_STUDIES.length} {lang === 'fr' ? 'réalisations' : 'items'}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bento-card p-4 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'fr'
                    ? 'Rechercher un projet, outil (Python, R, CAPM, Cash Plus, TMSA, OCP)...'
                    : 'Search a project, tool (Python, R, CAPM, Cash Plus, TMSA, OCP)...'
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', fr: 'Tout', en: 'All' },
                  { id: 'internship', fr: 'Stages (3)', en: 'Internships (3)' },
                  { id: 'project', fr: 'Projets (5)', en: 'Projects (5)' },
                  { id: 'favorites', fr: `Favoris (${favoriteIds.length})`, en: `Favorites (${favoriteIds.length})` },
                ] as const
              ).map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setKindFilter(k.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                    kindFilter === k.id
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-cyan-400/40'
                  }`}
                >
                  {k[lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <button
              type="button"
              onClick={() => setDomainFilter('all')}
              className={`px-2.5 py-1 rounded-full text-xs whitespace-nowrap border transition ${
                domainFilter === 'all'
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {lang === 'fr' ? 'Tous domaines' : 'All domains'}
            </button>
            {SKILL_DOMAINS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDomainFilter(d.id)}
                className={`px-2.5 py-1 rounded-full text-xs whitespace-nowrap border transition ${
                  domainFilter === d.id
                    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {d.shortLabel[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const isRec = recommendedProjectIds.includes(item.id);
            const isFav = favoriteIds.includes(item.id);
            return (
              <div
                key={item.id}
                onMouseMove={handleSpot}
                className="bento-card spotlight-card p-6 flex flex-col justify-between group hover:-translate-y-1"
              >
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.kind === 'internship'
                            ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                            : 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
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
                          ? 'Projet'
                          : 'Project'}
                      </span>
                      {isRec && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300">
                          <Sparkles className="w-2.5 h-2.5" />
                          {lang === 'fr' ? 'Recommandé' : 'Recommended'}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(item.id)}
                      className={`p-1.5 rounded-lg border transition ${
                        isFav
                          ? 'border-amber-400/50 bg-amber-500/15 text-amber-400'
                          : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-amber-400'
                      }`}
                      aria-label={lang === 'fr' ? 'Ajouter aux favoris' : 'Bookmark project'}
                      title={lang === 'fr' ? 'Favori' : 'Bookmark'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 dark:group-hover:text-cyan-300 transition">
                    {item.title[lang]}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {item.organization[lang]} · {item.period[lang]}
                  </div>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.tagline[lang]}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.tools.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative z-10 mt-6 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setModalTab('study');
                      onSelectProject(item.id);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-300 hover:underline"
                  >
                    {lang === 'fr' ? 'Étude de cas (10 sections)' : '10-Section Case Study'}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(item.id);
                      setTimeout(() => setModalTab('sandbox'), 0);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition"
                  >
                    <FlaskConical className="w-3 h-3" />
                    {lang === 'fr' ? 'Tester' : 'Explore'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Case Study + Sandbox Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => onSelectProject(null)}
        >
          <div
            className="bento-card w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onSelectProject(null)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-10">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                {selectedProject.organization[lang]} · {selectedProject.period[lang]}
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {selectedProject.title[lang]}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                {selectedProject.tagline[lang]}
              </p>
            </div>

            {/* Modal Tabs */}
            <div className="mt-5 flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <button
                type="button"
                onClick={() => setModalTab('study')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                  modalTab === 'study'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'fr' ? 'Étude de cas (10 sections)' : 'Case Study (10 Sections)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalTab('sandbox');
                  onSandboxInteract?.();
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                  modalTab === 'sandbox'
                    ? 'bg-indigo-500 text-white'
                    : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Explore the Project Yourself
              </button>
            </div>

            <div className="mt-6">
              {modalTab === 'sandbox' ? (
                <ProjectSandbox
                  project={selectedProject}
                  lang={lang}
                  onInteract={() => onSandboxInteract?.()}
                />
              ) : (
                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 sm:col-span-2">
                    <div className="text-xs font-bold uppercase text-cyan-500 mb-1">
                      1. {lang === 'fr' ? 'Contexte' : 'Context'}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{selectedProject.context[lang]}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase text-cyan-500 mb-1">
                      2. {lang === 'fr' ? 'Objectifs' : 'Objectives'}
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {selectedProject.objectives[lang].map((o, i) => <li key={i}>{o}</li>)}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase text-cyan-500 mb-1">
                      3. {lang === 'fr' ? 'Méthodologie' : 'Methodology'}
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {selectedProject.methodology[lang].map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase text-cyan-500 mb-1">
                      4. {lang === 'fr' ? 'Données utilisées' : 'Data Used'}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{selectedProject.dataUsed[lang]}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase text-cyan-500 mb-1">
                      5. {lang === 'fr' ? 'Outils & Technologies' : 'Tools & Stack'}
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {selectedProject.tools.map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 text-xs font-mono">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase text-cyan-500 mb-1">
                      6. {lang === 'fr' ? 'Modèles & Analyses' : 'Models & Analyses'}
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {selectedProject.modelsAndAnalyses[lang].map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase text-cyan-500 mb-1">
                      7. {lang === 'fr' ? 'Résultats factuels' : 'Factual Outcomes'}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{selectedProject.results[lang]}</p>
                    <p className="text-[11px] text-slate-500 mt-1.5 italic">{selectedProject.resultsNote[lang]}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase text-cyan-500 mb-1">
                      8. {lang === 'fr' ? 'Compétences démontrées' : 'Skills Demonstrated'}
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                      {selectedProject.skillsDemonstrated[lang].map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold uppercase text-cyan-500 mb-1">
                      9–10. {lang === 'fr' ? 'Limites & Perspectives' : 'Limits & Perspectives'}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{selectedProject.limitsAndPerspectives[lang]}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
