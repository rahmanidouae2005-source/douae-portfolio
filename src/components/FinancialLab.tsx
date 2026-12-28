import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calculator,
  FlaskConical,
  Maximize2,
  Minimize2,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { Lang } from '../data/types';
import {
  computeMarkowitzFrontier,
  computeNpvIrr,
  computeResidualRisk,
  RiskItem,
  runMonteCarloVaR,
} from '../utils/financeMath';

interface FinancialLabProps {
  lang: Lang;
}

type LabTab = 'markowitz' | 'var' | 'npv' | 'risk';

const INITIAL_RISKS: RiskItem[] = [
  {
    id: 'r1',
    code: 'R-01',
    nameFr: 'Écart budgétaire CapEx non détecté',
    nameEn: 'Undetected CapEx Budget Variance',
    categoryFr: 'Contrôle budgétaire',
    categoryEn: 'Budget Control',
    inherentProb: 4,
    inherentImpact: 4,
    controlEffectiveness: 0.55,
    controlFr: 'Revue mensuelle budget vs. réalisé + alertes KPI automatisées',
    controlEn: 'Monthly budget vs. actual review + automated KPI alerts',
  },
  {
    id: 'r2',
    code: 'R-02',
    nameFr: 'Anomalie déclarative fiscale (IS / TVA)',
    nameEn: 'Tax Filing Discrepancy (CIT / VAT)',
    categoryFr: 'Conformité fiscale',
    categoryEn: 'Tax Compliance',
    inherentProb: 3,
    inherentImpact: 5,
    controlEffectiveness: 0.65,
    controlFr: 'Double rapprochement comptable Sage ↔ SIMPL avant échéance',
    controlEn: 'Dual reconciliation Sage ↔ SIMPL prior to filing deadline',
  },
  {
    id: 'r3',
    code: 'R-03',
    nameFr: 'Risque de taux & refinancement projet',
    nameEn: 'Interest Rate & Refinancing Risk',
    categoryFr: 'Ingénierie financière',
    categoryEn: 'Financial Engineering',
    inherentProb: 4,
    inherentImpact: 5,
    controlEffectiveness: 0.45,
    controlFr: 'Tests de sensibilité WACC/DSCR et couverture de taux',
    controlEn: 'WACC/DSCR stress tests and interest-rate hedging',
  },
  {
    id: 'r4',
    code: 'R-04',
    nameFr: 'Sous-provisionnement sinistres Non-Vie',
    nameEn: 'Non-Life Claims Under-Reserving',
    categoryFr: 'Actuariat',
    categoryEn: 'Actuarial',
    inherentProb: 3,
    inherentImpact: 5,
    controlEffectiveness: 0.6,
    controlFr: 'Calibration GLM & revue actuarielle indépendante',
    controlEn: 'GLM calibration & independent actuarial reserve review',
  },
];

export const FinancialLab: React.FC<FinancialLabProps> = ({ lang }) => {
  const [tab, setTab] = useState<LabTab>('markowitz');
  const [fullscreen, setFullscreen] = useState(false);

  // Tab 1: Markowitz state
  const [rA, setRA] = useState(10.5);
  const [sA, setSA] = useState(17);
  const [rB, setRB] = useState(4.5);
  const [sB, setSB] = useState(6);
  const [rho, setRho] = useState(0.2);
  const [rf, setRf] = useState(3.0);

  // Tab 2: VaR & Monte-Carlo state
  const [initialVal, setInitialVal] = useState(100000);
  const [muPct, setMuPct] = useState(7.5);
  const [sigmaPct, setSigmaPct] = useState(18);
  const [horizonDays, setHorizonDays] = useState(60);
  const [confidence, setConfidence] = useState<0.95 | 0.99>(0.95);
  const [seed, setSeed] = useState(42);

  // Tab 3: NPV / IRR state
  const [capex, setCapex] = useState(500000);
  const [annualCf, setAnnualCf] = useState(145000);
  const [growthPct, setGrowthPct] = useState(3);
  const [years, setYears] = useState(6);
  const [waccPct, setWaccPct] = useState(9);

  // Tab 4: Risk Matrix state
  const [risks, setRisks] = useState<RiskItem[]>(INITIAL_RISKS);
  const [selectedRiskId, setSelectedRiskId] = useState<string>('r1');

  const markowitz = useMemo(
    () => computeMarkowitzFrontier({ rA, sA, rB, sB, rho, rf }),
    [rA, sA, rB, sB, rho, rf]
  );

  const mc = useMemo(
    () =>
      tab === 'var'
        ? runMonteCarloVaR({
            initialValue: initialVal,
            muPct,
            sigmaPct,
            horizonDays,
            confidence,
            seed,
          })
        : null,
    [tab, initialVal, muPct, sigmaPct, horizonDays, confidence, seed]
  );

  const npvData = useMemo(
    () => computeNpvIrr({ capex, annualCf, growthPct, years, waccPct }),
    [capex, annualCf, growthPct, years, waccPct]
  );

  const selectedRisk = risks.find((r) => r.id === selectedRiskId) || risks[0];
  const updateSelectedRisk = (patch: Partial<RiskItem>) => {
    setRisks((prev) => prev.map((r) => (r.id === selectedRisk.id ? { ...r, ...patch } : r)));
  };

  const tabs: { id: LabTab; labelFr: string; labelEn: string; icon: React.ReactNode }[] = [
    { id: 'markowitz', labelFr: 'Frontière Efficiente', labelEn: 'Efficient Frontier', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'var', labelFr: 'VaR / CVaR & Monte-Carlo', labelEn: 'VaR / CVaR & Monte-Carlo', icon: <Activity className="w-4 h-4" /> },
    { id: 'npv', labelFr: 'VAN, TRI & Sensibilité', labelEn: 'NPV, IRR & Sensitivity', icon: <Calculator className="w-4 h-4" /> },
    { id: 'risk', labelFr: 'Matrice Risques 5×5', labelEn: '5×5 Risk Matrix', icon: <ShieldAlert className="w-4 h-4" /> },
  ];

  const fmtNum = (n: number) =>
    new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <section
      id="lab"
      className={`py-16 lg:py-24 border-t border-slate-200/70 dark:border-slate-800/70 ${
        fullscreen
          ? 'fixed inset-0 z-50 bg-slate-50 dark:bg-midnight-950 overflow-y-auto py-6'
          : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
                {lang === 'fr' ? '04 · Laboratoire interactif' : '04 · Interactive Laboratory'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                <FlaskConical className="w-3 h-3" />
                {lang === 'fr'
                  ? 'Données pédagogiques simulées'
                  : 'Educational simulated data'}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white mt-1">
              Financial Interactive Lab
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-400 self-start md:self-auto"
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            {fullscreen
              ? lang === 'fr'
                ? 'Quitter plein écran'
                : 'Exit fullscreen'
              : lang === 'fr'
              ? 'Mode plein écran'
              : 'Fullscreen mode'}
          </button>
        </div>

        {/* Lab Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-all ${
                tab === t.id
                  ? 'bg-slate-950 dark:bg-cyan-400 text-white dark:text-midnight-950 border-transparent shadow-md'
                  : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-midnight-900/70 text-slate-700 dark:text-slate-300 hover:border-cyan-400/60'
              }`}
            >
              {t.icon}
              {lang === 'fr' ? t.labelFr : t.labelEn}
            </button>
          ))}
        </div>

        {/* TAB 1: MARKOWITZ EFFICIENT FRONTIER */}
        {tab === 'markowitz' && (
          <div className="bento-card p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-5 space-y-4">
              <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                {lang === 'fr' ? 'Simulateur de Portefeuille & Frontière Efficiente' : 'Portfolio & Efficient Frontier Simulator'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {lang === 'fr'
                  ? 'Modèle moyenne-variance de Markowitz (2 actifs) : ajustez rendements, volatilités et corrélation ρ pour observer l’effet de diversification et le portefeuille tangent (Sharpe maximal).'
                  : '2-asset Markowitz mean-variance model: adjust returns, volatilities, and correlation ρ to observe diversification and the maximum-Sharpe tangency portfolio.'}
              </p>

              <div className="space-y-3 text-xs font-mono">
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Rendement Actif A (Actions)' : 'Asset A Return (Equity)'}</span>
                    <span className="text-cyan-600 dark:text-cyan-300">{rA.toFixed(1)}%</span>
                  </div>
                  <input type="range" min={3} max={18} step={0.5} value={rA} onChange={(e) => setRA(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Volatilité Actif A (σA)' : 'Asset A Volatility (σA)'}</span>
                    <span className="text-cyan-600 dark:text-cyan-300">{sA.toFixed(1)}%</span>
                  </div>
                  <input type="range" min={6} max={32} step={0.5} value={sA} onChange={(e) => setSA(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Rendement Actif B (Obligations)' : 'Asset B Return (Bonds)'}</span>
                    <span className="text-indigo-500 dark:text-indigo-300">{rB.toFixed(1)}%</span>
                  </div>
                  <input type="range" min={1} max={10} step={0.5} value={rB} onChange={(e) => setRB(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Volatilité Actif B (σB)' : 'Asset B Volatility (σB)'}</span>
                    <span className="text-indigo-500 dark:text-indigo-300">{sB.toFixed(1)}%</span>
                  </div>
                  <input type="range" min={2} max={16} step={0.5} value={sB} onChange={(e) => setSB(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Corrélation (ρ)' : 'Correlation (ρ)'}</span>
                    <span className="text-emerald-500">{rho.toFixed(2)}</span>
                  </div>
                  <input type="range" min={-0.9} max={0.9} step={0.05} value={rho} onChange={(e) => setRho(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Taux sans risque (Rf)' : 'Risk-Free Rate (Rf)'}</span>
                    <span>{rf.toFixed(1)}%</span>
                  </div>
                  <input type="range" min={0} max={6} step={0.25} value={rf} onChange={(e) => setRf(+e.target.value)} className="fin-slider w-full" />
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              {/* KPI Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500">MAX SHARPE</div>
                  <div className="font-display text-xl font-bold text-cyan-600 dark:text-cyan-300">
                    {markowitz.maxSharpe.sharpe.toFixed(2)}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    wA = {Math.round(markowitz.maxSharpe.weightA * 100)}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500">
                    {lang === 'fr' ? 'PORT. TANGENT (E[R]/σ)' : 'TANGENCY (E[R]/σ)'}
                  </div>
                  <div className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {markowitz.maxSharpe.expectedReturn.toFixed(1)}% / {markowitz.maxSharpe.volatility.toFixed(1)}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800 col-span-2 sm:col-span-1">
                  <div className="text-[10px] font-mono text-slate-500">MIN VARIANCE (σ)</div>
                  <div className="font-display text-xl font-bold text-indigo-500 dark:text-indigo-300">
                    {markowitz.minVar.volatility.toFixed(1)}%
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    E[R] = {markowitz.minVar.expectedReturn.toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* SVG Frontier Chart */}
              <div className="rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800 p-4">
                {(() => {
                  const W = 520;
                  const H = 250;
                  const pad = 36;
                  const maxVol = Math.max(...markowitz.points.map((p) => p.volatility), 25) * 1.1;
                  const maxRet = Math.max(...markowitz.points.map((p) => p.expectedReturn), 15) * 1.12;
                  const sx = (v: number) => pad + (v / maxVol) * (W - pad * 1.5);
                  const sy = (r: number) => H - pad - (r / maxRet) * (H - pad * 1.6);
                  const pathD = markowitz.points
                    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.volatility).toFixed(1)} ${sy(p.expectedReturn).toFixed(1)}`)
                    .join(' ');
                  return (
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-60">
                      <line x1={pad} y1={H - pad} x2={W - 16} y2={H - pad} stroke="currentColor" className="text-slate-400/50" />
                      <line x1={pad} y1={16} x2={pad} y2={H - pad} stroke="currentColor" className="text-slate-400/50" />
                      {/* Capital Allocation Line */}
                      <line
                        x1={sx(0)}
                        y1={sy(rf)}
                        x2={sx(markowitz.maxSharpe.volatility * 1.25)}
                        y2={sy(rf + (markowitz.maxSharpe.expectedReturn - rf) * 1.25)}
                        stroke="#818CF8"
                        strokeDasharray="4 4"
                        strokeWidth="1.5"
                      />
                      {/* Frontier Curve */}
                      <path d={pathD} fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round" />
                      {/* Min Var dot */}
                      <circle cx={sx(markowitz.minVar.volatility)} cy={sy(markowitz.minVar.expectedReturn)} r="5.5" fill="#818CF8" />
                      {/* Max Sharpe dot */}
                      <circle cx={sx(markowitz.maxSharpe.volatility)} cy={sy(markowitz.maxSharpe.expectedReturn)} r="6.5" fill="#22D3EE" stroke="#050914" strokeWidth="2" />
                      <text x={W - 20} y={H - 10} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                        {lang === 'fr' ? 'Volatilité σ (%)' : 'Volatility σ (%)'}
                      </text>
                      <text x={pad + 6} y={24} className="fill-slate-500 text-[10px] font-mono">
                        E[R] (%)
                      </text>
                    </svg>
                  );
                })()}
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                  σp = √(w²σA² + (1−w)²σB² + 2w(1−w)ρσAσB) · Sharpe = (E[Rp] − Rf) / σp
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MONTE-CARLO & VAR / CVAR */}
        {tab === 'var' && mc && (
          <div className="bento-card p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  VaR / CVaR &amp; Monte-Carlo (GBM)
                </h3>
                <button
                  type="button"
                  onClick={() => setSeed((s) => s + 17)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'Re-simuler' : 'Re-run'}
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {lang === 'fr'
                  ? '1 200 trajectoires par mouvement brownien géométrique (Box-Muller) comparant VaR paramétrique, VaR simulée et Expected Shortfall (CVaR).'
                  : '1,200 Geometric Brownian Motion paths (Box-Muller) comparing Parametric VaR, Simulated VaR, and Expected Shortfall (CVaR).'}
              </p>

              <div className="space-y-3 text-xs font-mono">
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Portefeuille initial' : 'Initial Portfolio'}</span>
                    <span className="text-cyan-600 dark:text-cyan-300">{fmtNum(initialVal)} MAD</span>
                  </div>
                  <input type="range" min={50000} max={1000000} step={25000} value={initialVal} onChange={(e) => setInitialVal(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Rendement annuel (μ)' : 'Annual Drift (μ)'}</span>
                    <span>{muPct.toFixed(1)}%</span>
                  </div>
                  <input type="range" min={-5} max={20} step={0.5} value={muPct} onChange={(e) => setMuPct(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Volatilité annuelle (σ)' : 'Annual Volatility (σ)'}</span>
                    <span>{sigmaPct.toFixed(1)}%</span>
                  </div>
                  <input type="range" min={5} max={45} step={1} value={sigmaPct} onChange={(e) => setSigmaPct(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Horizon (jours de bourse)' : 'Horizon (trading days)'}</span>
                    <span>{horizonDays} j</span>
                  </div>
                  <input type="range" min={10} max={252} step={5} value={horizonDays} onChange={(e) => setHorizonDays(+e.target.value)} className="fin-slider w-full" />
                </label>

                <div className="flex items-center gap-2 pt-1">
                  <span>{lang === 'fr' ? 'Seuil de confiance :' : 'Confidence:'}</span>
                  {([0.95, 0.99] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setConfidence(c)}
                      className={`px-3 py-1 rounded-lg border ${
                        confidence === c
                          ? 'bg-cyan-400 text-midnight-950 border-cyan-400 font-semibold'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {Math.round(c * 100)}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500">VaR SIMULÉE ({Math.round(confidence * 100)}%)</div>
                  <div className="font-display text-lg sm:text-xl font-bold text-rose-500">
                    -{fmtNum(mc.simulatedVaR)}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500">CVaR / ES</div>
                  <div className="font-display text-lg sm:text-xl font-bold text-amber-500">
                    -{fmtNum(mc.simulatedCVaR)}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500">VaR PARAMÉTRIQUE</div>
                  <div className="font-display text-lg sm:text-xl font-bold text-cyan-600 dark:text-cyan-300">
                    -{fmtNum(mc.parametricVaR)}
                  </div>
                </div>
              </div>

              {/* Sample Paths + Terminal Histogram */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[10px] font-mono text-slate-500 mb-2">
                    {lang === 'fr' ? 'TRAJECTOIRES GBM (ÉCHANTILLON)' : 'GBM SAMPLE PATHS'}
                  </div>
                  {(() => {
                    const W = 260;
                    const H = 160;
                    const allVals = mc.paths.flat();
                    const minV = Math.min(...allVals);
                    const maxV = Math.max(...allVals);
                    const span = Math.max(maxV - minV, 1);
                    return (
                      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40">
                        {mc.paths.map((path, idx) => {
                          const d = path
                            .map((v, t) => {
                              const x = (t / (path.length - 1)) * (W - 12) + 6;
                              const y = H - 10 - ((v - minV) / span) * (H - 20);
                              return `${t === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                            })
                            .join(' ');
                          return (
                            <path
                              key={idx}
                              d={d}
                              fill="none"
                              stroke={idx % 3 === 0 ? '#22D3EE' : '#818CF8'}
                              strokeOpacity={0.45}
                              strokeWidth="1.2"
                            />
                          );
                        })}
                      </svg>
                    );
                  })()}
                </div>

                <div className="rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-[10px] font-mono text-slate-500 mb-2">
                    {lang === 'fr' ? 'DISTRIBUTION TERMINALE (QUEUE VaR EN ROUGE)' : 'TERMINAL DISTRIBUTION (VaR TAIL IN RED)'}
                  </div>
                  {(() => {
                    const W = 260;
                    const H = 160;
                    const maxC = Math.max(...mc.histogram.map((b) => b.count), 1);
                    const bw = (W - 16) / mc.histogram.length;
                    return (
                      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40">
                        {mc.histogram.map((b, i) => {
                          const bh = (b.count / maxC) * (H - 20);
                          return (
                            <rect
                              key={i}
                              x={8 + i * bw}
                              y={H - 10 - bh}
                              width={Math.max(bw - 1.5, 2)}
                              height={bh}
                              rx={2}
                              fill={b.isTail ? '#F43F5E' : '#22D3EE'}
                              fillOpacity={b.isTail ? 0.85 : 0.65}
                            />
                          );
                        })}
                      </svg>
                    );
                  })()}
                </div>
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                S(t+Δt) = S(t)·exp((μ − ½σ²)Δt + σ√Δt·Z) · P(perte) = {(mc.probLoss * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: NPV / IRR & WACC SENSITIVITY */}
        {tab === 'npv' && (
          <div className="bento-card p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-5 space-y-4">
              <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                {lang === 'fr' ? 'Simulateur VAN, TRI & Sensibilité WACC' : 'NPV, IRR & WACC Sensitivity Simulator'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {lang === 'fr'
                  ? 'Évaluation de projet d’investissement : calcul exact de la VAN, du TRI par Newton-Raphson, du délai de récupération actualisé et de la sensibilité au coût du capital.'
                  : 'Capital budgeting tool: exact NPV, Newton-Raphson IRR, discounted payback period, and live WACC sensitivity curve.'}
              </p>

              <div className="space-y-3 text-xs font-mono">
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Investissement initial (CapEx)' : 'Initial CapEx'}</span>
                    <span className="text-cyan-600 dark:text-cyan-300">{fmtNum(capex)} MAD</span>
                  </div>
                  <input type="range" min={100000} max={2000000} step={50000} value={capex} onChange={(e) => setCapex(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Cash-flow annuel An 1' : 'Year-1 Operating Cash Flow'}</span>
                    <span>{fmtNum(annualCf)} MAD</span>
                  </div>
                  <input type="range" min={30000} max={500000} step={10000} value={annualCf} onChange={(e) => setAnnualCf(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Croissance annuelle des flux' : 'Annual Cash Flow Growth'}</span>
                    <span>{growthPct}%</span>
                  </div>
                  <input type="range" min={-5} max={12} step={1} value={growthPct} onChange={(e) => setGrowthPct(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Durée du projet (ans)' : 'Project Horizon (years)'}</span>
                    <span>{years} ans</span>
                  </div>
                  <input type="range" min={3} max={12} step={1} value={years} onChange={(e) => setYears(+e.target.value)} className="fin-slider w-full" />
                </label>

                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Taux d’actualisation (WACC)' : 'Discount Rate (WACC)'}</span>
                    <span className="text-indigo-500 dark:text-indigo-300">{waccPct}%</span>
                  </div>
                  <input type="range" min={2} max={20} step={0.5} value={waccPct} onChange={(e) => setWaccPct(+e.target.value)} className="fin-slider w-full" />
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500">VAN (NPV)</div>
                  <div className={`font-display text-lg font-bold ${npvData.npv >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {npvData.npv >= 0 ? '+' : ''}
                    {fmtNum(npvData.npv)}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500">TRI (IRR)</div>
                  <div className="font-display text-lg font-bold text-cyan-600 dark:text-cyan-300">
                    {npvData.irr !== null ? `${npvData.irr.toFixed(1)}%` : 'N/A'}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500">PAYBACK</div>
                  <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {npvData.paybackYears !== null ? `${npvData.paybackYears.toFixed(1)} a` : '> N'}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500">INDICE PROF.</div>
                  <div className="font-display text-lg font-bold text-indigo-500 dark:text-indigo-300">
                    {npvData.profitabilityIndex.toFixed(2)}x
                  </div>
                </div>
              </div>

              {/* Sensitivity Curve */}
              <div className="rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-[10px] font-mono text-slate-500 mb-2">
                  {lang === 'fr' ? 'SENSIBILITÉ DE LA VAN AU WACC (2% → 20%)' : 'NPV SENSITIVITY TO WACC (2% → 20%)'}
                </div>
                {(() => {
                  const W = 520;
                  const H = 220;
                  const pad = 36;
                  const vals = npvData.sensitivity.map((s) => s.npv);
                  const minV = Math.min(...vals, 0);
                  const maxV = Math.max(...vals, 1);
                  const span = Math.max(maxV - minV, 1);
                  const sx = (w: number) => pad + ((w - 2) / 18) * (W - pad * 1.5);
                  const sy = (v: number) => H - pad - ((v - minV) / span) * (H - pad * 1.5);
                  const zeroY = sy(0);
                  const pathD = npvData.sensitivity
                    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${sx(s.wacc).toFixed(1)} ${sy(s.npv).toFixed(1)}`)
                    .join(' ');
                  return (
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-52">
                      <line x1={pad} y1={zeroY} x2={W - 16} y2={zeroY} stroke="#94A3B8" strokeDasharray="4 4" />
                      <path d={pathD} fill="none" stroke="#22D3EE" strokeWidth="3" />
                      <circle cx={sx(waccPct)} cy={sy(npvData.npv)} r="6" fill="#818CF8" stroke="#050914" strokeWidth="2" />
                      <text x={W - 20} y={H - 10} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                        WACC (%)
                      </text>
                      <text x={pad + 4} y={zeroY - 6} className="fill-slate-500 text-[10px] font-mono">
                        VAN = 0
                      </text>
                    </svg>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: 5x5 DYNAMIC RISK & INTERNAL CONTROL MATRIX */}
        {tab === 'risk' && (
          <div className="bento-card p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
            <div className="lg:col-span-5 space-y-4">
              <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                {lang === 'fr' ? 'Matrice Dynamique des Risques (5×5)' : 'Dynamic Risk & Control Matrix (5×5)'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {lang === 'fr'
                  ? 'Sélectionnez un risque métier et ajustez sa probabilité, son impact et l’efficacité du dispositif de contrôle interne pour observer le passage du risque inhérent au risque résiduel.'
                  : 'Select a business risk and tune probability, impact, and internal control effectiveness to observe inherent vs. residual risk migration.'}
              </p>

              <div className="space-y-2">
                {risks.map((r) => {
                  const res = computeResidualRisk(r);
                  const active = r.id === selectedRisk.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRiskId(r.id)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 ${
                        active
                          ? 'border-cyan-400 bg-cyan-500/10'
                          : 'border-slate-200 dark:border-slate-800 hover:border-cyan-400/50'
                      }`}
                    >
                      <div>
                        <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-2">{r.code}</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {lang === 'fr' ? r.nameFr : r.nameEn}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] shrink-0 text-slate-500">
                        {res.inherentScore} → <strong className="text-cyan-500">{res.residualScore}</strong>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Risk Controls */}
              <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-midnight-950/80 border border-slate-200 dark:border-slate-800 space-y-3 text-xs font-mono">
                <div className="text-cyan-600 dark:text-cyan-400 font-semibold">
                  {selectedRisk.code} · {lang === 'fr' ? selectedRisk.controlFr : selectedRisk.controlEn}
                </div>
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Probabilité inhérente (1–5)' : 'Inherent Probability (1–5)'}</span>
                    <span>{selectedRisk.inherentProb}</span>
                  </div>
                  <input type="range" min={1} max={5} step={1} value={selectedRisk.inherentProb} onChange={(e) => updateSelectedRisk({ inherentProb: +e.target.value })} className="fin-slider w-full" />
                </label>
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Impact inhérent (1–5)' : 'Inherent Impact (1–5)'}</span>
                    <span>{selectedRisk.inherentImpact}</span>
                  </div>
                  <input type="range" min={1} max={5} step={1} value={selectedRisk.inherentImpact} onChange={(e) => updateSelectedRisk({ inherentImpact: +e.target.value })} className="fin-slider w-full" />
                </label>
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span>{lang === 'fr' ? 'Efficacité contrôle interne' : 'Control Effectiveness'}</span>
                    <span className="text-emerald-500">{Math.round(selectedRisk.controlEffectiveness * 100)}%</span>
                  </div>
                  <input type="range" min={0} max={0.75} step={0.05} value={selectedRisk.controlEffectiveness} onChange={(e) => updateSelectedRisk({ controlEffectiveness: +e.target.value })} className="fin-slider w-full" />
                </label>
              </div>
            </div>

            {/* 5x5 Heatmap */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-3 flex items-center justify-between">
                <span>{lang === 'fr' ? 'CARTOGRAPHIE RÉSIDUELLE (IMPACT ↑ × PROBABILITÉ →)' : 'RESIDUAL HEATMAP (IMPACT ↑ × PROBABILITY →)'}</span>
                <span>{lang === 'fr' ? 'Score = P × I' : 'Score = P × I'}</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[5, 4, 3, 2, 1].map((impact) =>
                  [1, 2, 3, 4, 5].map((prob) => {
                    const score = impact * prob;
                    const cellBg =
                      score >= 16
                        ? 'bg-rose-500/25 border-rose-500/40'
                        : score >= 10
                        ? 'bg-amber-500/20 border-amber-500/40'
                        : score >= 5
                        ? 'bg-sky-500/15 border-sky-500/30'
                        : 'bg-emerald-500/15 border-emerald-500/30';

                    const itemsHere = risks.filter((r) => {
                      const res = computeResidualRisk(r);
                      return res.residualImpact === impact && res.residualProb === prob;
                    });

                    return (
                      <div
                        key={`${impact}-${prob}`}
                        className={`min-h-[62px] rounded-xl border p-1.5 flex flex-col justify-between ${cellBg}`}
                      >
                        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                          {score}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {itemsHere.map((r) => (
                            <span
                              key={r.id}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                r.id === selectedRisk.id
                                  ? 'bg-cyan-400 text-midnight-950'
                                  : 'bg-slate-900 dark:bg-white text-white dark:text-midnight-950'
                              }`}
                            >
                              {r.code}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
