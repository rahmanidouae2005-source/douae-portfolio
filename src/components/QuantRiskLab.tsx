import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  Clock,
  Info,
  Shield,
  Sliders,
} from 'lucide-react';
import { Lang } from '../data/types';
import { FinancialLab } from './FinancialLab';
import {
  comparePortfolios,
  computeCorrelationMatrix,
  computeRiskMetrics,
  runRiskTimeMachine,
  runStressTests,
} from '../engines/quantMath';
import {
  ACTUARIAL_DISCLAIMER_EN,
  ACTUARIAL_DISCLAIMER_FR,
  computeChainLadderReserves,
  computeMutualisationCurve,
  computeSimplifiedPremium,
  computeSurvivalCurve,
  simulateAggregateLoss,
} from '../engines/actuarialMath';

interface QuantRiskLabProps {
  lang: Lang;
}

type LabTab = 'quant' | 'actuarial' | 'timemachine' | 'classic';

// Deterministic pedagogical return series (n = 60 observations, >= MIN_STATISTICAL_SAMPLE)
const SAMPLE_LABELS = ['Actions', 'Obligations', 'Assurance', 'FinTech'];
const SAMPLE_SERIES: number[][] = [
  Array.from({ length: 60 }, (_, i) => 0.0005 + Math.sin(i * 0.45) * 0.011 + Math.cos(i * 0.9) * 0.004),
  Array.from({ length: 60 }, (_, i) => 0.0002 + Math.sin(i * 0.45 + 1.4) * 0.0035),
  Array.from({ length: 60 }, (_, i) => 0.0004 + Math.sin(i * 0.45 + 0.3) * 0.0085),
  Array.from({ length: 60 }, (_, i) => 0.0007 + Math.sin(i * 0.45 - 0.15) * 0.018),
];

export const QuantRiskLab: React.FC<QuantRiskLabProps> = ({ lang }) => {
  const fr = lang === 'fr';
  const [tab, setTab] = useState<LabTab>('quant');
  const [inspectorOpen, setInspectorOpen] = useState<string | null>(null);

  // Quant parameters
  const [eqRet, setEqRet] = useState(9.5);
  const [bondRet, setBondRet] = useState(4.5);
  const [corrEqBond, setCorrEqBond] = useState(0.15);
  const [bondDuration, setBondDuration] = useState(6);

  // Actuarial parameters
  const [policyCount, setPolicyCount] = useState(500);
  const [freqLambda, setFreqLambda] = useState(0.12);
  const [meanSev, setMeanSev] = useState(12000);
  const [sevCv, setSevCv] = useState(0.8);
  const [safetyPct, setSafetyPct] = useState(15);
  const [expensePct, setExpensePct] = useState(20);
  const [startAge, setStartAge] = useState(30);

  // Risk Time Machine parameters
  const [rateShock, setRateShock] = useState(100);
  const [inflationPct, setInflationPct] = useState(3.2);
  const [volMult, setVolMult] = useState(1.25);
  const [corrShift, setCorrShift] = useState(0.15);
  const [retShift, setRetShift] = useState(-0.5);
  const [sectorShock, setSectorShock] = useState(-8);
  const [horizonYears, setHorizonYears] = useState(5);

  const portfolioCmp = useMemo(
    () =>
      comparePortfolios({
        expectedReturns: [eqRet / 100, bondRet / 100, 0.03],
        volatilities: [0.17, 0.06, 0.01],
        corrEqBond,
        riskFreeRate: 0.03,
      }),
    [eqRet, bondRet, corrEqBond]
  );

  const stressResults = useMemo(
    () =>
      runStressTests({
        portfolioValueMad: 100_000,
        equityWeight: 0.6,
        bondWeight: 0.4,
        bondDurationYears: bondDuration,
      }),
    [bondDuration]
  );

  const corrMatrix = useMemo(() => computeCorrelationMatrix(SAMPLE_LABELS, SAMPLE_SERIES), []);
  const sampleRisk = useMemo(() => computeRiskMetrics(SAMPLE_SERIES[0], 0.03, 252), []);

  // Actuarial computations
  const mutualisation = useMemo(
    () =>
      computeMutualisationCurve({
        claimFrequencyLambda: freqLambda,
        meanSeverityMad: meanSev,
        severityCv: sevCv,
      }),
    [freqLambda, meanSev, sevCv]
  );

  const premium = useMemo(
    () =>
      computeSimplifiedPremium({
        claimFrequencyLambda: freqLambda,
        meanSeverityMad: meanSev,
        safetyLoadingPct: safetyPct,
        expenseRatioPct: expensePct,
      }),
    [freqLambda, meanSev, safetyPct, expensePct]
  );

  const chainLadder = useMemo(
    () =>
      computeChainLadderReserves([
        [1200, 1820, 2090, 2180],
        [1350, 2040, 2340, null],
        [1480, 2230, null, null],
        [1620, null, null, null],
      ]),
    []
  );

  const survival = useMemo(() => computeSurvivalCurve({ startAge }), [startAge]);

  const aggLoss = useMemo(
    () =>
      simulateAggregateLoss({
        policyCount,
        claimFrequencyLambda: freqLambda,
        meanSeverityMad: meanSev,
        severityCv: sevCv,
        simulations: 400,
        seed: 42026,
      }),
    [policyCount, freqLambda, meanSev, sevCv]
  );

  // Risk Time Machine computation
  const rtm = useMemo(
    () =>
      runRiskTimeMachine({
        initialCapitalMad: 100_000,
        horizonYears,
        interestRateShockBps: rateShock,
        inflationPct,
        volatilityMultiplier: volMult,
        correlationShift: corrShift,
        expectedReturnShiftPct: retShift,
        sectorShockPct: sectorShock,
        seed: 16002026,
      }),
    [horizonYears, rateShock, inflationPct, volMult, corrShift, retShift, sectorShock]
  );

  // Build SVG polyline helper for Risk Time Machine
  const rtmPaths = useMemo(() => {
    const all = [...rtm.baselinePath, ...rtm.shockedP10Path, ...rtm.shockedP90Path];
    const min = Math.min(...all) * 0.95;
    const max = Math.max(...all) * 1.05;
    const range = Math.max(1, max - min);
    const toPts = (arr: number[]) =>
      arr
        .map((v, i) => {
          const x = (i / Math.max(1, arr.length - 1)) * 320;
          const y = 110 - ((v - min) / range) * 96;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');
    return {
      baseline: toPts(rtm.baselinePath),
      median: toPts(rtm.shockedMedianPath),
      p10: toPts(rtm.shockedP10Path),
      p90: toPts(rtm.shockedP90Path),
    };
  }, [rtm]);

  const toggleInspector = (key: string) =>
    setInspectorOpen((prev) => (prev === key ? null : key));

  return (
    <section
      id="lab"
      data-testid="quant-risk-lab-section"
      aria-labelledby="quant-risk-lab-heading"
      className="py-16 sm:py-20 px-4 sm:px-6 border-b border-champagne/30 dark:border-midnight-800"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-burgundy dark:text-champagne">
              {fr
                ? 'QUANT & RISK LAB · ACTUARIAT · RISK TIME MACHINE'
                : 'QUANT & RISK LAB · ACTUARIAL · RISK TIME MACHINE'}
            </p>
            <h2 id="quant-risk-lab-heading" className="dr-section-title mt-1">
              {fr ? (
                <>
                  Laboratoire <em>quantitatif & actuariel</em>
                </>
              ) : (
                <>
                  Quantitative & <em>Actuarial Lab</em>
                </>
              )}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-ink/75 dark:text-pearl/80">
              {fr
                ? 'Calculs vérifiés par tests unitaires, garde-fous d’échantillon (n ≥ 20), Data Inspector sur chaque modèle et distinction explicite entre projection déterministe, simulation stochastique et observation.'
                : 'Unit-tested calculations, sample-size guards (n ≥ 20), built-in Data Inspector on each model, and explicit separation of deterministic projections, stochastic simulations, and observations.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Modules du laboratoire">
            {[
              { id: 'quant' as LabTab, icon: BarChart3, labelFr: 'Quant Lab', labelEn: 'Quant Lab' },
              { id: 'actuarial' as LabTab, icon: Shield, labelFr: 'Actuarial Lab', labelEn: 'Actuarial Lab' },
              { id: 'timemachine' as LabTab, icon: Clock, labelFr: 'Risk Time Machine', labelEn: 'Risk Time Machine' },
              { id: 'classic' as LabTab, icon: Sliders, labelFr: 'Markowitz / DCF / VaR', labelEn: 'Markowitz / DCF / VaR' },
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`lab-tab-${t.id}`}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono border transition ${
                    active
                      ? 'bg-burgundy text-ivory border-burgundy dark:bg-sigpink dark:text-midnight-950 dark:border-sigpink'
                      : 'bg-white/80 dark:bg-midnight-900/70 text-ink dark:text-pearl border-champagne/40 dark:border-midnight-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {fr ? t.labelFr : t.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* ============================================================
            TAB 1: QUANTITATIVE FINANCE LAB (PHASE 9)
           ============================================================ */}
        {tab === 'quant' && (
          <div data-testid="quant-lab-panel" className="space-y-6">
            {/* Controls + Portfolio Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink dark:text-ivory">
                    {fr ? 'Hypothèses paramétriques' : 'Parametric Assumptions'}
                  </h3>
                  <button
                    type="button"
                    data-testid="inspector-quant-btn"
                    onClick={() => toggleInspector('quant')}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-burgundy dark:text-champagne underline"
                  >
                    <Info className="w-3.5 h-3.5" aria-hidden="true" />
                    Data Inspector
                  </button>
                </div>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono mb-1">
                    <span>{fr ? 'Rendement Actions' : 'Equity Return'}</span>
                    <span>{eqRet.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={15}
                    step={0.5}
                    value={eqRet}
                    onChange={(e) => setEqRet(Number(e.target.value))}
                    className="w-full accent-burgundy"
                  />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono mb-1">
                    <span>{fr ? 'Rendement Obligations' : 'Bond Return'}</span>
                    <span>{bondRet.toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={8}
                    step={0.25}
                    value={bondRet}
                    onChange={(e) => setBondRet(Number(e.target.value))}
                    className="w-full accent-burgundy"
                  />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono mb-1">
                    <span>{fr ? 'Corrélation Actions/Oblig.' : 'Equity/Bond Corr.'}</span>
                    <span>{corrEqBond.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-0.6}
                    max={0.8}
                    step={0.05}
                    value={corrEqBond}
                    onChange={(e) => setCorrEqBond(Number(e.target.value))}
                    className="w-full accent-burgundy"
                  />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono mb-1">
                    <span>{fr ? 'Duration obligataire' : 'Bond Duration'}</span>
                    <span>{bondDuration} {fr ? 'ans' : 'yrs'}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={12}
                    step={1}
                    value={bondDuration}
                    onChange={(e) => setBondDuration(Number(e.target.value))}
                    className="w-full accent-burgundy"
                  />
                </label>
              </div>

              <div className="lg:col-span-8 rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink dark:text-ivory">
                    {fr
                      ? 'Comparaison de 3 portefeuilles (VaR 95%, Expected Shortfall & Sharpe)'
                      : '3-Portfolio Comparison (95% VaR, Expected Shortfall & Sharpe)'}
                  </h3>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-pearl dark:bg-midnight-800 text-burgundy dark:text-champagne">
                    {fr ? 'Modèle paramétrique annuel' : 'Annual parametric model'}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs font-mono">
                    <thead>
                      <tr className="border-b border-champagne/30 text-left text-[11px] text-ink/65 dark:text-pearl/65">
                        <th className="py-2 pr-2">{fr ? 'Profil' : 'Profile'}</th>
                        <th className="py-2 px-2">E[R]</th>
                        <th className="py-2 px-2">σ</th>
                        <th className="py-2 px-2">Sharpe</th>
                        <th className="py-2 px-2">VaR 95%</th>
                        <th className="py-2 pl-2">ES 95%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {portfolioCmp.map((p) => (
                        <tr key={p.id} className="border-b border-champagne/15 dark:border-midnight-800">
                          <td className="py-2.5 pr-2 font-sans font-medium text-ink dark:text-ivory">
                            {fr ? p.nameFr : p.nameEn}
                          </td>
                          <td className="py-2.5 px-2 text-emerald-700 dark:text-emerald-400">
                            {p.expectedReturnPct.toFixed(2)}%
                          </td>
                          <td className="py-2.5 px-2">{p.volatilityPct.toFixed(2)}%</td>
                          <td className="py-2.5 px-2 font-semibold text-burgundy dark:text-champagne">
                            {p.sharpeRatio.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-2 text-rose-700 dark:text-rose-400">
                            -{p.var95AnnualPct.toFixed(2)}%
                          </td>
                          <td className="py-2.5 pl-2 text-rose-700 dark:text-rose-400">
                            -{p.es95AnnualPct.toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Stress Tests */}
                <div className="pt-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-ink/70 dark:text-pearl/70 mb-2">
                    {fr ? 'Stress testing (portefeuille 60/40 · 100 000 MAD)' : 'Stress Testing (60/40 · 100,000 MAD)'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {stressResults.map((s) => (
                      <div
                        key={s.id}
                        className="p-3 rounded-xl bg-pearl/60 dark:bg-midnight-950/70 border border-champagne/30 dark:border-midnight-800"
                      >
                        <div className="text-xs font-medium text-ink dark:text-ivory">
                          {fr ? s.labelFr : s.labelEn}
                        </div>
                        <div className="text-sm font-mono font-bold text-rose-700 dark:text-rose-400 mt-1">
                          {s.portfolioImpactPct.toFixed(2)}% ({s.impactMad.toLocaleString('fr-FR')} MAD)
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Correlation Matrix + Historical Sample Risk Guard */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6 rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5">
                <h3 className="text-sm font-semibold text-ink dark:text-ivory mb-3">
                  {fr
                    ? 'Matrice de corrélation (série synthétique n = 60 ≥ 20)'
                    : 'Correlation Matrix (Synthetic Series n = 60 ≥ 20)'}
                </h3>
                {corrMatrix.valid && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-mono text-center">
                      <thead>
                        <tr>
                          <th className="p-1.5 text-left"></th>
                          {SAMPLE_LABELS.map((l) => (
                            <th key={l} className="p-1.5 text-[11px] text-ink/70 dark:text-pearl/70">
                              {l}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {SAMPLE_LABELS.map((l, i) => (
                          <tr key={l}>
                            <td className="p-1.5 text-left font-medium text-ink dark:text-ivory">{l}</td>
                            {corrMatrix.matrix[i].map((val, j) => (
                              <td
                                key={j}
                                className="p-1.5 rounded"
                                style={{
                                  backgroundColor:
                                    val > 0
                                      ? `rgba(184, 45, 107, ${Math.min(0.35, Math.abs(val) * 0.35)})`
                                      : `rgba(16, 185, 129, ${Math.min(0.35, Math.abs(val) * 0.35)})`,
                                }}
                              >
                                {val.toFixed(2)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-ink dark:text-ivory">
                  {fr ? 'Indicateurs empiriques avec garde-fou statistique' : 'Empirical Risk Metrics with Sample Guard'}
                </h3>
                {sampleRisk.valid && sampleRisk.value && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                    <div className="p-3 rounded-xl bg-pearl/50 dark:bg-midnight-950/60 border border-champagne/25">
                      <div className="text-[10px] text-ink/60 dark:text-pearl/60">Ann. Return</div>
                      <div className="font-bold text-emerald-700 dark:text-emerald-400">
                        {sampleRisk.value.annualizedReturnPct}%
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-pearl/50 dark:bg-midnight-950/60 border border-champagne/25">
                      <div className="text-[10px] text-ink/60 dark:text-pearl/60">Ann. Vol</div>
                      <div className="font-bold">{sampleRisk.value.annualizedVolPct}%</div>
                    </div>
                    <div className="p-3 rounded-xl bg-pearl/50 dark:bg-midnight-950/60 border border-champagne/25">
                      <div className="text-[10px] text-ink/60 dark:text-pearl/60">Sharpe (rf=3%)</div>
                      <div className="font-bold text-burgundy dark:text-champagne">
                        {sampleRisk.value.sharpeRatio}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-pearl/50 dark:bg-midnight-950/60 border border-champagne/25">
                      <div className="text-[10px] text-ink/60 dark:text-pearl/60">Max Drawdown</div>
                      <div className="font-bold text-rose-700 dark:text-rose-400">
                        -{sampleRisk.value.maxDrawdownPct}%
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-pearl/50 dark:bg-midnight-950/60 border border-champagne/25">
                      <div className="text-[10px] text-ink/60 dark:text-pearl/60">VaR 95% (1j)</div>
                      <div className="font-bold text-rose-700 dark:text-rose-400">
                        -{sampleRisk.value.historicalVaR95Pct}%
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-pearl/50 dark:bg-midnight-950/60 border border-champagne/25">
                      <div className="text-[10px] text-ink/60 dark:text-pearl/60">ES / CVaR 95%</div>
                      <div className="font-bold text-rose-700 dark:text-rose-400">
                        -{sampleRisk.value.expectedShortfall95Pct}%
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {inspectorOpen === 'quant' && (
              <div
                data-testid="data-inspector-drawer"
                className="rounded-xl border border-burgundy/40 bg-pearl/80 dark:bg-midnight-900 p-4 text-xs space-y-1.5"
              >
                <div className="font-mono font-bold text-burgundy dark:text-champagne">
                  DATA INSPECTOR · QUANT LAB
                </div>
                <p>
                  <strong>Formules :</strong> σ_p = √(wᵀ Σ w) ; Sharpe = (E[R_p] − r_f) / σ_p ; VaR_95% = max(0, −(μ − 1.64485σ)) ; ES_95% = max(0, −(μ − 2.0627σ)).
                </p>
                <p>
                  <strong>Unités & fréquence :</strong> Rendements annualisés (252 jours ouvrés), r_f = 3,0 %, stress obligataire approximé par −Duration × Δr.
                </p>
                <p>
                  <strong>Limites & sources :</strong> Séries synthétiques pédagogiques (n = 60). Hypothèse de normalité pour la VaR paramétrique ; les queues épaisses réelles peuvent dépasser ces estimations.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 2: ACTUARIAL INTELLIGENCE LAB (PHASE 10)
           ============================================================ */}
        {tab === 'actuarial' && (
          <div data-testid="actuarial-lab-panel" className="space-y-6">
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs text-ink dark:text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>{fr ? ACTUARIAL_DISCLAIMER_FR : ACTUARIAL_DISCLAIMER_EN}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Parameters */}
              <div className="lg:col-span-4 rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink dark:text-ivory">
                    {fr ? 'Paramètres actuariels' : 'Actuarial Parameters'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => toggleInspector('actuarial')}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-burgundy dark:text-champagne underline"
                  >
                    <Info className="w-3.5 h-3.5" aria-hidden="true" />
                    Data Inspector
                  </button>
                </div>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono mb-1">
                    <span>{fr ? 'Nombre d’assurés (N)' : 'Insured Policies (N)'}</span>
                    <span>{policyCount}</span>
                  </div>
                  <input type="range" min={50} max={2000} step={50} value={policyCount} onChange={(e) => setPolicyCount(Number(e.target.value))} className="w-full accent-burgundy" />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono mb-1">
                    <span>{fr ? 'Fréquence Poisson (λ)' : 'Poisson Frequency (λ)'}</span>
                    <span>{freqLambda.toFixed(2)}</span>
                  </div>
                  <input type="range" min={0.04} max={0.35} step={0.01} value={freqLambda} onChange={(e) => setFreqLambda(Number(e.target.value))} className="w-full accent-burgundy" />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono mb-1">
                    <span>{fr ? 'Coût moyen sinistre (MAD)' : 'Mean Severity (MAD)'}</span>
                    <span>{meanSev.toLocaleString('fr-FR')}</span>
                  </div>
                  <input type="range" min={3000} max={30000} step={1000} value={meanSev} onChange={(e) => setMeanSev(Number(e.target.value))} className="w-full accent-burgundy" />
                </label>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono mb-1">
                    <span>{fr ? 'Dispersion sévérité (CV)' : 'Severity CV'}</span>
                    <span>{sevCv.toFixed(2)}</span>
                  </div>
                  <input type="range" min={0.2} max={1.8} step={0.1} value={sevCv} onChange={(e) => setSevCv(Number(e.target.value))} className="w-full accent-burgundy" />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-xs">
                    <span className="font-mono text-[11px]">{fr ? 'Sécurité %' : 'Safety %'}: {safetyPct}%</span>
                    <input type="range" min={5} max={35} step={1} value={safetyPct} onChange={(e) => setSafetyPct(Number(e.target.value))} className="w-full accent-burgundy" />
                  </label>
                  <label className="block text-xs">
                    <span className="font-mono text-[11px]">{fr ? 'Frais %' : 'Expenses %'}: {expensePct}%</span>
                    <input type="range" min={5} max={35} step={1} value={expensePct} onChange={(e) => setExpensePct(Number(e.target.value))} className="w-full accent-burgundy" />
                  </label>
                </div>

                <label className="block text-xs">
                  <div className="flex justify-between font-mono mb-1">
                    <span>{fr ? 'Âge initial (Survie)' : 'Start Age (Survival)'}</span>
                    <span>{startAge} {fr ? 'ans' : 'yrs'}</span>
                  </div>
                  <input type="range" min={20} max={65} step={5} value={startAge} onChange={(e) => setStartAge(Number(e.target.value))} className="w-full accent-burgundy" />
                </label>
              </div>

              {/* Outputs: Premium + Aggregate Loss + Mutualisation + Chain-Ladder + Survival */}
              <div className="lg:col-span-8 space-y-4">
                {/* Pricing & Aggregate Loss KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-white/90 dark:bg-midnight-900 border border-champagne/35">
                    <div className="text-[10px] font-mono uppercase text-ink/60 dark:text-pearl/60">
                      {fr ? 'Prime pure' : 'Pure Premium'}
                    </div>
                    <div className="text-base font-mono font-bold text-burgundy dark:text-champagne mt-0.5">
                      {premium.purePremiumMad.toLocaleString('fr-FR')} MAD
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/90 dark:bg-midnight-900 border border-champagne/35">
                    <div className="text-[10px] font-mono uppercase text-ink/60 dark:text-pearl/60">
                      {fr ? 'Prime commerciale' : 'Commercial Premium'}
                    </div>
                    <div className="text-base font-mono font-bold text-ink dark:text-ivory mt-0.5">
                      {premium.commercialPremiumMad.toLocaleString('fr-FR')} MAD
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/90 dark:bg-midnight-900 border border-champagne/35">
                    <div className="text-[10px] font-mono uppercase text-ink/60 dark:text-pearl/60">
                      {fr ? 'Pertes agrégées VaR 99,5%' : 'Agg. Loss VaR 99.5%'}
                    </div>
                    <div className="text-base font-mono font-bold text-rose-700 dark:text-rose-400 mt-0.5">
                      {(aggLoss.var995Mad / 1000).toFixed(0)} kMAD
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/90 dark:bg-midnight-900 border border-champagne/35">
                    <div className="text-[10px] font-mono uppercase text-ink/60 dark:text-pearl/60">
                      {fr ? 'Espérance vie résiduelle' : 'Remaining Life Exp.'}
                    </div>
                    <div className="text-base font-mono font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {survival.remainingLifeExpectancy} {fr ? 'ans' : 'yrs'}
                    </div>
                  </div>
                </div>

                {/* Mutualisation Table + Chain-Ladder Reserves */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-4">
                    <h4 className="text-xs font-semibold text-ink dark:text-ivory mb-2">
                      {fr ? 'Effet de mutualisation (CV en 1/√N)' : 'Risk Pooling Effect (CV ~ 1/√N)'}
                    </h4>
                    <div className="space-y-1.5 text-xs font-mono">
                      {mutualisation.map((m) => (
                        <div key={m.insuredCount} className="flex items-center justify-between gap-2">
                          <span className="w-20">N = {m.insuredCount.toLocaleString('fr-FR')}</span>
                          <div className="flex-1 h-2 rounded-full bg-pearl dark:bg-midnight-800 overflow-hidden">
                            <div
                              className="h-full bg-burgundy dark:bg-sigpink"
                              style={{ width: `${Math.min(100, m.coeffOfVariationPct)}%` }}
                            />
                          </div>
                          <span className="w-16 text-right">{m.coeffOfVariationPct.toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-4">
                    <h4 className="text-xs font-semibold text-ink dark:text-ivory mb-2">
                      {fr ? 'Provisions pédagogiques Chain-Ladder (kMAD)' : 'Pedagogical Chain-Ladder Reserves (kMAD)'}
                    </h4>
                    <div className="text-xs font-mono space-y-1">
                      <div>
                        {fr ? 'Facteurs de développement :' : 'Dev. factors:'}{' '}
                        {chainLadder.developmentFactors.join(' · ')}
                      </div>
                      <div>{fr ? 'Payé cumulé' : 'Paid to date'}: {chainLadder.totalPaid.toLocaleString('fr-FR')} kMAD</div>
                      <div>{fr ? 'Charge ultime estimée' : 'Est. ultimate'}: {chainLadder.totalUltimate.toLocaleString('fr-FR')} kMAD</div>
                      <div className="font-bold text-burgundy dark:text-champagne">
                        {fr ? 'Provision IBNR totale' : 'Total IBNR Reserve'}: {chainLadder.totalIbnrReserve.toLocaleString('fr-FR')} kMAD
                      </div>
                    </div>
                  </div>
                </div>

                {/* Aggregate Loss Distribution Histogram */}
                <div className="rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h4 className="text-xs font-semibold text-ink dark:text-ivory">
                      {fr
                        ? `Distribution des pertes agrégées S = Σ Xᵢ (${aggLoss.simulations} tirages Poisson–LogNormale)`
                        : `Aggregate Loss Distribution S = Σ Xᵢ (${aggLoss.simulations} Compound Poisson–LogNormal runs)`}
                    </h4>
                    <span className="text-[11px] font-mono text-burgundy dark:text-champagne">
                      TVaR 99% : {(aggLoss.tvar99Mad / 1000).toFixed(0)} kMAD
                    </span>
                  </div>
                  <div className="flex items-end gap-2 h-24 pt-2">
                    {aggLoss.histogram.map((b, i) => {
                      const maxC = Math.max(...aggLoss.histogram.map((x) => x.count), 1);
                      const hPct = Math.max(6, (b.count / maxC) * 100);
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                          <div
                            className="w-full rounded-t bg-burgundy/80 dark:bg-sigpink/80 transition-all"
                            style={{ height: `${hPct}%` }}
                            title={`${b.label} MAD : ${b.count}`}
                          />
                          <span className="text-[10px] font-mono text-ink/65 dark:text-pearl/65">{b.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {inspectorOpen === 'actuarial' && (
              <div className="rounded-xl border border-burgundy/40 bg-pearl/80 dark:bg-midnight-900 p-4 text-xs space-y-1.5">
                <div className="font-mono font-bold text-burgundy dark:text-champagne">
                  DATA INSPECTOR · ACTUARIAL LAB
                </div>
                <p>
                  <strong>Modèles :</strong> Fréquence Poisson(N·λ), Sévérité LogNormale(μ, CV), Prime pure = λ·E[X], Prime commerciale = PrimePure·(1+θ)/(1−f), Survie Gompertz-Makeham μ(x) = A + B·e^(cx), Provisionnement Mack Chain-Ladder 4×4.
                </p>
                <p>
                  <strong>Avertissement :</strong> {fr ? ACTUARIAL_DISCLAIMER_FR : ACTUARIAL_DISCLAIMER_EN}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 3: RISK TIME MACHINE (PHASE 11)
           ============================================================ */}
        {tab === 'timemachine' && (
          <div data-testid="risk-time-machine-panel" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink dark:text-ivory">
                  {fr ? 'Paramètres macroéconomiques' : 'Macroeconomic Shocks'}
                </h3>
                <button
                  type="button"
                  onClick={() => toggleInspector('rtm')}
                  className="inline-flex items-center gap-1 text-[11px] font-mono text-burgundy dark:text-champagne underline"
                >
                  <Info className="w-3.5 h-3.5" aria-hidden="true" />
                  Inspector
                </button>
              </div>

              {[
                { labelFr: 'Choc taux d’intérêt (bps)', labelEn: 'Interest Rate Shock (bps)', val: rateShock, set: setRateShock, min: -200, max: 400, step: 25, fmt: (v: number) => `${v >= 0 ? '+' : ''}${v} bps` },
                { labelFr: 'Inflation annuelle (%)', labelEn: 'Annual Inflation (%)', val: inflationPct, set: setInflationPct, min: 0, max: 10, step: 0.2, fmt: (v: number) => `${v.toFixed(1)}%` },
                { labelFr: 'Multiplicateur volatilité', labelEn: 'Volatility Multiplier', val: volMult, set: setVolMult, min: 0.5, max: 2.5, step: 0.1, fmt: (v: number) => `×${v.toFixed(1)}` },
                { labelFr: 'Glissement corrélations', labelEn: 'Correlation Shift', val: corrShift, set: setCorrShift, min: -0.5, max: 0.5, step: 0.05, fmt: (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}` },
                { labelFr: 'Hypothèse rendement (%)', labelEn: 'Return Shift (%)', val: retShift, set: setRetShift, min: -4, max: 4, step: 0.5, fmt: (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%` },
                { labelFr: 'Choc sectoriel initial (%)', labelEn: 'Initial Sector Shock (%)', val: sectorShock, set: setSectorShock, min: -30, max: 15, step: 2, fmt: (v: number) => `${v >= 0 ? '+' : ''}${v}%` },
                { labelFr: 'Horizon (années)', labelEn: 'Horizon (years)', val: horizonYears, set: setHorizonYears, min: 2, max: 10, step: 1, fmt: (v: number) => `${v} ${fr ? 'ans' : 'yrs'}` },
              ].map((ctrl) => (
                <label key={ctrl.labelEn} className="block text-xs">
                  <div className="flex justify-between font-mono mb-0.5">
                    <span>{fr ? ctrl.labelFr : ctrl.labelEn}</span>
                    <span className="text-burgundy dark:text-champagne">{ctrl.fmt(ctrl.val)}</span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={ctrl.val}
                    onChange={(e) => ctrl.set(Number(e.target.value))}
                    className="w-full accent-burgundy"
                  />
                </label>
              ))}
            </div>

            <div className="lg:col-span-8 rounded-2xl border border-champagne/40 dark:border-midnight-700 bg-white/90 dark:bg-midnight-900/80 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink dark:text-ivory">
                  {fr ? 'Trajectoires comparées (100 000 MAD fictifs)' : 'Comparative Trajectories (100,000 Fictitious MAD)'}
                </h3>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {fr ? 'PROJECTION : Référence' : 'PROJECTION: Baseline'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-burgundy/15 text-burgundy dark:text-ballet">
                    {fr ? 'SIMULATION : Médiane & P10–P90' : 'SIMULATION: Median & P10–P90'}
                  </span>
                </div>
              </div>

              <svg
                viewBox="0 0 320 120"
                className="w-full h-44 rounded-xl bg-pearl/50 dark:bg-midnight-950/70 border border-champagne/25 dark:border-midnight-800"
                role="img"
                aria-label={fr ? 'Graphique Risk Time Machine' : 'Risk Time Machine chart'}
              >
                <polyline fill="none" stroke="#10B981" strokeWidth="1.8" strokeDasharray="4 3" points={rtmPaths.baseline} />
                <polyline fill="none" stroke="#E8C99B" strokeWidth="1.3" strokeOpacity="0.85" points={rtmPaths.p90} />
                <polyline fill="none" stroke="#F43F5E" strokeWidth="1.3" strokeOpacity="0.85" points={rtmPaths.p10} />
                <polyline fill="none" stroke="#B82D6B" strokeWidth="2.4" points={rtmPaths.median} />
              </svg>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                <div className="p-3 rounded-xl bg-pearl/60 dark:bg-midnight-950/60 border border-champagne/25">
                  <div className="text-[10px] text-ink/60 dark:text-pearl/60">{fr ? 'Médiane nominale' : 'Nominal Median'}</div>
                  <div className="font-bold text-ink dark:text-ivory">{rtm.medianTerminalNominal.toLocaleString('fr-FR')} MAD</div>
                </div>
                <div className="p-3 rounded-xl bg-pearl/60 dark:bg-midnight-950/60 border border-champagne/25">
                  <div className="text-[10px] text-ink/60 dark:text-pearl/60">{fr ? 'Médiane réelle (infl.)' : 'Real Median'}</div>
                  <div className="font-bold text-burgundy dark:text-champagne">{rtm.medianTerminalReal.toLocaleString('fr-FR')} MAD</div>
                </div>
                <div className="p-3 rounded-xl bg-pearl/60 dark:bg-midnight-950/60 border border-champagne/25">
                  <div className="text-[10px] text-ink/60 dark:text-pearl/60">P5 / P95</div>
                  <div className="font-bold">{(rtm.p05TerminalNominal / 1000).toFixed(0)}k / {(rtm.p95TerminalNominal / 1000).toFixed(0)}k</div>
                </div>
                <div className="p-3 rounded-xl bg-pearl/60 dark:bg-midnight-950/60 border border-champagne/25">
                  <div className="text-[10px] text-ink/60 dark:text-pearl/60">{fr ? 'Prob. perte nominale' : 'Prob. of Loss'}</div>
                  <div className="font-bold text-rose-700 dark:text-rose-400">{rtm.probOfLossPct}%</div>
                </div>
              </div>

              <p className="text-xs text-ink/70 dark:text-pearl/75">
                <Activity className="inline w-3.5 h-3.5 mr-1 text-burgundy dark:text-champagne" aria-hidden="true" />
                {fr ? rtm.methodologyNoteFr : rtm.methodologyNoteEn}
              </p>

              {inspectorOpen === 'rtm' && (
                <div className="p-3 rounded-xl bg-pearl/80 dark:bg-midnight-950 border border-burgundy/35 text-xs">
                  <strong>Distinction méthodologique :</strong> Projection (ligne verte pointillée = croissance composée déterministe 7,2%/an) ≠ Simulation (trajectoires log-normales Monte-Carlo sous chocs) ≠ Observation historique (non présentée ici).
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 4: EXISTING MARKOWITZ / MONTE CARLO / WACC-DCF LAB
           ============================================================ */}
        {tab === 'classic' && (
          <div className="rounded-2xl border border-champagne/30 dark:border-midnight-700 overflow-hidden">
            <FinancialLab lang={lang} />
          </div>
        )}
      </div>
    </section>
  );
};
