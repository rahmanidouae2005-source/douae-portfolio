import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Search, SlidersHorizontal, X } from 'lucide-react';
import { CaseStudy, Lang } from '../../data/types';
import { usePortfolioStore } from '../../store/PortfolioStore';
import { SpotlightCard } from './CreativeMotionV22';
import { buildTwelvePartCaseStudy } from '../../engines/v22Engines';

interface SelectedWorkV22Props {
  lang: Lang;
  externalProjectId: string | null;
  onClearExternalProject: () => void;
}

const FLAGSHIP_IDS = ['ipo-cash-plus', 'montage-financier', 'diagnostic-ocp'];

const VisualChartComparator: React.FC<{ projectId: string; split: number; onChange: (v: number) => void; fr: boolean }> = ({
  projectId,
  split,
  onChange,
  fr,
}) => {
  const isIpo = projectId.includes('ipo') || projectId.includes('cash-plus');
  const isMontage = projectId.includes('montage');

  const meta = isIpo
    ? {
        before: fr ? 'AVANT : Cours bruts non ajustés' : 'BEFORE: Raw Unadjusted Prices',
        after: fr ? 'APRÈS : CAPM CAR[-2,+2] (Illustratif)' : 'AFTER: CAPM CAR[-2,+2] (Illustrative)',
        bPts: '20,86 70,54 120,96 170,40 220,90 270,50 320,82 370,48 420,88 460,62',
        aPts: '20,76 70,74 120,71 170,69 220,58 270,63 320,68 370,71 420,72 460,73',
        cap: fr ? 'Visualisation illustrative : bruit brut vs rendement anormal cumulé (12 institutions financières).' : 'Illustrative visualization: raw noise vs. cumulative abnormal return (12 financial institutions).',
      }
    : isMontage
      ? {
          before: fr ? 'AVANT : Besoin CAPEX non structuré' : 'BEFORE: Unstructured CAPEX',
          after: fr ? 'APRÈS : Trajectoire VAN / WACC / TRI' : 'AFTER: NPV / WACC / IRR Trajectory',
          bPts: '20,104 70,100 120,95 170,92 220,88 270,84 320,82 370,80 420,78 460,76',
          aPts: '20,96 70,88 120,74 170,62 220,50 270,42 320,34 370,28 420,22 460,18',
          cap: fr ? 'Visualisation illustrative : structuration optimale fonds propres / dette / crédit-bail.' : 'Illustrative visualization: optimal equity / debt / leasing structure.',
        }
      : {
          before: fr ? 'AVANT : États comptables bruts' : 'BEFORE: Raw Accounting Statements',
          after: fr ? 'APRÈS : Équilibre FRNG · BFR · TN' : 'AFTER: FRNG · BFR · Net Cash',
          bPts: '20,84 70,66 120,92 170,64 220,88 270,60 320,86 370,68 420,82 460,70',
          aPts: '20,78 70,70 120,62 170,56 220,52 270,46 320,42 370,38 420,34 460,30',
          cap: fr ? 'Visualisation illustrative : passage des comptes bruts à la lecture fonctionnelle retraitée.' : 'Illustrative visualization: from raw accounts to restated functional balance diagnostics.',
        };

  const clipX = Math.round((split / 100) * 480);

  return (
    <div className="mt-5 rounded-2xl border border-white/15 bg-[#1A101D] p-4">
      <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[10px]">
        <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.15em] text-[#F5DCE7]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#C9A87C]" aria-hidden="true" />
          {fr ? 'COMPARATEUR VISUEL AVANT / APRÈS' : 'VISUAL BEFORE / AFTER COMPARATOR'}
        </span>
        <span className="text-[#DCA5B5]">{split}%</span>
      </div>
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#130B16]">
        <svg viewBox="0 0 480 120" className="h-28 w-full" role="img" aria-label={meta.cap}>
          <defs>
            <clipPath id={`v22-clip-${projectId}`}><rect x="0" y="0" width={clipX} height="120" /></clipPath>
          </defs>
          <polyline fill="none" stroke="#9B7A8B" strokeWidth="2" strokeDasharray="5 4" points={meta.bPts} />
          <text x="466" y="18" textAnchor="end" fill="#D5B8C8" fontSize="9.5" fontFamily="monospace">{meta.before}</text>
          <g clipPath={`url(#v22-clip-${projectId})`}>
            <rect x="0" y="0" width="480" height="120" fill="#2A1629" fillOpacity="0.55" />
            <polyline fill="none" stroke="#C9A87C" strokeWidth="3" points={meta.aPts} />
            <text x="14" y="18" fill="#FCF7FA" fontSize="9.5" fontFamily="monospace" fontWeight="600">{meta.after}</text>
          </g>
          <line x1={clipX} x2={clipX} y1="0" y2="120" stroke="#DCA5B5" strokeWidth="2" />
          <circle cx={clipX} cy="60" r="5.5" fill="#C9A87C" stroke="#241A25" strokeWidth="2" />
        </svg>
      </div>
      <div className="mt-2 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="range"
          min={12}
          max={88}
          value={split}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={fr ? 'Curseur de comparaison visuelle' : 'Visual comparison slider'}
          className="h-1.5 w-full accent-[#C9A87C] sm:max-w-xs"
        />
        <p className="text-[11px] text-[#E8D4DF]">{meta.cap}</p>
      </div>
    </div>
  );
};

export const SelectedWorkV22: React.FC<SelectedWorkV22Props> = ({
  lang,
  externalProjectId,
  onClearExternalProject,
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
        return p.title[lang].toLowerCase().includes(q) || p.tools.some((t) => t.toLowerCase().includes(q));
      });
  }, [published, flagship, query, lang]);

  useEffect(() => {
    if (!externalProjectId) return;
    const found = published.find((p) => p.id === externalProjectId);
    if (found) setActiveProject(found);
  }, [externalProjectId, published]);

  const activeCaseStudy = useMemo(
    () => (activeProject ? buildTwelvePartCaseStudy(activeProject, lang) : null),
    [activeProject, lang]
  );

  return (
    <section id="chapter-03" aria-label="03 — SELECTED WORK" data-reveal className="dr-sheet-section mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="mb-12 max-w-3xl">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#702D4B] dark:text-[#C9A87C]">
          03 · SELECTED WORK · 12-PART TECHNICAL CASE STUDIES
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#241A25] sm:text-5xl dark:text-[#FCF7FA]">
          {fr ? 'Des études de cas ' : 'Flagship case studies, '}
          <span className="italic text-[#702D4B] dark:text-[#DCA5B5]">
            {fr ? 'de la donnée brute à la décision.' : 'from raw data to decision.'}
          </span>
        </h2>
      </div>

      <div className="space-y-8">
        {flagship.map((p, idx) => {
          const cs = buildTwelvePartCaseStudy(p, lang);
          return (
            <SpotlightCard
              key={p.id}
              className="rounded-[30px] border border-[#DCA5B5]/50 bg-gradient-to-br from-[#241A25] via-[#311B2D] to-[#201322] p-6 text-[#FCF7FA] shadow-xl sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A87C]">
                    0{idx + 1} · {p.period[lang]} · {p.tools.join(' · ')}
                  </span>
                  <h3 className="mt-1.5 font-serif text-2xl font-medium sm:text-3xl">{p.title[lang]}</h3>
                  <p className="mt-1 max-w-2xl text-xs text-[#E8D4DF]">{p.tagline[lang]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(p)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FCF7FA] px-5 py-2.5 text-xs font-semibold text-[#241A25] transition hover:bg-[#F5DCE7]"
                >
                  <span>View Case Study (12 parts)</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Project-Specific 6-Stage Interactive Pipeline */}
              <div className="mt-5 flex flex-wrap items-center gap-1.5">
                {cs.pipeline.map((node, nIdx) => (
                  <React.Fragment key={node}>
                    <span className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#F5DCE7]">
                      {node}
                    </span>
                    {nIdx < cs.pipeline.length - 1 && <span className="font-mono text-[10px] text-[#C9A87C]" aria-hidden="true">→</span>}
                  </React.Fragment>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#DCA5B5]">BUSINESS PROBLEM</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F5E9F0]">{p.context[lang]}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#DCA5B5]">MODELS & METHODOLOGY</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F5E9F0]">{p.modelsAndAnalyses[lang].join(' · ')}</p>
                </div>
                <div className="rounded-2xl border border-[#C9A87C]/40 bg-[#702D4B]/40 p-4">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#C9A87C]">VERIFIABLE RESULTS</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#FCF7FA]">{p.results[lang]}</p>
                </div>
              </div>

              <VisualChartComparator
                projectId={p.id}
                split={splits[p.id] ?? 66}
                onChange={(v) => setSplits((s) => ({ ...s, [p.id]: v }))}
                fr={fr}
              />
            </SpotlightCard>
          );
        })}
      </div>

      {/* Collapsible Secondary Gallery */}
      <div className="mt-8 rounded-3xl border border-[#DCA5B5]/65 bg-white p-5 dark:border-white/15 dark:bg-white/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#241A25] dark:text-[#FCF7FA]">
              {fr ? `Galerie secondaire — Autres réalisations & stages (${published.length - flagship.length})` : `Secondary Gallery — Other Projects & Internships (${published.length - flagship.length})`}
            </p>
            <p className="text-xs text-[#5C243E] dark:text-[#DCA5B5]">TMSA (Tanger Med), DRI Tanger, STM, Akdital, Entrepreneuriat</p>
          </div>
          <button
            type="button"
            onClick={() => setShowGallery((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B76E91]/60 bg-[#FCF7FA] px-4 py-2 text-xs font-semibold text-[#5C243E] hover:bg-[#F5DCE7] dark:border-white/15 dark:bg-white/10 dark:text-[#FCF7FA]"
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
                placeholder={fr ? 'Filtrer par outil ou titre...' : 'Filter by tool or title...'}
                className="w-full rounded-full border border-[#DCA5B5]/70 bg-[#FCF7FA] py-2 pl-9 pr-4 text-xs text-[#241A25] focus:border-[#702D4B] focus:outline-none dark:border-white/15 dark:bg-[#241A25] dark:text-[#FCF7FA]"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {secondary.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveProject(p)}
                  className="rounded-2xl border border-[#DCA5B5]/60 bg-[#FCF7FA] p-4 text-left transition hover:border-[#702D4B] dark:border-white/10 dark:bg-[#241A25]/80"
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

      {/* 12-Part Technical Case Study Modal */}
      {activeProject && activeCaseStudy && (
        <div
          role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#241A25]/75 p-4 backdrop-blur-sm"
          onClick={() => { setActiveProject(null); onClearExternalProject(); }}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#DCA5B5]/60 bg-[#FCF7FA] p-6 shadow-2xl dark:border-white/15 dark:bg-[#241A25]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#DCA5B5]/45 pb-4 dark:border-white/10">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#702D4B] dark:text-[#C9A87C]">
                  12-PART TECHNICAL CASE STUDY · {activeProject.period[lang]}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium text-[#241A25] dark:text-[#FCF7FA]">
                  {activeProject.title[lang]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => { setActiveProject(null); onClearExternalProject(); }}
                aria-label="Close 12-part case study"
                className="rounded-full p-1.5 text-[#5C243E] hover:bg-[#F5DCE7] dark:text-[#F5DCE7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {activeCaseStudy.pipeline.map((step, i) => (
                <React.Fragment key={step}>
                  <span className="rounded-lg border border-[#B76E91]/50 bg-[#F5DCE7]/60 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#5C243E] dark:bg-white/10 dark:text-[#F5DCE7]">
                    {step}
                  </span>
                  {i < activeCaseStudy.pipeline.length - 1 && <span className="font-mono text-[10px] text-[#702D4B] dark:text-[#C9A87C]">→</span>}
                </React.Fragment>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activeCaseStudy.sections.map((sec) => (
                <div key={sec.num} className="rounded-2xl border border-[#DCA5B5]/55 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#702D4B] dark:text-[#C9A87C]">
                    {sec.num} · {sec.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#241A25] dark:text-[#F0E3EA]">{sec.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
