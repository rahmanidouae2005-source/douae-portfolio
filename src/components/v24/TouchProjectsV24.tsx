import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Columns,
  Eye,
  FileText,
  Heart,
  Layers,
  Sliders,
  Sparkles,
  ThumbsUp,
  TrendingUp,
} from 'lucide-react';
import { Lang } from '../../data/types';
import { ManagedProject, usePortfolioStore } from '../../store/PortfolioStore';
import { buildProjectXRay, XRayLayerKey } from '../../engines/v23Engines';

interface TouchProjectsV24Props {
  lang: Lang;
}

const FLAGSHIP_IDS = ['ipo-cash-plus', 'cash-plus-ipo', 'montage-financier', 'diagnostic-ocp', 'ocp-diagnostic'];
const FAV_STORAGE_KEY = 'dr-v24-fav-projects';
const REACT_STORAGE_KEY = 'dr-v24-project-reactions';

const REACTION_TAGS: { id: string; fr: string; en: string }[] = [
  { id: 'rigorous', fr: 'Rigoureux', en: 'Rigorous' },
  { id: 'insightful', fr: 'Pertinent', en: 'Insightful' },
  { id: 'innovative', fr: 'Créatif', en: 'Creative' },
];

/** Illustrative Event Study CAR chart + Pre/Post IPO Before/After comparator */
const CashPlusCarDemo: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [windowDays, setWindowDays] = useState<5 | 10 | 15>(10);
  const [phase, setPhase] = useState<'before' | 'after'>('after');

  const points = useMemo(() => {
    const arr: { day: number; car: number }[] = [];
    for (let d = -windowDays; d <= windowDays; d++) {
      const pre = d < 0 ? 0.35 * Math.sin(d * 0.45) + (0.08 * (d + windowDays)) / windowDays : 0;
      const post = d >= 0 ? 3.8 * (1 - Math.exp(-0.32 * (d + 1))) + 0.25 * Math.cos(d * 0.6) : 0;
      arr.push({ day: d, car: Number((d < 0 ? pre : post).toFixed(2)) });
    }
    return arr;
  }, [windowDays]);

  const width = 420;
  const height = 136;
  const minCar = -1.5;
  const maxCar = 5.0;
  const toX = (d: number) => 28 + ((d + windowDays) / (2 * windowDays)) * (width - 48);
  const toY = (v: number) => height - 22 - ((v - minCar) / (maxCar - minCar)) * (height - 38);
  const pathD = points.map((p, i) => (i === 0 ? 'M' : 'L') + toX(p.day).toFixed(1) + ' ' + toY(p.car).toFixed(1)).join(' ');

  return (
    <div className="rounded-2xl border border-champagne/50 bg-ivory/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-burgundy" />
          <span className="text-xs font-semibold text-ink">
            {lang === 'fr' ? 'Démo manipulable · Courbe CAR & Avant/Après IPO' : 'Interactive Demo · CAR Curve & Pre/Post IPO'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {([5, 10, 15] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWindowDays(w)}
              className={
                'px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors ' +
                (windowDays === w ? 'bg-burgundy text-pearl' : 'bg-white border border-line text-muted hover:text-ink')
              }
            >
              [-{w},+{w}]j
            </button>
          ))}
        </div>
      </div>

      <svg viewBox={'0 0 ' + width + ' ' + height} className="w-full h-32" role="img" aria-label="Courbe CAR illustrative">
        <rect
          x={phase === 'before' ? 28 : toX(0)}
          y={12}
          width={phase === 'before' ? toX(0) - 28 : width - 20 - toX(0)}
          height={height - 32}
          fill="#F5DCE7"
          fillOpacity="0.45"
        />
        <line x1={28} y1={toY(0)} x2={width - 20} y2={toY(0)} stroke="#DCA5B5" strokeDasharray="3 3" />
        <line x1={toX(0)} y1={12} x2={toX(0)} y2={height - 20} stroke="#702D4B" strokeDasharray="4 3" />
        <text x={toX(0) + 4} y={23} fontSize="9" fill="#702D4B" fontFamily="monospace">t = 0 (IPO)</text>
        <path d={pathD} fill="none" stroke="#702D4B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        {points.filter((_, i) => i % 2 === 0).map((p) => (
          <circle key={p.day} cx={toX(p.day)} cy={toY(p.car)} r="2.4" fill="#C9A87C" stroke="#702D4B" strokeWidth="1" />
        ))}
      </svg>

      {/* Before / After phase comparator */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-line/60">
        <div className="inline-flex rounded-full bg-white border border-line p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setPhase('before')}
            className={'px-2.5 py-0.5 rounded-full transition-colors ' + (phase === 'before' ? 'bg-burgundy text-pearl' : 'text-muted')}
          >
            {lang === 'fr' ? 'Avant IPO (Estimation CAPM)' : 'Pre-IPO (CAPM Window)'}
          </button>
          <button
            type="button"
            onClick={() => setPhase('after')}
            className={'px-2.5 py-0.5 rounded-full transition-colors ' + (phase === 'after' ? 'bg-burgundy text-pearl' : 'text-muted')}
          >
            {lang === 'fr' ? 'Après IPO (Réaction CAR)' : 'Post-IPO (CAR Reaction)'}
          </button>
        </div>
        <span className="text-[11px] text-muted italic">
          {lang === 'fr' ? 'Visualisation illustrative (chiffres confidentiels non publiés)' : 'Illustrative visualization (confidential figures not published)'}
        </span>
      </div>
    </div>
  );
};

/** Illustrative Financing-Structure Before/After Comparator for Montage Financier */
const FinancingComparatorDemo: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [debtShare, setDebtShare] = useState(45);
  const equityShare = 100 - debtShare;
  const unleveredWacc = 10.5;
  const costEquity = 10.5 + (debtShare / 100) * 3.2;
  const costDebt = 5.2 + Math.max(0, debtShare - 50) * 0.06;
  const taxRate = 0.2;
  const wacc = (equityShare / 100) * costEquity + (debtShare / 100) * costDebt * (1 - taxRate);
  const gainBps = Math.round((unleveredWacc - wacc) * 100);

  return (
    <div className="rounded-2xl border border-champagne/50 bg-ivory/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-burgundy" />
          <span className="text-xs font-semibold text-ink">
            {lang === 'fr' ? 'Comparateur Avant / Après · Structure de financement' : 'Before / After Comparator · Capital Structure'}
          </span>
        </div>
        <span className="font-mono text-xs text-burgundy font-semibold">
          WACC {wacc.toFixed(2)}% ({gainBps >= 0 ? '-' : '+'}{Math.abs(gainBps)} bps)
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] font-mono text-muted">
          <span>{lang === 'fr' ? 'Fonds propres' : 'Equity'} : {equityShare}%</span>
          <span>{lang === 'fr' ? 'Dette' : 'Debt'} : {debtShare}%</span>
        </div>
        <input
          type="range"
          min={10}
          max={80}
          step={5}
          value={debtShare}
          onChange={(e) => setDebtShare(Number(e.target.value))}
          aria-label={lang === 'fr' ? 'Part de dette financière' : 'Debt share'}
          className="w-full accent-burgundy"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-white border border-line p-2.5">
          <div className="text-[10px] font-mono text-muted uppercase">{lang === 'fr' ? 'Avant (100% Fonds propres)' : 'Before (100% Equity)'}</div>
          <div className="font-serif text-lg text-ink">WACC {unleveredWacc.toFixed(2)}%</div>
        </div>
        <div className="rounded-xl bg-pearl border border-burgundy/30 p-2.5">
          <div className="text-[10px] font-mono text-burgundy uppercase">{lang === 'fr' ? 'Après (Structure mixte)' : 'After (Mixed Structure)'}</div>
          <div className="font-serif text-lg text-burgundy">WACC {wacc.toFixed(2)}%</div>
        </div>
      </div>

      <p className="text-[11px] text-muted italic">
        {lang === 'fr'
          ? 'Simulation pédagogique illustrative (IS = 20 %) illustrant l’arbitrage bouclier fiscal / levier.'
          : 'Illustrative pedagogical simulation (20% tax shield) showing tax-shield vs. leverage trade-offs.'}
      </p>
    </div>
  );
};

export const TouchProjectsV24: React.FC<TouchProjectsV24Props> = ({ lang }) => {
  const { publishedProjects } = usePortfolioStore();

  const flagshipProjects = useMemo(() => {
    const byId = new Map(publishedProjects.map((p) => [p.id, p]));
    const picked = FLAGSHIP_IDS.map((id) => byId.get(id)).filter((p): p is ManagedProject => Boolean(p));
    return picked.slice(0, 3).length >= 3 ? picked.slice(0, 3) : publishedProjects.slice(0, 3);
  }, [publishedProjects]);

  const secondaryProjects = useMemo(() => {
    const flagIds = new Set(flagshipProjects.map((p) => p.id));
    return publishedProjects.filter((p) => !flagIds.has(p.id));
  }, [flagshipProjects, publishedProjects]);

  const [selectedProjId, setSelectedProjId] = useState<string>(flagshipProjects[0]?.id || '');
  const activeProject = flagshipProjects.find((p) => p.id === selectedProjId) || flagshipProjects[0];

  const xrayLayers = useMemo(
    () => (activeProject ? buildProjectXRay(activeProject, activeProject.xrayOverrides) : []),
    [activeProject]
  );

  const [selectedLayerId, setSelectedLayerId] = useState<XRayLayerKey>('modeling');
  const [viewMode, setViewMode] = useState<'spatial' | 'accordion'>('spatial');
  const [showSecondary, setShowSecondary] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareRightId, setCompareRightId] = useState<string>(flagshipProjects[1]?.id || '');
  const [showDocCard, setShowDocCard] = useState(false);

  // Local favourites & visitor reactions (zero fake counts, stored only in visitor's browser)
  const [favorites, setFavorites] = useState<string[]>([]);
  const [reactions, setReactions] = useState<Record<string, string[]>>({});

  useEffect(() => {
    try {
      const f = localStorage.getItem(FAV_STORAGE_KEY);
      if (f) setFavorites(JSON.parse(f));
      const r = localStorage.getItem(REACT_STORAGE_KEY);
      if (r) setReactions(JSON.parse(r));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleFav = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleReaction = (projId: string, tagId: string) => {
    setReactions((prev) => {
      const cur = prev[projId] || [];
      const nextList = cur.includes(tagId) ? cur.filter((t) => t !== tagId) : [...cur, tagId];
      const next = { ...prev, [projId]: nextList };
      try {
        localStorage.setItem(REACT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const activeLayer = xrayLayers.find((l) => l.key === selectedLayerId) || xrayLayers[0];
  const compareRight = flagshipProjects.find((p) => p.id === compareRightId) || flagshipProjects[1] || activeProject;

  if (!activeProject) return null;

  const isFav = favorites.includes(activeProject.id);
  const activeReacts = reactions[activeProject.id] || [];

  return (
    <section id="chapter-03" className="py-16 lg:py-20 bg-pearl border-b border-line/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header + Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-burgundy font-semibold">
              03 · Touch My Projects · Financial X-Ray
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-ink leading-tight">
              Démontez chaque projet{' '}
              <span className="italic font-normal text-burgundy">couche par couche.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareOpen((v) => !v)}
              className={
                'px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ' +
                (compareOpen ? 'bg-burgundy text-pearl border-burgundy' : 'bg-white text-ink border-line hover:border-burgundy/40')
              }
            >
              <Columns className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Comparer 2 projets' : 'Compare 2 Projects'}</span>
            </button>

            <div className="inline-flex items-center p-1 rounded-full bg-ivory border border-line">
              <button
                type="button"
                onClick={() => setViewMode('spatial')}
                className={
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1 ' +
                  (viewMode === 'spatial' ? 'bg-burgundy text-pearl' : 'text-muted hover:text-ink')
                }
              >
                <Layers className="w-3.5 h-3.5" />
                <span>3D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('accordion')}
                className={
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1 ' +
                  (viewMode === 'accordion' ? 'bg-burgundy text-pearl' : 'text-muted hover:text-ink')
                }
              >
                <Eye className="w-3.5 h-3.5" />
                <span>2D</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3 Keynote Flagship Selector Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {flagshipProjects.map((proj, idx) => {
            const active = proj.id === activeProject.id;
            const fav = favorites.includes(proj.id);
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  setSelectedProjId(proj.id);
                  setSelectedLayerId('modeling');
                  setShowDocCard(false);
                }}
                className={
                  'text-left p-5 rounded-2xl border transition-all ' +
                  (active
                    ? 'bg-burgundy text-pearl border-burgundy shadow-md'
                    : 'bg-white/90 text-ink border-line hover:border-burgundy/40')
                }
              >
                <div className="flex items-center justify-between text-[11px] font-mono opacity-85 mb-1.5">
                  <span>KEYNOTE 0{idx + 1}</span>
                  <span className="flex items-center gap-1.5">
                    {fav && <Heart className="w-3 h-3 fill-current text-champagne" />}
                    {proj.period[lang]}
                  </span>
                </div>
                <div className="font-serif text-lg leading-snug">{proj.title[lang]}</div>
                <div className={'text-xs mt-1 ' + (active ? 'text-ballet' : 'text-muted')}>
                  {proj.organization[lang]}
                </div>
              </button>
            );
          })}
        </div>

        {/* Optional Side-by-Side 2-Project Comparator */}
        {compareOpen && compareRight && (
          <div className="rounded-3xl bg-ivory border border-burgundy/30 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-xl text-ink">
                {lang === 'fr' ? 'Comparateur côte à côte' : 'Side-by-Side Project Comparator'}
              </h3>
              <select
                value={compareRight.id}
                onChange={(e) => setCompareRightId(e.target.value)}
                aria-label={lang === 'fr' ? 'Second projet à comparer' : 'Second project to compare'}
                className="px-3 py-1.5 rounded-full border border-line bg-white text-xs text-ink"
              >
                {flagshipProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title[lang]}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[activeProject, compareRight].map((p, idx) => (
                <div key={p.id + idx} className="rounded-2xl bg-white border border-line p-4 space-y-2">
                  <div className="font-mono text-[10px] text-burgundy uppercase">{p.organization[lang]} · {p.period[lang]}</div>
                  <div className="font-serif text-lg text-ink">{p.title[lang]}</div>
                  <p className="text-muted">{p.tagline[lang]}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {p.tools.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-full bg-ivory border border-line font-mono text-[10px] text-burgundy">{t}</span>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-line/60 text-ink/85">
                    <strong>{lang === 'fr' ? 'Résultats : ' : 'Results: '}</strong>{p.results[lang]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Keynote + 8-Layer X-Ray Workbench */}
        <div className="rounded-3xl bg-white border border-line/80 shadow-sm overflow-hidden">
          <div className="p-6 lg:p-7 bg-gradient-to-r from-ivory via-pearl to-white border-b border-line/70 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-burgundy">
                <span>{activeProject.organization[lang]}</span>
                <span>·</span>
                <span>{activeProject.period[lang]}</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-ink">{activeProject.title[lang]}</h3>
              <p className="text-sm text-ink/85 leading-relaxed">{activeProject.context[lang]}</p>
            </div>

            {/* Audience Reactions + Local Favourite + Document Explorer toggle */}
            <div className="flex flex-col items-start lg:items-end gap-2.5 shrink-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleFav(activeProject.id)}
                  aria-pressed={isFav}
                  className={
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ' +
                    (isFav
                      ? 'bg-burgundy text-pearl border-burgundy'
                      : 'bg-white text-ink border-line hover:border-burgundy/40')
                  }
                >
                  <Heart className={'w-3.5 h-3.5 ' + (isFav ? 'fill-current' : '')} />
                  <span>{isFav ? (lang === 'fr' ? 'Favori local' : 'Saved locally') : lang === 'fr' ? 'Sauvegarder' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDocCard((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-line bg-white text-ink hover:border-burgundy/40"
                >
                  <FileText className="w-3.5 h-3.5 text-burgundy" />
                  <span>{lang === 'fr' ? 'Fiche documentaire' : 'Project Sheet'}</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {REACTION_TAGS.map((tag) => {
                  const on = activeReacts.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleReaction(activeProject.id, tag.id)}
                      aria-pressed={on}
                      className={
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border transition-colors ' +
                        (on
                          ? 'bg-ballet/70 border-burgundy text-burgundy font-medium'
                          : 'bg-pearl/70 border-line text-muted hover:text-ink')
                      }
                    >
                      <ThumbsUp className="w-3 h-3" />
                      <span>{lang === 'fr' ? tag.fr : tag.en}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {showDocCard && (
            <div className="px-6 py-4 bg-ivory border-b border-line/70 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <div className="font-mono text-[10px] uppercase text-burgundy mb-1">{lang === 'fr' ? 'Objectifs' : 'Objectives'}</div>
                <ul className="space-y-1 text-ink/85">
                  {activeProject.objectives[lang].map((o, i) => <li key={i}>• {o}</li>)}
                </ul>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-burgundy mb-1">{lang === 'fr' ? 'Modèles & Analyses' : 'Models & Analyses'}</div>
                <ul className="space-y-1 text-ink/85">
                  {activeProject.modelsAndAnalyses[lang].map((m, i) => <li key={i}>• {m}</li>)}
                </ul>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-burgundy mb-1">{lang === 'fr' ? 'Note de transparence' : 'Transparency Note'}</div>
                <p className="text-muted">{activeProject.resultsNote[lang]}</p>
              </div>
            </div>
          )}

          {/* 8-Layer X-Ray Stack + Inspector */}
          <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-burgundy font-semibold">
                  {lang === 'fr' ? '8 couches Financial X-Ray' : '8 Financial X-Ray Layers'}
                </span>
                <span className="text-[11px] text-muted">
                  {xrayLayers.filter((l) => l.documented).length}/8 {lang === 'fr' ? 'documentées' : 'documented'}
                </span>
              </div>

              {viewMode === 'spatial' && (
                <div className="hidden md:block relative pt-3 pb-4 px-2" style={{ perspective: '1050px' }}>
                  <div className="space-y-2">
                    {xrayLayers.map((layer) => {
                      const active = layer.key === activeLayer?.key;
                      return (
                        <button
                          key={layer.key}
                          type="button"
                          onClick={() => setSelectedLayerId(layer.key)}
                          style={{
                            transform: active
                              ? 'rotateX(10deg) rotateY(-4deg) translateZ(20px) translateX(10px)'
                              : 'rotateX(18deg) rotateY(-7deg) translateZ(0px)',
                            transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease',
                          }}
                          className={
                            'w-full text-left px-4 py-2.5 rounded-xl border backdrop-blur-md flex items-center justify-between gap-3 ' +
                            (active
                              ? 'bg-burgundy text-pearl border-burgundy shadow-lg'
                              : layer.documented
                                ? 'bg-ivory/90 text-ink border-champagne/60 hover:border-burgundy/50'
                                : 'bg-pearl/60 text-muted border-line/70')
                          }
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={'font-mono text-[11px] ' + (active ? 'text-[#F5E6CE] font-semibold' : 'text-burgundy')}>
                              {layer.index}
                            </span>
                            <span className="text-xs font-medium truncate">
                              {lang === 'fr' ? layer.labelFr : layer.labelEn}
                            </span>
                          </div>
                          <span
                            className={
                              'w-2 h-2 rounded-full shrink-0 ' +
                              (layer.documented ? (active ? 'bg-champagne' : 'bg-burgundy') : 'bg-line')
                            }
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className={viewMode === 'spatial' ? 'md:hidden space-y-1.5' : 'space-y-1.5'}>
                {xrayLayers.map((layer) => {
                  const active = layer.key === activeLayer?.key;
                  return (
                    <button
                      key={layer.key}
                      type="button"
                      onClick={() => setSelectedLayerId(layer.key)}
                      className={
                        'w-full text-left px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between transition-colors ' +
                        (active ? 'bg-burgundy text-pearl border-burgundy' : 'bg-ivory/70 text-ink border-line')
                      }
                    >
                      <span>
                        <span className="font-mono opacity-80 mr-2">{layer.index}</span>
                        {lang === 'fr' ? layer.labelFr : layer.labelEn}
                      </span>
                      <span className="text-[10px]">{layer.documented ? '●' : '○'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              {activeLayer && (
                <div className="rounded-2xl border border-line bg-pearl/50 p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-burgundy text-pearl font-mono text-[11px]">
                        LAYER {activeLayer.index} / 08
                      </span>
                      <h4 className="font-serif text-xl text-ink">
                        {lang === 'fr' ? activeLayer.labelFr : activeLayer.labelEn}
                      </h4>
                    </div>
                    {!activeLayer.documented && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-ivory border border-line text-[11px] text-muted">
                        <AlertCircle className="w-3 h-3 text-burgundy" />
                        {lang === 'fr' ? 'Non documenté publiquement' : 'Not publicly documented'}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-ink/85 leading-relaxed">
                    {lang === 'fr' ? activeLayer.contentFr : activeLayer.contentEn}
                  </p>

                  {activeLayer.methodsFr.length > 0 && (
                    <ul className="space-y-1.5 pt-1">
                      {(lang === 'fr' ? activeLayer.methodsFr : activeLayer.methodsEn).map((b, i) => (
                        <li key={i} className="text-xs text-ink/80 flex items-start gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-burgundy shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {activeLayer.tools.length > 0 && (
                    <div className="pt-2 border-t border-line/70 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-muted mr-1">
                        {lang === 'fr' ? 'Outils :' : 'Tools:'}
                      </span>
                      {activeLayer.tools.map((tool) => (
                        <span key={tool} className="px-2 py-0.5 rounded-full bg-white border border-line text-[11px] font-mono text-burgundy">
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(activeProject.id === 'cash-plus-ipo' || activeProject.id === 'ipo-cash-plus') && (
                <CashPlusCarDemo lang={lang} />
              )}
              {activeProject.id === 'montage-financier' && <FinancingComparatorDemo lang={lang} />}
            </div>
          </div>
        </div>

        {/* Collapsible Secondary Gallery */}
        {secondaryProjects.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setShowSecondary((v) => !v)}
              className="inline-flex items-center gap-2 text-xs font-medium text-burgundy hover:text-ink transition-colors"
            >
              <span>
                {showSecondary
                  ? lang === 'fr' ? 'Masquer la galerie secondaire' : 'Hide secondary gallery'
                  : lang === 'fr'
                    ? 'Autres expériences & réalisations (' + secondaryProjects.length + ')'
                    : 'Other experiences & works (' + secondaryProjects.length + ')'}
              </span>
              {showSecondary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showSecondary && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {secondaryProjects.map((proj) => (
                  <article key={proj.id} className="p-4 rounded-2xl bg-ivory/80 border border-line/80 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-burgundy">
                      <span>{proj.organization[lang]}</span>
                      <span>{proj.period[lang]}</span>
                    </div>
                    <h4 className="font-serif text-lg text-ink">{proj.title[lang]}</h4>
                    <p className="text-xs text-muted">{proj.context[lang]}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
