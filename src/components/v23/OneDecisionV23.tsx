import React, { useMemo, useState } from 'react';
import { Activity, BookOpen, ShieldAlert, Sliders, Sparkles } from 'lucide-react';
import { Lang } from '../../data/types';
import {
  ONE_DECISION_SCENARIOS,
  OneDecisionScenarioId,
  PortfolioProfileId,
  runOneDecisionSimulation,
} from '../../engines/v23Engines';
import { MYSTERY_DOSSIERS } from '../../engines/v21Engines';

interface OneDecisionV23Props {
  lang: Lang;
}

export const OneDecisionV23: React.FC<OneDecisionV23Props> = ({ lang }) => {
  const [scenarioId, setScenarioId] = useState<OneDecisionScenarioId>('rate-hike');
  const [shockSigma, setShockSigma] = useState<number>(1.5);
  const [profile, setProfile] = useState<PortfolioProfileId>('balanced');
  const [expertMode, setExpertMode] = useState(false);
  const [showMystery, setShowMystery] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  const result = useMemo(
    () =>
      runOneDecisionSimulation({
        scenarioId,
        shockSigma,
        profile,
        horizonYears: 5,
      }),
    [scenarioId, shockSigma, profile]
  );

  const selectedDoc = MYSTERY_DOSSIERS.find((d) => d.id === selectedDocId);

  return (
    <section id="chapter-04" className="py-20 lg:py-24 bg-ivory border-b border-line/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-burgundy">
              04 · Financial Experience · Innovation 02
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-ink leading-tight">
              One Decision{' '}
              <span className="italic font-normal text-burgundy">Changes Everything.</span>
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {lang === 'fr'
                ? 'Choisissez un scénario macroéconomique, déplacez une seule variable et observez en direct comment le choc se propage des marchés vers un portefeuille fictif.'
                : 'Pick a macroeconomic scenario, adjust a single variable, and watch how the shock propagates from markets into a fictional portfolio.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setExpertMode((v) => !v)}
              className={
                'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ' +
                (expertMode
                  ? 'bg-burgundy text-pearl border-burgundy'
                  : 'bg-white text-ink border-line hover:border-burgundy/40')
              }
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Mode Expert (Formules)' : 'Expert Mode (Formulas)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowMystery((v) => !v)}
              className={
                'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ' +
                (showMystery
                  ? 'bg-burgundy text-pearl border-burgundy'
                  : 'bg-white text-ink border-line hover:border-burgundy/40')
              }
            >
              <ShieldAlert className="w-3.5 h-3.5 text-champagne" />
              <span>{lang === 'fr' ? 'Défi Audit (1 min)' : '1-Min Audit Challenge'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-line/80 shadow-sm p-6 lg:p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted">
                {lang === 'fr' ? '1. Choisir un scénario économique' : '1. Choose an economic scenario'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ONE_DECISION_SCENARIOS.map((sc) => {
                  const active = sc.id === scenarioId;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        setScenarioId(sc.id);
                        setShockSigma(sc.defaultSigma);
                      }}
                      className={
                        'px-3 py-3 rounded-2xl border text-left transition-all ' +
                        (active
                          ? 'bg-burgundy text-pearl border-burgundy shadow-sm'
                          : 'bg-pearl/60 text-ink border-line hover:border-burgundy/40')
                      }
                    >
                      <div className="text-xs font-semibold leading-snug">
                        {lang === 'fr' ? sc.labelFr : sc.labelEn}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted">
                {lang === 'fr' ? result.scenario.decisionPromptFr : result.scenario.decisionPromptEn}{' '}
                <span className="italic">({lang === 'fr' ? result.scenario.assumptionFr : result.scenario.assumptionEn})</span>
              </p>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-pearl/70 border border-line p-4 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-burgundy" />
                    {lang === 'fr' ? '2. Amplitude du choc (σ)' : '2. Decision shock (σ)'}
                  </span>
                  <span className="font-mono font-semibold text-burgundy">
                    {shockSigma >= 0 ? '+' : ''}{shockSigma.toFixed(1)}σ
                  </span>
                </div>
                <input
                  type="range"
                  min={-2.0}
                  max={2.0}
                  step={0.1}
                  value={shockSigma}
                  onChange={(e) => setShockSigma(Number(e.target.value))}
                  aria-label={lang === 'fr' ? 'Amplitude du choc économique' : 'Economic shock amplitude'}
                  className="w-full accent-burgundy"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-muted">
                  {lang === 'fr' ? 'Profil :' : 'Profile:'}
                </span>
                <div className="flex gap-1">
                  {(['defensive', 'balanced', 'growth'] as PortfolioProfileId[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setProfile(p)}
                      className={
                        'px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ' +
                        (profile === p
                          ? 'bg-burgundy text-pearl'
                          : 'bg-white border border-line text-muted hover:text-ink')
                      }
                    >
                      {p === 'defensive'
                        ? lang === 'fr' ? 'Prudent' : 'Defensive'
                        : p === 'balanced'
                          ? lang === 'fr' ? 'Équilibré' : 'Balanced'
                          : lang === 'fr' ? 'Dynamique' : 'Growth'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4-Stage Propagation Wave */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-burgundy font-semibold flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'Onde de propagation économique (4 étages)' : 'Economic propagation wave (4 stages)'}
              </span>
              <span className="text-[11px] text-muted font-mono">
                {lang === 'fr' ? 'Horizon : 5 ans · Base 100 000 MAD fictifs' : 'Horizon: 5y · 100,000 MAD fictional base'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {result.propagationStages.map((step, i) => (
                <div
                  key={step.id}
                  className="rounded-2xl border border-line bg-gradient-to-b from-ivory/80 to-white p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-champagne font-semibold">
                      STAGE 0{i + 1}
                    </span>
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-ballet/40 text-burgundy border border-burgundy/15">
                      {step.deltaLabel}
                    </span>
                  </div>
                  <div className="font-serif text-base text-ink">
                    {lang === 'fr' ? step.labelFr : step.labelEn}
                  </div>
                  <div className="h-1.5 rounded-full bg-ballet/40 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-burgundy transition-all duration-500"
                      style={{ width: Math.min(100, Math.max(14, Math.round(step.intensity * 100))) + '%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Side-by-Side Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-line bg-pearl/50 p-5 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-muted">
                {lang === 'fr' ? 'Scénario de référence (Baseline)' : 'Baseline Scenario'}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <div className="text-[11px] text-muted">{lang === 'fr' ? 'Valeur réelle' : 'Real Value'}</div>
                  <div className="font-serif text-xl text-ink">
                    {result.baseline.endingValue100k.toLocaleString('fr-FR')} MAD
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted">VaR 95%</div>
                  <div className="font-mono text-base text-ink">
                    {result.baseline.var95RealPct.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted">{lang === 'fr' ? 'Stress' : 'Stress'}</div>
                  <div className="font-mono text-base text-ink">{result.baseline.stressIndex}/100</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-burgundy/40 bg-ivory p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-burgundy font-semibold">
                  {lang === 'fr' ? 'Scénario stressé (Décision appliquée)' : 'Stressed Scenario (Decision Applied)'}
                </span>
                <span className="text-xs font-mono font-semibold text-burgundy">
                  {result.stressed.endingValue100k - result.baseline.endingValue100k >= 0 ? '+' : ''}
                  {(result.stressed.endingValue100k - result.baseline.endingValue100k).toLocaleString('fr-FR')} MAD
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <div className="text-[11px] text-muted">{lang === 'fr' ? 'Valeur réelle' : 'Real Value'}</div>
                  <div className="font-serif text-xl text-burgundy">
                    {result.stressed.endingValue100k.toLocaleString('fr-FR')} MAD
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted">VaR 95%</div>
                  <div className="font-mono text-base text-burgundy">
                    {result.stressed.var95RealPct.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted">{lang === 'fr' ? 'Stress' : 'Stress'}</div>
                  <div className="font-mono text-base text-burgundy">{result.stressed.stressIndex}/100</div>
                </div>
              </div>
            </div>
          </div>

          {expertMode && (
            <div className="rounded-2xl border border-burgundy/30 bg-midnight text-pearl p-5 space-y-2 font-mono text-xs">
              <div className="flex items-center gap-2 text-champagne uppercase tracking-widest text-[10px]">
                <Sparkles className="w-3.5 h-3.5" />
                {lang === 'fr' ? 'Mode Expert · Formules & matrice de transmission' : 'Expert Mode · Formulas & Transmission Matrix'}
              </div>
              {result.formulas.map((f, idx) => (
                <div key={idx} className="text-pearl/90">
                  <span className="text-champagne">{f.name}:</span> {f.formula} —{' '}
                  <span className="text-pearl/70">{lang === 'fr' ? f.noteFr : f.noteEn}</span>
                </div>
              ))}
            </div>
          )}

          {showMystery && (
            <div className="rounded-2xl border border-champagne/60 bg-ivory p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-burgundy font-semibold">
                  {lang === 'fr' ? 'Défi Audit · Contrôle interne & 3-Way Match' : 'Audit Challenge · Internal Control & 3-Way Match'}
                </span>
                <span className="text-[11px] text-muted">{lang === 'fr' ? 'Cas pédagogique' : 'Pedagogical case'}</span>
              </div>
              <p className="text-xs text-muted">
                {lang === 'fr'
                  ? 'Cliquez sur une pièce comptable pour identifier s’il s’agit d’une anomalie de contrôle interne ou d’une pièce conforme :'
                  : 'Click a financial document to identify whether it is an internal-control anomaly or a clean record:'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {MYSTERY_DOSSIERS.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className={
                      'text-left p-3 rounded-xl border text-xs transition-colors ' +
                      (selectedDocId === doc.id
                        ? doc.isAnomaly
                          ? 'bg-rose-50 border-burgundy text-burgundy'
                          : 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : 'bg-white border-line text-ink hover:border-burgundy/40')
                    }
                  >
                    <div className="font-semibold">{lang === 'fr' ? doc.titleFr : doc.titleEn}</div>
                    <div className="text-[11px] text-muted mt-1 line-clamp-2">
                      {lang === 'fr' ? doc.excerptFr : doc.excerptEn}
                    </div>
                  </button>
                ))}
              </div>
              {selectedDoc && (
                <p className="text-xs text-burgundy font-medium">
                  {selectedDoc.isAnomaly
                    ? (lang === 'fr' ? 'Anomalie détectée : ' : 'Anomaly detected: ')
                    : (lang === 'fr' ? 'Pièce conforme : ' : 'Clean record: ')}
                  {lang === 'fr' ? selectedDoc.hintFr : selectedDoc.hintEn}
                </p>
              )}
            </div>
          )}

          <p className="text-[11px] text-muted border-t border-line/70 pt-4">
            <strong className="text-burgundy">{lang === 'fr' ? 'Simulation pédagogique : ' : 'Pedagogical simulation: '}</strong>
            {lang === 'fr'
              ? 'Modèle déterministe documenté (matrice d’impulsion linéaire + mouvement brownien géométrique déflaté de l’inflation). Résultats fictifs à vocation éducative, non un conseil financier.'
              : 'Documented deterministic model (linear impulse matrix + inflation-deflated GBM). Fictional educational outputs, not financial advice.'}
          </p>
        </div>
      </div>
    </section>
  );
};
