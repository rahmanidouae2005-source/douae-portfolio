import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Sliders,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Lang } from '../../data/types';
import { ManagedProject, usePortfolioStore } from '../../store/PortfolioStore';
import { buildProjectXRay, XRayLayerKey } from '../../engines/v23Engines';

interface FinancialXRayV23Props {
  lang: Lang;
}

const FLAGSHIP_IDS = ['ipo-cash-plus', 'cash-plus-ipo', 'montage-financier', 'diagnostic-ocp', 'ocp-diagnostic'];

/** Illustrative Event Study CAR chart for Cash Plus IPO */
const CashPlusCarDemo: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [windowDays, setWindowDays] = useState<5 | 10 | 15>(10);

  const points = useMemo(() => {
    const arr: { day: number; car: number }[] = [];
    for (let d = -windowDays; d <= windowDays; d++) {
      // Illustrative event-study CAR trajectory around t=0 (pedagogical)
      const pre = d < 0 ? 0.35 * Math.sin(d * 0.45) + 0.08 * (d + windowDays) / windowDays : 0;
      const post = d >= 0 ? 3.8 * (1 - Math.exp(-0.32 * (d + 1))) + 0.25 * Math.cos(d * 0.6) : 0;
      arr.push({ day: d, car: Number((d < 0 ? pre : post).toFixed(2)) });
    }
    return arr;
  }, [windowDays]);

  const width = 420;
  const height = 140;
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
            {lang === 'fr' ? 'Démo interactive · Courbe CAR (Étude d’événement)' : 'Interactive Demo · CAR Curve (Event Study)'}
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
                (windowDays === w
                  ? 'bg-burgundy text-pearl'
                  : 'bg-white border border-line text-muted hover:text-ink')
              }
            >
              [-{w}, +{w}]j
            </button>
          ))}
        </div>
      </div>

      <svg viewBox={'0 0 ' + width + ' ' + height} className="w-full h-36" role="img" aria-label="Courbe CAR illustrative">
        <line x1={28} y1={toY(0)} x2={width - 20} y2={toY(0)} stroke="#DCA5B5" strokeDasharray="3 3" />
        <line x1={toX(0)} y1={14} x2={toX(0)} y2={height - 20} stroke="#702D4B" strokeDasharray="4 3" />
        <text x={toX(0) + 4} y={24} fontSize="9" fill="#702D4B" fontFamily="monospace">t = 0 (IPO)</text>
        <path d={pathD} fill="none" stroke="#702D4B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        {points.filter((_, i) => i % 2 === 0).map((p) => (
          <circle key={p.day} cx={toX(p.day)} cy={toY(p.car)} r="2.5" fill="#C9A87C" stroke="#702D4B" strokeWidth="1" />
        ))}
        <text x={28} y={height - 6} fontSize="9" fill="#6B5A68" fontFamily="monospace">-{windowDays}j</text>
        <text x={width - 42} y={height - 6} fontSize="9" fill="#6B5A68" fontFamily="monospace">+{windowDays}j</text>
      </svg>

      <p className="text-[11px] text-muted italic">
        {lang === 'fr'
          ? 'Visualisation pédagogique illustrative de la méthodologie CAR (rendements anormaux cumulés) — chiffres confidentiels non publiés.'
          : 'Illustrative pedagogical visualization of CAR (Cumulative Abnormal Return) methodology — confidential figures not published.'}
      </p>
    </div>
  );
};

/** Illustrative Financing-Structure Comparator for Montage Financier */
const FinancingComparatorDemo: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [debtShare, setDebtShare] = useState(45);
  const equityShare = 100 - debtShare;
  const costEquity = 10.5 + (debtShare / 100) * 3.2; // Modigliani-Miller levered equity cost (illustrative)
  const costDebt = 5.2 + Math.max(0, debtShare - 50) * 0.06;
  const taxRate = 0.2;
  const wacc = (equityShare / 100) * costEquity + (debtShare / 100) * costDebt * (1 - taxRate);

  return (
    <div className="rounded-2xl border border-champagne/50 bg-ivory/90 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-burgundy" />
          <span className="text-xs font-semibold text-ink">
            {lang === 'fr' ? 'Comparateur de structure de financement (WACC)' : 'Financing-Structure Comparator (WACC)'}
          </span>
        </div>
        <span className="font-mono text-xs text-burgundy font-semibold">WACC ≈ {wacc.toFixed(2)}%</span>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] font-mono text-muted">
          <span>{lang === 'fr' ? 'Fonds propres' : 'Equity'} : {equityShare}%</span>
          <span>{lang === 'fr' ? 'Dette financière' : 'Debt'} : {debtShare}%</span>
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

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-white border border-line p-2">
          <div className="text-[10px] text-muted">Ke</div>
          <div className="font-mono text-xs font-semibold text-ink">{costEquity.toFixed(2)}%</div>
        </div>
        <div className="rounded-xl bg-white border border-line p-2">
          <div className="text-[10px] text-muted">Kd (net IS)</div>
          <div className="font-mono text-xs font-semibold text-ink">{(costDebt * (1 - taxRate)).toFixed(2)}%</div>
        </div>
        <div className="rounded-xl bg-white border border-line p-2">
          <div className="text-[10px] text-muted">{lang === 'fr' ? 'Levier D/E' : 'D/E Ratio'}</div>
          <div className="font-mono text-xs font-semibold text-burgundy">{(debtShare / equityShare).toFixed(2)}x</div>
        </div>
      </div>

      <p className="text-[11px] text-muted italic">
        {lang === 'fr'
          ? 'Simulation pédagogique illustrative (IS = 20 %, bêta endetté stylisé) démontrant l’arbitrage coût du capital / levier.'
          : 'Illustrative pedagogical simulation (20% tax shield, stylized levered beta) demonstrating WACC vs. leverage trade-offs.'}
      </p>
    </div>
  );
};

export const FinancialXRayV23: React.FC<FinancialXRayV23Props> = ({ lang }) => {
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

  const activeLayer = xrayLayers.find((l) => l.key === selectedLayerId) || xrayLayers[0];

  if (!activeProject) return null;

  return (
    <section id="chapter-03" className="py-20 lg:py-24 bg-pearl border-b border-line/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header — Apple Keynote editorial intro */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-burgundy">
              03 · Selected Work · Innovation 01
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-ink leading-tight">
              The Financial{' '}
              <span className="italic font-normal text-burgundy">X-Ray.</span>
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {lang === 'fr'
                ? 'Trois réalisations majeures disséquées couche par couche. Cliquez sur l’un des 8 plans spatiaux pour inspecter les sources, modèles, outils et résultats authentiques.'
                : 'Three flagship projects dissected layer by layer. Select any of the 8 spatial planes to inspect authentic sources, models, tools, and results.'}
            </p>
          </div>

          {/* 3D Spatial vs 2D Accordion mode toggle */}
          <div className="inline-flex items-center p-1 rounded-full bg-ivory border border-line self-start">
            <button
              type="button"
              onClick={() => setViewMode('spatial')}
              className={
                'px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ' +
                (viewMode === 'spatial' ? 'bg-burgundy text-pearl' : 'text-muted hover:text-ink')
              }
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Vue 3D Spatiale' : '3D Spatial Stack'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('accordion')}
              className={
                'px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ' +
                (viewMode === 'accordion' ? 'bg-burgundy text-pearl' : 'text-muted hover:text-ink')
              }
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Vue 2D / Accordéon' : '2D / Accordion'}</span>
            </button>
          </div>
        </div>

        {/* 3 Keynote Project Selector Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {flagshipProjects.map((proj, idx) => {
            const active = proj.id === activeProject.id;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  setSelectedProjId(proj.id);
                  setSelectedLayerId('modeling');
                }}
                className={
                  'text-left p-5 rounded-2xl border transition-all ' +
                  (active
                    ? 'bg-burgundy text-pearl border-burgundy shadow-md'
                    : 'bg-white/90 text-ink border-line hover:border-burgundy/40')
                }
              >
                <div className="flex items-center justify-between text-[11px] font-mono opacity-80 mb-1.5">
                  <span>KEYNOTE 0{idx + 1}</span>
                  <span>{proj.period[lang]}</span>
                </div>
                <div className="font-serif text-lg leading-snug">{proj.title[lang]}</div>
                <div className={'text-xs mt-1 ' + (active ? 'text-ballet' : 'text-muted')}>
                  {proj.organization[lang]}
                </div>
              </button>
            );
          })}
        </div>

        {/* Keynote Project Brief + Interactive 8-Layer X-Ray Workbench */}
        <div className="rounded-3xl bg-white border border-line/80 shadow-sm overflow-hidden">
          {/* Top Keynote Brief Bar: Problem · Reasoning · Tools */}
          <div className="p-6 lg:p-8 bg-gradient-to-r from-ivory via-pearl to-white border-b border-line/70 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-burgundy">
                <span>{activeProject.organization[lang]}</span>
                <span>·</span>
                <span>{activeProject.period[lang]}</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-ink">{activeProject.title[lang]}</h3>
              <p className="text-sm text-ink/85 leading-relaxed">{activeProject.context[lang]}</p>
              <div className="text-xs text-muted">
                <strong className="text-burgundy">{lang === 'fr' ? 'Problématique : ' : 'Problem: '}</strong>
                {activeProject.tagline[lang]}
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col justify-between gap-3">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted mb-1.5">
                  {lang === 'fr' ? 'Outils & Méthodes mobilisés' : 'Tools & Methods'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeProject.tools.map((t) => (
                    <span key={t} className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-ivory border border-champagne/60 text-burgundy">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-xs text-muted border-t border-line/70 pt-2.5">
                <strong className="text-ink">{lang === 'fr' ? 'Limites : ' : 'Limits: '}</strong>
                {lang === 'fr'
                  ? 'Périmètre académique / données publiques ou anonymisées ; résultats chiffrés confidentiels non publiés.'
                  : 'Academic / public or anonymized scope; confidential figures not published.'}
              </div>
            </div>
          </div>

          {/* X-Ray Core: 8-Layer Spatial Stack (left) + Selected Layer Inspector (right) */}
          <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Spatial CSS 3D Stack (desktop) or Accordion List */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-burgundy font-semibold">
                  {lang === 'fr' ? '8 couches Financial X-Ray' : '8 Financial X-Ray Layers'}
                </span>
                <span className="text-[11px] text-muted">
                  {xrayLayers.filter((l) => l.documented).length}/8 {lang === 'fr' ? 'documentées' : 'documented'}
                </span>
              </div>

              {viewMode === 'spatial' ? (
                <div className="hidden md:block relative pt-4 pb-6 px-2" style={{ perspective: '1050px' }}>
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
                              ? 'rotateX(12deg) rotateY(-4deg) translateZ(20px) translateX(10px)'
                              : 'rotateX(20deg) rotateY(-8deg) translateZ(0px)',
                            transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease',
                          }}
                          className={
                            'w-full text-left px-4 py-3 rounded-xl border backdrop-blur-md flex items-center justify-between gap-3 ' +
                            (active
                              ? 'bg-burgundy text-pearl border-burgundy shadow-lg'
                              : layer.documented
                                ? 'bg-ivory/90 text-ink border-champagne/60 hover:border-burgundy/50 hover:bg-ballet/30'
                                : 'bg-pearl/60 text-muted border-line/70 hover:border-burgundy/30')
                          }
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={'font-mono text-[11px] ' + (active ? 'text-[#F5E6CE] font-semibold' : 'text-burgundy/70')}>
                              {layer.index}
                            </span>
                            <span className="text-xs font-medium truncate">
                              {lang === 'fr' ? layer.labelFr : layer.labelEn}
                            </span>
                          </div>
                          <span
                            className={
                              'w-2 h-2 rounded-full shrink-0 ' +
                              (layer.documented
                                ? active
                                  ? 'bg-champagne'
                                  : 'bg-burgundy'
                                : 'bg-line')
                            }
                            title={layer.documented ? 'Documenté' : 'Non documenté publiquement'}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Always-available 2D / Mobile Accordion fallback */}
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
                        (active
                          ? 'bg-burgundy text-pearl border-burgundy'
                          : 'bg-ivory/70 text-ink border-line hover:border-burgundy/40')
                      }
                    >
                      <span>
                        <span className="font-mono opacity-75 mr-2">{layer.index}</span>
                        {lang === 'fr' ? layer.labelFr : layer.labelEn}
                      </span>
                      <span className="text-[10px] opacity-80">
                        {layer.documented ? '●' : '○'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Deep Layer Inspector + Interactive Demo where resources exist */}
            <div className="lg:col-span-7 space-y-6">
              {activeLayer && (
                <div className="rounded-2xl border border-line bg-pearl/50 p-6 space-y-4">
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
                        <AlertCircle className="w-3 h-3 text-champagne" />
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
                          <Sparkles className="w-3.5 h-3.5 text-champagne shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {activeLayer.tools.length > 0 && (
                    <div className="pt-2 border-t border-line/70 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-muted mr-1">
                        {lang === 'fr' ? 'Outils de cette couche :' : 'Layer stack:'}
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

              {/* Contextual Interactive Demos ONLY for projects with authentic modeling scope */}
              {(activeProject.id === 'cash-plus-ipo' || activeProject.id === 'ipo-cash-plus') && <CashPlusCarDemo lang={lang} />}
              {activeProject.id === 'montage-financier' && <FinancingComparatorDemo lang={lang} />}
              {activeProject.id === 'montage-financier' && <FinancingComparatorDemo lang={lang} />}
            </div>
          </div>
        </div>

        {/* Collapsible Secondary Gallery for all other verified projects & internships */}
        {secondaryProjects.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowSecondary((v) => !v)}
              className="inline-flex items-center gap-2 text-xs font-medium text-burgundy hover:text-ink transition-colors"
            >
              <span>
                {showSecondary
                  ? lang === 'fr'
                    ? 'Masquer la galerie secondaire'
                    : 'Hide secondary gallery'
                  : lang === 'fr'
                    ? 'Voir les autres expériences & réalisations (' + secondaryProjects.length + ')'
                    : 'View other experiences & works (' + secondaryProjects.length + ')'}
              </span>
              {showSecondary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showSecondary && (
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {secondaryProjects.map((proj) => (
                  <article
                    key={proj.id}
                    className="p-5 rounded-2xl bg-ivory/80 border border-line/80 space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-burgundy">
                      <span>{proj.organization[lang]}</span>
                      <span>{proj.period[lang]}</span>
                    </div>
                    <h4 className="font-serif text-lg text-ink">{proj.title[lang]}</h4>
                    <p className="text-xs text-muted leading-relaxed">{proj.context[lang]}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {proj.tools.map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded-full bg-white border border-line text-[10px] font-mono text-ink/80">
                          {t}
                        </span>
                      ))}
                    </div>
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
