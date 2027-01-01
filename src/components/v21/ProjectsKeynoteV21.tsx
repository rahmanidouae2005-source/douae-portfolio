import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Search, SlidersHorizontal, X } from 'lucide-react';
import { CaseStudy, Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';

interface ProjectsKeynoteV21Props {
  lang: Lang;
  externalProjectId: string | null;
  onClearExternalProject: () => void;
  onProjectViewed?: (id: string) => void;
}

const FLAGSHIP_IDS = ['ipo-cash-plus', 'montage-financier', 'diagnostic-ocp'];

interface VisualComparatorProps {
  projectId: string;
  split: number;
  onChange: (v: number) => void;
  fr: boolean;
}

// Truly VISUAL Before (raw/unmodeled) vs After (structured quantitative model) SVG chart comparator
const VisualBeforeAfterChart: React.FC<VisualComparatorProps> = ({ projectId, split, onChange, fr }) => {
  const meta =
    projectId.includes('ipo') || projectId.includes('cash-plus')
      ? {
          beforeTitle: fr ? 'AVANT : Cours bruts non ajustés' : 'BEFORE: Raw Unadjusted Prices',
          afterTitle: fr ? 'APRÈS : Étude CAPM CAR[-2,+2] (Illustratif)' : 'AFTER: CAPM Event Study CAR[-2,+2] (Illustrative)',
          beforePts: '20,86 70,54 120,96 170,40 220,90 270,50 320,82 370,48 420,88 460,62',
          afterPts: '20,76 70,74 120,71 170,69 220,58 270,63 320,68 370,71 420,72 460,73',
          captionFr: 'Comparaison visuelle : bruit brut des 12 titres financiers vs rendement anormal cumulé (CAR[-2,+2], valeurs illustratives du modèle).',
          captionEn: 'Visual comparison: raw price noise across 12 financial institutions vs. cumulative abnormal return (CAR[-2,+2], illustrative model view).',
        }
      : projectId.includes('montage')
        ? {
            beforeTitle: fr ? 'AVANT : Besoin CAPEX non structuré' : 'BEFORE: Unstructured CAPEX Outflow',
            afterTitle: fr ? 'APRÈS : Cash-Flows actualisés (WACC / VAN / TRI)' : 'AFTER: Discounted Cash Flows (WACC / NPV / IRR)',
            beforePts: '20,104 70,100 120,95 170,92 220,88 270,84 320,82 370,80 420,78 460,76',
            afterPts: '20,96 70,88 120,74 170,62 220,50 270,42 320,34 370,28 420,22 460,18',
            captionFr: 'Visualisation du levier optimal (fonds propres, dette bancaire, crédit-bail) : amélioration de la trajectoire de VAN et capacité de remboursement.',
            captionEn: 'Optimal leverage structure (equity, bank debt, leasing): improved NPV trajectory and debt-service capacity.',
          }
        : {
            beforeTitle: fr ? 'AVANT : États comptables bruts' : 'BEFORE: Raw Accounting Statements',
            afterTitle: fr ? 'APRÈS : Équilibre Fonctionnel (FRNG · BFR · TN)' : 'AFTER: Functional Balance (FRNG · BFR · Net Cash)',
            beforePts: '20,84 70,66 120,92 170,64 220,88 270,60 320,86 370,68 420,82 460,70',
            afterPts: '20,78 70,70 120,62 170,56 220,52 270,46 320,42 370,38 420,34 460,30',
            captionFr: 'Passage d’états financiers bruts à une lecture fonctionnelle retraitée (FRNG, BFR, Trésorerie Nette & ratios de rentabilité).',
            captionEn: 'From raw financial statements to restated functional balance-sheet diagnostics (FRNG, Working Capital, Net Cash & profitability ratios).',
          };

  const clipX = Math.round((split / 100) * 480);

  return (
    <div className="mt-5 rounded-2xl border border-white/15 bg-[#1A101D] p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F5DCE7]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#C9A87C]" aria-hidden="true" />
          {fr ? 'COMPARATEUR VISUEL AVANT / APRÈS' : 'VISUAL BEFORE / AFTER COMPARATOR'}
        </span>
        <span className="font-mono text-[10px] text-[#E9B5CF]">{split}% {fr ? 'Modèle structuré' : 'Structured model'}</span>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#130B16]">
        <svg viewBox="0 0 480 124" className="h-32 w-full" role="img" aria-label={fr ? meta.captionFr : meta.captionEn}>
          <defs>
            <clipPath id={`clip-${projectId}`}>
              <rect x="0" y="0" width={clipX} height="124" />
            </clipPath>
          </defs>

          {/* Grid */}
          {[30, 62, 94].map((y) => (
            <line key={y} x1="12" x2="468" y1={y} y2={y} stroke="#E9B5CF" strokeOpacity="0.12" strokeDasharray="3 4" />
          ))}

          {/* BEFORE layer (full background, muted) */}
          <polyline fill="none" stroke="#9B7A8B" strokeWidth="2" strokeDasharray="5 4" points={meta.beforePts} />
          <text x="466" y="18" textAnchor="end" fill="#D5B8C8" fontSize="9.5" fontFamily="monospace">
            {meta.beforeTitle}
          </text>

          {/* AFTER layer (clipped dynamically by split slider) */}
          <g clipPath={`url(#clip-${projectId})`}>
            <rect x="0" y="0" width="480" height="124" fill="#2A1629" fillOpacity="0.55" />
            <polyline fill="none" stroke="#C9A87C" strokeWidth="3" points={meta.afterPts} />
            <text x="14" y="18" fill="#FCF7FA" fontSize="9.5" fontFamily="monospace" fontWeight="600">
              {meta.afterTitle}
            </text>
          </g>

          {/* Draggable vertical curtain line */}
          <line x1={clipX} x2={clipX} y1="0" y2="124" stroke="#E9B5CF" strokeWidth="2" />
          <circle cx={clipX} cy="62" r="6" fill="#C9A87C" stroke="#241A25" strokeWidth="2" />
        </svg>
      </div>

      <div className="mt-2.5 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="range"
          min={10}
          max={90}
          value={split}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={fr ? 'Curseur de comparaison visuelle avant / après' : 'Visual before and after comparison slider'}
          className="h-1.5 w-full accent-[#C9A87C] sm:max-w-xs"
        />
        <p className="text-[11px] text-[#E8D4DF]">{fr ? meta.captionFr : meta.captionEn}</p>
      </div>
    </div>
  );
};

export const ProjectsKeynoteV21: React.FC<ProjectsKeynoteV21Props> = ({
  lang,
  externalProjectId,
  onClearExternalProject,
  onProjectViewed,
}) => {
  const fr = lang === 'fr';
  const { data } = usePortfolioStore();
  const [activeProject, setActiveProject] = useState<CaseStudy | null>(null);
  const [showGallery, setShowGallery] = useState(false);
  const [query, setQuery] = useState('');
  const [splits, setSplits] = useState<Record<string, number>>({
    'ipo-cash-plus': 66,
    'montage-financier': 70,
    'diagnostic-ocp': 68,
  });

  const published = useMemo(() => data.projects.filter((p) => p.status === 'published'), [data.projects]);

  const flagship = useMemo(() => {
    const picked = FLAGSHIP_IDS.map((id) => published.find((p) => p.id === id)).filter(Boolean) as CaseStudy[];
    return picked.length >= 3 ? picked : published.slice(0, 3);
  }, [published]);

  const secondary = useMemo(() => {
    const ids = new Set(flagship.map((p) => p.id));
    return published
      .filter((p) => !ids.has(p.id))
      .filter((p) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          p.title[lang].toLowerCase().includes(q) ||
          p.tools.some((t) => t.toLowerCase().includes(q)) ||
          p.domains.some((d) => d.toLowerCase().includes(q))
        );
      });
  }, [published, flagship, query, lang]);

  useEffect(() => {
    if (!externalProjectId) return;
    const found = published.find((p) => p.id === externalProjectId);
    if (found) setActiveProject(found);
  }, [externalProjectId, published]);

  const openStudy = (p: CaseStudy) => {
    setActiveProject(p);
    onProjectViewed?.(p.id);
  };

  return (
    <section
      id="chapter-03"
      aria-label="03 — WHAT I CREATE"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
    >
      <div className="mb-12 max-w-3xl">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
          03 · WHAT I CREATE · APPLE KEYNOTE SHOWCASE
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF7FA]">
          {fr ? 'Trois réalisations majeures, ' : 'Three flagship studies, '}
          <span className="italic text-[#702D4B] dark:text-[#E9B5CF]">
            {fr ? 'de l’hypothèse au modèle.' : 'from hypothesis to model.'}
          </span>
        </h2>
      </div>

      <div className="space-y-8">
        {flagship.map((p, idx) => {
          const split = splits[p.id] ?? 65;
          const learned =
            p.id.includes('ipo') || p.id.includes('cash-plus')
              ? fr
                ? 'La rigueur des tests non paramétriques (Patell, Kolari-Pynnönen) évite les faux signaux sur échantillons étroits.'
                : 'Combining parametric and non-parametric tests (Patell, Kolari-Pynnönen) prevents false positives on thin samples.'
              : p.id.includes('montage')
                ? fr
                  ? 'La création de valeur dépend autant du profil de service de la dette que du TRI intrinsèque du projet.'
                  : 'Value creation depends as much on debt-service resilience as on headline project IRR.'
                : fr
                  ? 'Un diagnostic solide articule toujours l’équilibre bilanciel (FRNG/BFR) avec la dynamique de trésorerie.'
                  : 'A rigorous diagnostic always bridges balance-sheet structure (FRNG/BFR) with net cash dynamics.';

          return (
            <article
              key={p.id}
              className="overflow-hidden rounded-[30px] border border-[#E9B5CF]/50 bg-gradient-to-br from-[#241A25] via-[#311B2D] to-[#201322] p-6 text-[#FCF7FA] shadow-[0_24px_65px_rgba(36,26,37,0.22)] sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A87C]">
                    0{idx + 1} · {p.period[lang]} · {p.tools.join(' · ')}
                  </span>
                  <h3 className="mt-1.5 font-serif text-2xl font-medium sm:text-3xl">{p.title[lang]}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => openStudy(p)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF7FA] px-4 py-2 text-xs font-semibold text-[#241A25] transition hover:bg-[#F5DCE7]"
                >
                  <span>{fr ? 'Étude complète' : 'Full Case Study'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Exact 5 Apple Keynote Narrative Sequences */}
              <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-5">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E9B5CF]">01 · THE PROBLEM</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F5E9F0]">{p.context[lang]}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E9B5CF]">02 · MY APPROACH</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F5E9F0]">{p.methodology[lang].slice(0, 2).join(' · ')}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#C9A87C]">03 · THE INNOVATION</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#FCF7FA]">{p.tagline[lang]}</p>
                </div>
                <div className="rounded-2xl border border-[#C9A87C]/40 bg-[#702D4B]/40 p-3.5">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#C9A87C]">04 · THE RESULTS</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#FCF7FA]">{p.results[lang]}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E9B5CF]">05 · WHAT I LEARNED</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F5E9F0]">{learned}</p>
                </div>
              </div>

              {/* Truly VISUAL Before / After Chart Comparator */}
              <VisualBeforeAfterChart
                projectId={p.id}
                split={split}
                onChange={(v) => setSplits((s) => ({ ...s, [p.id]: v }))}
                fr={fr}
              />
            </article>
          );
        })}
      </div>

      {/* Collapsible Secondary Gallery */}
      <div className="mt-8 rounded-3xl border border-[#E9B5CF]/65 bg-[#FAF5EF]/75 p-5 dark:border-white/15 dark:bg-white/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#241A25] dark:text-[#FCF7FA]">
              {fr ? `Galerie secondaire — Autres réalisations & stages (${published.length - flagship.length})` : `Secondary Gallery — Other Projects & Internships (${published.length - flagship.length})`}
            </p>
            <p className="text-xs text-[#5C243E] dark:text-[#E9B5CF]">
              TMSA (Tanger Med), DRI Tanger, STM, Akdital, Entrepreneuriat
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowGallery((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B76E91]/60 bg-white px-4 py-2 text-xs font-semibold text-[#5C243E] hover:bg-[#F5DCE7] dark:border-white/15 dark:bg-white/10 dark:text-[#FCF7FA]"
          >
            <span>{showGallery ? (fr ? 'Masquer' : 'Hide') : (fr ? 'Explorer la galerie' : 'Explore Gallery')}</span>
            {showGallery ? <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
        </div>

        {showGallery && (
          <div className="mt-4 space-y-4">
            <div className="relative max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#702D4B] dark:text-[#C9A87C]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={fr ? 'Filtrer par outil ou domaine...' : 'Filter by tool or domain...'}
                className="w-full rounded-full border border-[#E9B5CF]/70 bg-white py-2 pl-9 pr-4 text-xs text-[#241A25] focus:border-[#702D4B] focus:outline-none dark:border-white/15 dark:bg-[#241A25] dark:text-[#FCF7FA]"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {secondary.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openStudy(p)}
                  className="rounded-2xl border border-[#E9B5CF]/60 bg-white p-4 text-left transition hover:border-[#702D4B] dark:border-white/10 dark:bg-[#241A25]/80"
                >
                  <p className="font-mono text-[10px] font-semibold text-[#702D4B] dark:text-[#C9A87C]">{p.period[lang]}</p>
                  <h4 className="mt-1 font-serif text-base font-medium text-[#241A25] dark:text-[#FCF7FA]">{p.title[lang]}</h4>
                  <p className="mt-1 line-clamp-2 text-xs text-[#3E2736] dark:text-[#E8D4DF]">{p.tagline[lang]}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full Case Study Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/70 p-4 backdrop-blur-sm"
          onClick={() => {
            setActiveProject(null);
            onClearExternalProject();
          }}
        >
          <div
            className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E9B5CF]/60 bg-[#FCF7FA] p-6 shadow-2xl dark:border-white/15 dark:bg-[#241A25]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#702D4B] dark:text-[#C9A87C]">
                  {activeProject.period[lang]} · {activeProject.tools.join(' · ')}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                  {activeProject.title[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveProject(null);
                  onClearExternalProject();
                }}
                aria-label="Close case study"
                className="rounded-full p-1.5 text-[#5C243E] hover:bg-[#F5DCE7] dark:text-[#F5DCE7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#241A25] dark:text-[#F0E3EA]">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#702D4B] dark:text-[#C9A87C]">THE PROBLEM</p>
                <p className="mt-1">{activeProject.context[lang]}</p>
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#702D4B] dark:text-[#C9A87C]">MY APPROACH & METHODOLOGY</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {activeProject.methodology[lang].map((m) => <li key={m}>{m}</li>)}
                </ul>
              </div>
              <div className="rounded-2xl border border-[#E9B5CF]/70 bg-[#F5DCE7]/50 p-4 dark:border-[#C9A87C]/40 dark:bg-[#702D4B]/30">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#702D4B] dark:text-[#C9A87C]">THE RESULTS</p>
                <p className="mt-1 font-medium">{activeProject.results[lang]}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
