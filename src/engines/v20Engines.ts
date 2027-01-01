/**
 * Pure, deterministic engines for v20 — DR: THE ART OF FINANCIAL INTELLIGENCE
 * 1. Financial Time Machine (GBM with inflation deflator, 6 economic presets)
 * 2. The Market in 90 Seconds (pedagogical risk-return report + equal-weight Buy & Hold benchmark)
 * 3. My Financial Passport (collectible concept cards + localStorage persistence)
 *
 * DISCLAIMER: Strictly pedagogical simulations, NOT financial forecasts or investment advice.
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

function boxMuller(rng: () => number): number {
  const u1 = Math.max(1e-9, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/* ============================================================================
   1. FINANCIAL TIME MACHINE — GBM + INFLATION DEFLATOR + 6 ECONOMIC PRESETS
   ============================================================================ */

export type TimeMachinePresetId =
  | 'stable'
  | 'growth'
  | 'high-inflation'
  | 'recession'
  | 'financial-crisis'
  | 'recovery';

export interface TimeMachineInput {
  initialCapitalMad: number;
  horizonYears: number; // 1..20
  inflationPct: number; // 0..12
  interestRatePct: number; // 0..10
  volatilityPct: number; // 5..40
  growthPct: number; // -6..14
  correlation: number; // -0.6..0.95
  simulations?: number;
  seed?: number;
}

export interface TimeMachinePreset {
  id: TimeMachinePresetId;
  labelFr: string;
  labelEn: string;
  params: Omit<TimeMachineInput, 'initialCapitalMad' | 'simulations' | 'seed'>;
}

export const TIME_MACHINE_PRESETS: TimeMachinePreset[] = [
  {
    id: 'stable',
    labelFr: 'Marché stable',
    labelEn: 'Stable Market',
    params: { horizonYears: 10, inflationPct: 2.2, interestRatePct: 3.0, volatilityPct: 12, growthPct: 6.5, correlation: 0.2 },
  },
  {
    id: 'growth',
    labelFr: 'Croissance économique',
    labelEn: 'Economic Growth',
    params: { horizonYears: 10, inflationPct: 2.8, interestRatePct: 3.5, volatilityPct: 15, growthPct: 10.0, correlation: 0.35 },
  },
  {
    id: 'high-inflation',
    labelFr: 'Inflation élevée',
    labelEn: 'High Inflation',
    params: { horizonYears: 10, inflationPct: 7.5, interestRatePct: 6.5, volatilityPct: 19, growthPct: 5.0, correlation: 0.5 },
  },
  {
    id: 'recession',
    labelFr: 'Récession',
    labelEn: 'Recession',
    params: { horizonYears: 10, inflationPct: 1.5, interestRatePct: 2.0, volatilityPct: 24, growthPct: -1.5, correlation: 0.65 },
  },
  {
    id: 'financial-crisis',
    labelFr: 'Crise financière',
    labelEn: 'Financial Crisis',
    params: { horizonYears: 10, inflationPct: 3.2, interestRatePct: 1.5, volatilityPct: 34, growthPct: -4.0, correlation: 0.85 },
  },
  {
    id: 'recovery',
    labelFr: 'Reprise',
    labelEn: 'Recovery',
    params: { horizonYears: 10, inflationPct: 2.5, interestRatePct: 2.5, volatilityPct: 17, growthPct: 8.8, correlation: 0.25 },
  },
];

export interface TimeMachineResult {
  years: number[];
  nominalP10: number[];
  nominalP50: number[];
  nominalP90: number[];
  realP10: number[];
  realP50: number[];
  realP90: number[];
  terminalNominalMedian: number;
  terminalRealMedian: number;
  purchasingPowerLossPct: number;
  var95RealLossPct: number;
  es95RealLossPct: number;
  effectiveDriftPct: number;
  effectiveVolPct: number;
}

/**
 * Pedagogical Geometric Brownian Motion with macro drift & inflation deflation:
 *   mu_nominal = growth + 0.35 * (interestRate - 3.0%)
 *   sigma_eff  = volatility * (1 + 0.18 * max(0, correlation))
 *   S_nominal(t) = S(t-1) * exp((mu - 0.5 * sigma^2) * dt + sigma * sqrt(dt) * Z)
 *   S_real(t)    = S_nominal(t) / (1 + inflation)^t
 */
export function runFinancialTimeMachine(input: TimeMachineInput): TimeMachineResult {
  const sims = Math.max(80, Math.min(600, input.simulations ?? 240));
  const yearsCount = Math.max(1, Math.min(20, Math.round(input.horizonYears)));
  const rng = createSeededRng(input.seed ?? 202720);

  const muNom = (input.growthPct + 0.35 * (input.interestRatePct - 3.0)) / 100;
  const sigmaEff = Math.max(0.03, (input.volatilityPct / 100) * (1 + 0.18 * Math.max(0, input.correlation)));
  const inf = Math.max(0, input.inflationPct / 100);

  const nomPaths: number[][] = [];
  const realPaths: number[][] = [];

  for (let s = 0; s < sims; s++) {
    const nPath = [input.initialCapitalMad];
    const rPath = [input.initialCapitalMad];
    for (let y = 1; y <= yearsCount; y++) {
      const z = boxMuller(rng);
      const nextNom = nPath[y - 1] * Math.exp(muNom - 0.5 * sigmaEff * sigmaEff + sigmaEff * z);
      const deflator = Math.pow(1 + inf, y);
      nPath.push(Number(nextNom.toFixed(0)));
      rPath.push(Number((nextNom / deflator).toFixed(0)));
    }
    nomPaths.push(nPath);
    realPaths.push(rPath);
  }

  const years = Array.from({ length: yearsCount + 1 }, (_, i) => i);
  const quantileAt = (paths: number[][], yr: number, q: number) => {
    const sorted = paths.map((p) => p[yr]).sort((a, b) => a - b);
    return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(sorted.length * q)))];
  };

  const nominalP10 = years.map((y) => quantileAt(nomPaths, y, 0.1));
  const nominalP50 = years.map((y) => quantileAt(nomPaths, y, 0.5));
  const nominalP90 = years.map((y) => quantileAt(nomPaths, y, 0.9));
  const realP10 = years.map((y) => quantileAt(realPaths, y, 0.1));
  const realP50 = years.map((y) => quantileAt(realPaths, y, 0.5));
  const realP90 = years.map((y) => quantileAt(realPaths, y, 0.9));

  const terminalNominalMedian = nominalP50[yearsCount];
  const terminalRealMedian = realP50[yearsCount];
  const purchasingPowerLossPct =
    terminalNominalMedian > 0
      ? Number((((terminalNominalMedian - terminalRealMedian) / terminalNominalMedian) * 100).toFixed(1))
      : 0;

  const realReturns = realPaths
    .map((p) => ((p[yearsCount] - input.initialCapitalMad) / input.initialCapitalMad) * 100)
    .sort((a, b) => a - b);
  const varIdx = Math.max(0, Math.floor(realReturns.length * 0.05));
  const var95RealLossPct = Number(Math.max(0, -realReturns[varIdx]).toFixed(1));
  const tail = realReturns.slice(0, Math.max(1, varIdx + 1));
  const es95RealLossPct = Number(Math.max(0, -(tail.reduce((a, b) => a + b, 0) / tail.length)).toFixed(1));

  return {
    years,
    nominalP10,
    nominalP50,
    nominalP90,
    realP10,
    realP50,
    realP90,
    terminalNominalMedian,
    terminalRealMedian,
    purchasingPowerLossPct,
    var95RealLossPct,
    es95RealLossPct,
    effectiveDriftPct: Number((muNom * 100).toFixed(2)),
    effectiveVolPct: Number((sigmaEff * 100).toFixed(2)),
  };
}

/* ============================================================================
   2. THE MARKET IN 90 SECONDS — REPORT + EQUAL-WEIGHT BUY & HOLD BENCHMARK
   ============================================================================ */

export interface Market90sReport {
  userReturnPct: number;
  benchmarkReturnPct: number;
  alphaVsBenchmarkPct: number;
  annualizedVolPct: number;
  maxDrawdownPct: number;
  sharpeRatio: number;
  riskControlScore: number; // 0..100 (values risk discipline as much as return)
  verdictFr: string;
  verdictEn: string;
}

export function evaluateMarket90sReport(params: {
  initialCapital: number;
  equityCurve: number[];
  initialPrices: Record<string, number>;
  finalPrices: Record<string, number>;
  distinctAssetsTraded: number;
}): Market90sReport {
  const { initialCapital, equityCurve, initialPrices, finalPrices, distinctAssetsTraded } = params;
  const finalEquity = equityCurve[equityCurve.length - 1] ?? initialCapital;
  const userReturnPct = Number((((finalEquity - initialCapital) / Math.max(1, initialCapital)) * 100).toFixed(2));

  // Equal-weight Buy & Hold benchmark across all simulated universe assets
  const syms = Object.keys(initialPrices);
  const benchAvg =
    syms.length > 0
      ? syms.reduce((s, sym) => s + ((finalPrices[sym] ?? initialPrices[sym]) - initialPrices[sym]) / initialPrices[sym], 0) / syms.length
      : 0;
  const benchmarkReturnPct = Number((benchAvg * 100).toFixed(2));
  const alphaVsBenchmarkPct = Number((userReturnPct - benchmarkReturnPct).toFixed(2));

  // Volatility, Max Drawdown & Sharpe
  const rets: number[] = [];
  let peak = equityCurve[0] ?? initialCapital;
  let maxDd = 0;
  for (let i = 1; i < equityCurve.length; i++) {
    const prev = equityCurve[i - 1];
    const curr = equityCurve[i];
    if (prev > 0) rets.push((curr - prev) / prev);
    if (curr > peak) peak = curr;
    const dd = peak > 0 ? (peak - curr) / peak : 0;
    if (dd > maxDd) maxDd = dd;
  }
  const meanR = rets.reduce((a, b) => a + b, 0) / Math.max(1, rets.length);
  const variance = rets.reduce((acc, r) => acc + (r - meanR) ** 2, 0) / Math.max(1, rets.length - 1);
  const annVolPct = Number((Math.sqrt(Math.max(0, variance)) * Math.sqrt(252) * 100).toFixed(2));
  const maxDrawdownPct = Number((maxDd * 100).toFixed(2));
  const sharpeRatio = annVolPct > 0.01 ? Number(((meanR * 252 - 0.03) / (annVolPct / 100)).toFixed(2)) : 0;

  // Risk-Control Balanced Score (50% risk discipline & diversification + 50% return vs benchmark)
  const ddPoints = Math.max(0, 35 - maxDrawdownPct * 3.5);
  const divPoints = Math.min(20, distinctAssetsTraded * 7);
  const retPoints = Math.max(0, Math.min(45, 25 + userReturnPct * 2.5 + alphaVsBenchmarkPct * 1.5));
  const riskControlScore = Math.round(Math.max(0, Math.min(100, ddPoints + divPoints + retPoints)));

  const verdictFr =
    riskControlScore >= 75
      ? 'Gestion disciplinée : rendement équilibré et drawdown maîtrisé face au benchmark.'
      : riskControlScore >= 50
        ? 'Séance solide : pensez à diversifier sur 2 à 3 secteurs pour lisser le drawdown.'
        : 'Exposition perfectible : en finance, maîtriser la perte maximale compte autant que le gain.';

  const verdictEn =
    riskControlScore >= 75
      ? 'Disciplined session: balanced return and controlled drawdown versus the benchmark.'
      : riskControlScore >= 50
        ? 'Solid session: diversify across 2–3 sectors to smooth drawdowns.'
        : 'Room to improve risk control: limiting maximum drawdown matters as much as return.';

  return {
    userReturnPct,
    benchmarkReturnPct,
    alphaVsBenchmarkPct,
    annualizedVolPct: annVolPct,
    maxDrawdownPct,
    sharpeRatio,
    riskControlScore,
    verdictFr,
    verdictEn,
  };
}

/* ============================================================================
   3. MY FINANCIAL PASSPORT — COLLECTIBLE CONCEPT CARDS (NOT A CERTIFICATION)
   ============================================================================ */

export type PassportCardId =
  | 'market-90s'
  | 'time-machine'
  | 'living-sculpture'
  | 'risk-audit'
  | 'actuarial-pooling'
  | 'project-study';

export interface PassportCardSpec {
  id: PassportCardId;
  titleFr: string;
  titleEn: string;
  conceptFr: string;
  conceptEn: string;
}

export const PASSPORT_CARDS: PassportCardSpec[] = [
  { id: 'market-90s', titleFr: 'Séance 90 Secondes', titleEn: '90-Second Market', conceptFr: 'Diversification & Benchmark', conceptEn: 'Diversification & Benchmark' },
  { id: 'time-machine', titleFr: 'Machine Temporelle', titleEn: 'Time Machine', conceptFr: 'Nominal vs Réel & Inflation', conceptEn: 'Nominal vs Real & Inflation' },
  { id: 'living-sculpture', titleFr: 'Sculpture Vivante', titleEn: 'Living Sculpture', conceptFr: 'Surface de Volatilité 3D', conceptEn: '3D Volatility Surface' },
  { id: 'risk-audit', titleFr: 'Contrôle des Risques', titleEn: 'Risk Mastery', conceptFr: 'Stress Test & Audit Interne', conceptEn: 'Stress Testing & Audit' },
  { id: 'actuarial-pooling', titleFr: 'Actuariat & Mutualisation', titleEn: 'Actuarial Pooling', conceptFr: 'Poisson Composé & Loi des Grands Nombres', conceptEn: 'Compound Poisson & Pooling' },
  { id: 'project-study', titleFr: 'Étude de Cas', titleEn: 'Case Study', conceptFr: 'De la Problématique à l’Impact', conceptEn: 'Problem to Solution' },
];

export interface FinancialPassportState {
  collected: PassportCardId[];
  projectsViewed: string[];
  updatedAt: number;
}

const PASSPORT_KEY = 'dr-financial-passport-v20';

export function createInitialPassport(): FinancialPassportState {
  return { collected: [], projectsViewed: [], updatedAt: Date.now() };
}

export function collectPassportCard(state: FinancialPassportState, cardId: PassportCardId): FinancialPassportState {
  if (state.collected.includes(cardId)) return state;
  return { ...state, collected: [...state.collected, cardId], updatedAt: Date.now() };
}

export function recordPassportProject(state: FinancialPassportState, projectId: string): FinancialPassportState {
  const withProject = state.projectsViewed.includes(projectId)
    ? state
    : { ...state, projectsViewed: [...state.projectsViewed, projectId], updatedAt: Date.now() };
  return collectPassportCard(withProject, 'project-study');
}

export function computePassportSummary(state: FinancialPassportState) {
  const total = PASSPORT_CARDS.length;
  const count = state.collected.length;
  const score = Math.round((count / total) * 100);
  const nextMissing = PASSPORT_CARDS.find((c) => !state.collected.includes(c.id)) ?? null;
  return { count, total, score, nextMissing };
}

export function loadPassport(): FinancialPassportState {
  if (typeof window === 'undefined') return createInitialPassport();
  try {
    const raw = window.localStorage.getItem(PASSPORT_KEY);
    if (!raw) return createInitialPassport();
    const parsed = JSON.parse(raw) as Partial<FinancialPassportState>;
    return {
      collected: Array.isArray(parsed.collected) ? (parsed.collected as PassportCardId[]) : [],
      projectsViewed: Array.isArray(parsed.projectsViewed) ? parsed.projectsViewed : [],
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return createInitialPassport();
  }
}

export function savePassport(state: FinancialPassportState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PASSPORT_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
