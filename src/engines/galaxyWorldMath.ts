/**
 * Pure, deterministic financial, quantitative, risk, actuarial, and puzzle math
 * for DR — THE FINANCIAL GALAXY (v18.1.0).
 * All market & dossier figures are explicitly simulated for pedagogical use.
 */
function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SIMULATED_ASSETS = [
  { symbol: 'DRBK', initialPrice: 480 },
  { symbol: 'ATLA', initialPrice: 620 },
  { symbol: 'MRTC', initialPrice: 125 },
  { symbol: 'PNRG', initialPrice: 340 },
  { symbol: 'FINT', initialPrice: 215 },
  { symbol: 'LOGI', initialPrice: 290 },
];

export interface CandlePoint {
  step: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface FictionalIndex {
  id: string;
  name: string;
  value: number;
  changePct: number;
  constituents: string[];
}

export interface MacroShockEvent {
  id: string;
  labelFr: string;
  labelEn: string;
  descriptionFr: string;
  descriptionEn: string;
  sectorImpacts: Record<string, number>;
}

export const MACRO_SHOCK_EVENTS: MacroShockEvent[] = [
  {
    id: 'rate-cut',
    labelFr: 'Baisse de taux (-50 bps)',
    labelEn: 'Rate Cut (-50 bps)',
    descriptionFr: 'Soutien au crédit bancaire, à la FinTech et aux valeurs de croissance (simulé).',
    descriptionEn: 'Boosts bank lending, FinTech and growth names (simulated).',
    sectorImpacts: { Banking: 0.032, FinTech: 0.045, Insurance: 0.015, Telecom: 0.012, Energy: 0.018, Logistics: 0.022 },
  },
  {
    id: 'inflation-spike',
    labelFr: 'Pic inflationniste (+120 bps)',
    labelEn: 'Inflation Spike (+120 bps)',
    descriptionFr: 'Pression sur les marges tech/télécoms ; l’énergie et l’assurance résistent mieux (simulé).',
    descriptionEn: 'Pressures tech/telecom margins; energy and insurance show resilience (simulated).',
    sectorImpacts: { Banking: -0.018, FinTech: -0.042, Insurance: 0.014, Telecom: -0.022, Energy: 0.038, Logistics: -0.016 },
  },
  {
    id: 'port-boom',
    labelFr: 'Expansion portuaire & logistique',
    labelEn: 'Port & Logistics Expansion',
    descriptionFr: 'Forte demande en infrastructures portuaires, transport maritime et financement projet (simulé).',
    descriptionEn: 'Strong demand in port infrastructure, maritime logistics, and project finance (simulated).',
    sectorImpacts: { Banking: 0.025, FinTech: 0.01, Insurance: 0.018, Telecom: 0.008, Energy: 0.024, Logistics: 0.055 },
  },
  {
    id: 'liquidity-crunch',
    labelFr: 'Tension de liquidité',
    labelEn: 'Liquidity Crunch',
    descriptionFr: 'Aversion au risque généralisée et élargissement des spreads (simulé).',
    descriptionEn: 'Broad risk-off wave and spread widening across simulated names.',
    sectorImpacts: { Banking: -0.038, FinTech: -0.052, Insurance: -0.026, Telecom: -0.015, Energy: -0.028, Logistics: -0.031 },
  },
];

export function generateInitialCandles(symbol: string, basePrice: number, count = 20, seed = 1810): CandlePoint[] {
  const rng = createSeededRng(seed + symbol.split('').reduce((a, c) => a + c.charCodeAt(0) * 17, 0));
  const candles: CandlePoint[] = [];
  let prev = basePrice * 0.965;
  for (let i = 0; i < count; i++) {
    const drift = 0.0018;
    const shock = (rng() - 0.485) * 0.036;
    const open = prev;
    const close = Math.max(10, Number((open * (1 + drift + shock)).toFixed(2)));
    const high = Number((Math.max(open, close) * (1 + rng() * 0.015)).toFixed(2));
    const low = Number((Math.min(open, close) * (1 - rng() * 0.015)).toFixed(2));
    const volume = Math.round(1200 + rng() * 3800);
    candles.push({ step: i + 1, open: Number(open.toFixed(2)), high, low, close, volume });
    prev = close;
  }
  return candles;
}

export function stepCandle(prev: CandlePoint, shockPct: number, rng: () => number): CandlePoint {
  const open = prev.close;
  const noise = (rng() - 0.49) * 0.024;
  const close = Math.max(10, Number((open * (1 + noise + shockPct)).toFixed(2)));
  const high = Number((Math.max(open, close) * (1 + rng() * 0.012)).toFixed(2));
  const low = Number((Math.min(open, close) * (1 - rng() * 0.012)).toFixed(2));
  return {
    step: prev.step + 1,
    open,
    high,
    low,
    close,
    volume: Math.round(1400 + rng() * 4200 + Math.abs(shockPct) * 60000),
  };
}

export function computeFictionalIndices(prices: Record<string, number>): FictionalIndex[] {
  const baseBySym = Object.fromEntries(SIMULATED_ASSETS.map((a) => [a.symbol, a.initialPrice]));
  const ratio = (syms: string[]) => {
    const avg = syms.reduce((s, sym) => s + (prices[sym] ?? baseBySym[sym] ?? 100) / (baseBySym[sym] ?? 100), 0) / syms.length;
    return { value: Number((1000 * avg).toFixed(2)), changePct: Number(((avg - 1) * 100).toFixed(2)) };
  };
  const all = SIMULATED_ASSETS.map((a) => a.symbol);
  return [
    { id: 'DRX-6', name: 'DRX-6 Composite (Simulé)', ...ratio(all), constituents: all },
    { id: 'DR-FIN', name: 'DR Finance & Assur (Simulé)', ...ratio(['DRBK', 'ATLA', 'FINT']), constituents: ['DRBK', 'ATLA', 'FINT'] },
    { id: 'DR-INFRA', name: 'DR Infra & Énergie (Simulé)', ...ratio(['LOGI', 'PNRG', 'MRTC']), constituents: ['LOGI', 'PNRG', 'MRTC'] },
  ];
}

export interface PortfolioRiskReturn {
  totalReturnPct: number;
  annualizedVolPct: number;
  sharpeRatio: number;
  maxDrawdownPct: number;
}

export function computePortfolioRiskReturn(equityCurve: number[], riskFreeAnnual = 0.03): PortfolioRiskReturn {
  if (equityCurve.length < 2) {
    return { totalReturnPct: 0, annualizedVolPct: 0, sharpeRatio: 0, maxDrawdownPct: 0 };
  }
  const returns: number[] = [];
  let peak = equityCurve[0];
  let maxDd = 0;
  for (let i = 1; i < equityCurve.length; i++) {
    const prev = equityCurve[i - 1];
    const curr = equityCurve[i];
    if (prev > 0) returns.push((curr - prev) / prev);
    if (curr > peak) peak = curr;
    const dd = peak > 0 ? (peak - curr) / peak : 0;
    if (dd > maxDd) maxDd = dd;
  }
  const totalReturnPct = ((equityCurve[equityCurve.length - 1] - equityCurve[0]) / equityCurve[0]) * 100;
  const meanR = returns.reduce((a, b) => a + b, 0) / Math.max(1, returns.length);
  const variance = returns.reduce((acc, r) => acc + (r - meanR) ** 2, 0) / Math.max(1, returns.length - 1);
  const annVol = Math.sqrt(Math.max(0, variance)) * Math.sqrt(252);
  const annRet = meanR * 252;
  const sharpe = annVol > 1e-6 ? (annRet - riskFreeAnnual) / annVol : 0;
  return {
    totalReturnPct: Number(totalReturnPct.toFixed(2)),
    annualizedVolPct: Number((annVol * 100).toFixed(2)),
    sharpeRatio: Number(sharpe.toFixed(2)),
    maxDrawdownPct: Number((maxDd * 100).toFixed(2)),
  };
}

export interface MonteCarloFanResult {
  steps: number;
  paths: number[][];
  p10: number[];
  p50: number[];
  p90: number[];
  terminalReturns: number[];
  var95Pct: number;
  es95Pct: number;
}

function boxMuller(rng: () => number): number {
  const u1 = Math.max(1e-9, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function generateMonteCarloFan(params: {
  annualReturn: number;
  annualVol: number;
  steps?: number;
  simulations?: number;
  seed?: number;
}): MonteCarloFanResult {
  const steps = params.steps ?? 24;
  const simulations = params.simulations ?? 300;
  const rng = createSeededRng(params.seed ?? 2027);
  const dt = 1 / steps;
  const drift = (params.annualReturn - 0.5 * params.annualVol * params.annualVol) * dt;
  const volStep = params.annualVol * Math.sqrt(dt);

  const allPaths: number[][] = [];
  for (let s = 0; s < simulations; s++) {
    const path = [100];
    for (let t = 1; t <= steps; t++) {
      path.push(Number((path[t - 1] * Math.exp(drift + volStep * boxMuller(rng))).toFixed(2)));
    }
    allPaths.push(path);
  }

  const p10: number[] = [];
  const p50: number[] = [];
  const p90: number[] = [];
  for (let t = 0; t <= steps; t++) {
    const vals = allPaths.map((p) => p[t]).sort((a, b) => a - b);
    p10.push(vals[Math.floor(vals.length * 0.1)]);
    p50.push(vals[Math.floor(vals.length * 0.5)]);
    p90.push(vals[Math.floor(vals.length * 0.9)]);
  }

  const terminalReturns = allPaths.map((p) => ((p[steps] - 100) / 100) * 100).sort((a, b) => a - b);
  const varIdx = Math.max(0, Math.floor(terminalReturns.length * 0.05));
  const var95Pct = Number((-terminalReturns[varIdx]).toFixed(2));
  const tail = terminalReturns.slice(0, Math.max(1, varIdx + 1));
  const es95Pct = Number((-(tail.reduce((a, b) => a + b, 0) / tail.length)).toFixed(2));

  return {
    steps,
    paths: allPaths.slice(0, 18),
    p10,
    p50,
    p90,
    terminalReturns,
    var95Pct: Math.max(0, var95Pct),
    es95Pct: Math.max(0, es95Pct),
  };
}

export interface FrontierPoint {
  weightA: number;
  expectedReturnPct: number;
  volatilityPct: number;
  sharpe: number;
}

export function computeEfficientFrontier(params: {
  retA: number;
  volA: number;
  retB: number;
  volB: number;
  correlation: number;
  riskFreePct?: number;
  points?: number;
}): { frontier: FrontierPoint[]; optimal: FrontierPoint } {
  const rf = params.riskFreePct ?? 3.0;
  const count = params.points ?? 25;
  const rho = Math.max(-0.95, Math.min(0.95, params.correlation));
  const frontier: FrontierPoint[] = [];
  let optimal: FrontierPoint | null = null;

  for (let i = 0; i <= count; i++) {
    const wA = i / count;
    const wB = 1 - wA;
    const expRet = wA * params.retA + wB * params.retB;
    const varP = (wA * params.volA) ** 2 + (wB * params.volB) ** 2 + 2 * wA * wB * params.volA * params.volB * rho;
    const vol = Math.sqrt(Math.max(0.01, varP));
    const sharpe = (expRet - rf) / vol;
    const pt: FrontierPoint = {
      weightA: Number(wA.toFixed(2)),
      expectedReturnPct: Number(expRet.toFixed(2)),
      volatilityPct: Number(vol.toFixed(2)),
      sharpe: Number(sharpe.toFixed(2)),
    };
    frontier.push(pt);
    if (!optimal || pt.sharpe > optimal.sharpe) optimal = pt;
  }

  return { frontier, optimal: optimal! };
}

export interface HistogramBin {
  label: string;
  min: number;
  max: number;
  count: number;
}

export function computeReturnHistogram(values: number[], bins = 18): HistogramBin[] {
  if (!values.length) return [];
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(1e-6, maxVal - minVal);
  const width = span / bins;
  const result: HistogramBin[] = Array.from({ length: bins }, (_, i) => {
    const lo = minVal + i * width;
    const hi = lo + width;
    return { label: lo.toFixed(0) + '%', min: lo, max: hi, count: 0 };
  });
  for (const v of values) {
    const idx = Math.min(bins - 1, Math.max(0, Math.floor((v - minVal) / width)));
    result[idx].count += 1;
  }
  return result;
}

export function computeSensitivityTable(baseReturnPct: number, baseVolPct: number, rfPct = 3.0) {
  return [-2, 0, 2].map((dr) => ({
    returnPct: Number((baseReturnPct + dr).toFixed(1)),
    cells: [-3, 0, 3].map((dv) => {
      const vol = Math.max(3, baseVolPct + dv);
      return { volPct: Number(vol.toFixed(1)), sharpe: Number(((baseReturnPct + dr - rfPct) / vol).toFixed(2)) };
    }),
  }));
}

export function evaluateQuantPuzzle(params: {
  expectedReturnPct: number;
  volatilityPct: number;
  targetReturnPct?: number;
  maxVolPct?: number;
}): { solved: boolean; gapReturn: number; excessVol: number } {
  const target = params.targetReturnPct ?? 8.0;
  const maxVol = params.maxVolPct ?? 13.0;
  const gapReturn = Number(Math.max(0, target - params.expectedReturnPct).toFixed(2));
  const excessVol = Number(Math.max(0, params.volatilityPct - maxVol).toFixed(2));
  return { solved: gapReturn === 0 && excessVol === 0, gapReturn, excessVol };
}

export type RiskLevel = 1 | 2 | 3;

export interface RiskMatrixCard {
  id: string;
  labelFr: string;
  labelEn: string;
  category: string;
  baseProb: RiskLevel;
  baseImpact: RiskLevel;
  stressShiftProb: number;
  stressShiftImpact: number;
}

export const RISK_MATRIX_CARDS: RiskMatrixCard[] = [
  { id: 'r-rate', labelFr: 'Risque de taux (ALM)', labelEn: 'Interest Rate Risk (ALM)', category: 'Marché', baseProb: 2, baseImpact: 3, stressShiftProb: 1, stressShiftImpact: 0 },
  { id: 'r-liq', labelFr: 'Tension de liquidité', labelEn: 'Liquidity Crunch', category: 'Liquidité', baseProb: 1, baseImpact: 3, stressShiftProb: 2, stressShiftImpact: 0 },
  { id: 'r-credit', labelFr: 'Défaut contrepartie', labelEn: 'Counterparty Default', category: 'Crédit', baseProb: 2, baseImpact: 2, stressShiftProb: 1, stressShiftImpact: 1 },
  { id: 'r-ops', labelFr: 'Contrôle interne / fraude', labelEn: 'Internal Control / Fraud', category: 'Opérationnel', baseProb: 2, baseImpact: 2, stressShiftProb: 0, stressShiftImpact: 1 },
  { id: 'r-fx', labelFr: 'Volatilité de change', labelEn: 'FX Volatility', category: 'Marché', baseProb: 3, baseImpact: 2, stressShiftProb: 0, stressShiftImpact: 1 },
  { id: 'r-cat', labelFr: 'Sinistralité climatique', labelEn: 'Climate Claims Surge', category: 'Actuariat', baseProb: 1, baseImpact: 2, stressShiftProb: 1, stressShiftImpact: 1 },
];

export interface CrisisScenario {
  id: string;
  nameFr: string;
  nameEn: string;
  capitalBefore: number;
  capitalAfter: number;
  solvencyBeforePct: number;
  solvencyAfterPct: number;
  lcrBeforePct: number;
  lcrAfterPct: number;
}

export const CRISIS_SCENARIOS: CrisisScenario[] = [
  { id: 'rate-shock', nameFr: 'Choc de taux +250 bps', nameEn: 'Rate Shock +250 bps', capitalBefore: 120, capitalAfter: 103.5, solvencyBeforePct: 168, solvencyAfterPct: 145, lcrBeforePct: 132, lcrAfterPct: 118 },
  { id: 'liquidity-freeze', nameFr: 'Gel de liquidité interbancaire', nameEn: 'Interbank Liquidity Freeze', capitalBefore: 120, capitalAfter: 109.0, solvencyBeforePct: 168, solvencyAfterPct: 152, lcrBeforePct: 132, lcrAfterPct: 96 },
  { id: 'fx-crisis', nameFr: 'Choc de change EUR/MAD +12%', nameEn: 'FX Shock EUR/MAD +12%', capitalBefore: 120, capitalAfter: 111.2, solvencyBeforePct: 168, solvencyAfterPct: 156, lcrBeforePct: 132, lcrAfterPct: 121 },
  { id: 'combined-crisis', nameFr: 'Crise systémique combinée', nameEn: 'Combined Systemic Crisis', capitalBefore: 120, capitalAfter: 92.4, solvencyBeforePct: 168, solvencyAfterPct: 129, lcrBeforePct: 132, lcrAfterPct: 91 },
];

export interface DossierLine {
  id: string;
  textFr: string;
  textEn: string;
  isAnomaly: boolean;
  explanationFr: string;
  explanationEn: string;
}

export interface InvestigationDossier {
  id: string;
  code: string;
  titleFr: string;
  titleEn: string;
  lines: DossierLine[];
}

export const INVESTIGATION_DOSSIERS: InvestigationDossier[] = [
  {
    id: 'dos-1',
    code: 'DOSSIER #A-04 (Fictif)',
    titleFr: 'Journal des paiements fournisseurs',
    titleEn: 'Vendor Payment Ledger',
    lines: [
      { id: 'l-1a', textFr: 'FAC-8812 · Maintenance serveur · 42 500 MAD · Validé 2 signatures', textEn: 'INV-8812 · Server maintenance · 42,500 MAD · 2 signatures verified', isAnomaly: false, explanationFr: 'Conforme aux seuils de contrôle interne.', explanationEn: 'Compliant with dual-control threshold.' },
      { id: 'l-1b', textFr: 'FAC-8819 · Conseil IT · 95 000 MAD · Payé 2 fois le 14/03 et 16/03 (même IBAN)', textEn: 'INV-8819 · IT Advisory · 95,000 MAD · Paid twice on 03/14 & 03/16 (same IBAN)', isAnomaly: true, explanationFr: 'Doublon de paiement non bloqué par le rapprochement bancaire.', explanationEn: 'Duplicate payment missed by bank reconciliation.' },
    ],
  },
  {
    id: 'dos-2',
    code: 'DOSSIER #B-11 (Fictif)',
    titleFr: 'Limites de trading & trésorerie',
    titleEn: 'Trading & Treasury Limits',
    lines: [
      { id: 'l-2a', textFr: 'Position obligataire État · 12 M MAD · Dans limite desk (15 M MAD)', textEn: 'Sovereign bond position · 12M MAD · Within desk limit (15M MAD)', isAnomaly: false, explanationFr: 'Exposition conforme à la limite autorisée.', explanationEn: 'Exposure within authorized desk limit.' },
      { id: 'l-2b', textFr: 'Dépassement VaR desk actions (+38%) validé par le trader lui-même sans Risk Officer', textEn: 'Equity desk VaR breach (+38%) self-approved by trader without Risk Officer', isAnomaly: true, explanationFr: 'Rupture de séparation des tâches (Front Office vs Risk).', explanationEn: 'Segregation of duties breach (Front Office vs Risk).' },
    ],
  },
  {
    id: 'dos-3',
    code: 'DOSSIER #C-27 (Fictif)',
    titleFr: 'Couverture de change import',
    titleEn: 'Import FX Hedging File',
    lines: [
      { id: 'l-3a', textFr: 'Contrat à terme EUR/MAD · 1,2 M EUR · Maturité alignée sur facture', textEn: 'EUR/MAD forward · €1.2M · Maturity aligned with invoice', isAnomaly: false, explanationFr: 'Couverture adossée à un flux commercial réel.', explanationEn: 'Hedge properly matched to underlying commercial cash flow.' },
      { id: 'l-3b', textFr: 'Option spéculative vendue à découvert sans couverture (perte potentielle non plafonnée)', textEn: 'Uncovered naked short option sold (uncapped downside risk)', isAnomaly: true, explanationFr: 'Hors politique de trésorerie : exposition asymétrique non autorisée.', explanationEn: 'Outside treasury policy: unauthorized asymmetric tail risk.' },
    ],
  },
];

export function evaluateInvestigationVerdict(flaggedIds: string[]): {
  foundAnomalies: number;
  falsePositives: number;
  totalAnomalies: number;
  solved: boolean;
} {
  const allLines = INVESTIGATION_DOSSIERS.flatMap((d) => d.lines);
  const anomalyIds = new Set(allLines.filter((l) => l.isAnomaly).map((l) => l.id));
  let foundAnomalies = 0;
  let falsePositives = 0;
  for (const id of new Set(flaggedIds)) {
    if (anomalyIds.has(id)) foundAnomalies++;
    else falsePositives++;
  }
  return {
    foundAnomalies,
    falsePositives,
    totalAnomalies: anomalyIds.size,
    solved: foundAnomalies === anomalyIds.size && falsePositives === 0,
  };
}

export function computePoissonPmf(lambda: number, maxK = 12): { k: number; prob: number }[] {
  const out: { k: number; prob: number }[] = [];
  let fact = 1;
  for (let k = 0; k <= maxK; k++) {
    if (k > 0) fact *= k;
    const prob = (Math.exp(-lambda) * Math.pow(lambda, k)) / fact;
    out.push({ k, prob: Number(prob.toFixed(4)) });
  }
  return out;
}

export function computeSeverityCurve(meanSeverity: number, cvSeverity = 0.65, bins = 12): { x: number; density: number }[] {
  const sigma2 = Math.log(1 + cvSeverity * cvSeverity);
  const sigma = Math.sqrt(sigma2);
  const mu = Math.log(Math.max(100, meanSeverity)) - 0.5 * sigma2;
  const maxX = meanSeverity * 3.0;
  const step = maxX / bins;
  const out: { x: number; density: number }[] = [];
  for (let i = 1; i <= bins; i++) {
    const x = i * step;
    const pdf = (1 / (x * sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-((Math.log(x) - mu) ** 2) / (2 * sigma2));
    out.push({ x: Math.round(x), density: Number((pdf * step).toFixed(4)) });
  }
  return out;
}

export function evaluatePoolingPuzzle(params: {
  poolSize: number;
  singlePolicyCv: number;
  thresholdPct?: number;
}): { cvPct: number; solved: boolean } {
  const threshold = params.thresholdPct ?? 10.0;
  const cvPct = Number(((params.singlePolicyCv / Math.sqrt(Math.max(1, params.poolSize))) * 100).toFixed(2));
  return { cvPct, solved: cvPct < threshold };
}
