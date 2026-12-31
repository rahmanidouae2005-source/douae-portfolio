/**
 * DR QUANTITATIVE FINANCE & RISK TIME MACHINE ENGINE (v16.0.0)
 * Pure TypeScript, deterministic seeded simulations, documented formulas & sample-size guards.
 *
 * Units: decimal returns unless suffixed with Pct (percentage points).
 * Frequency: annualized using 252 trading days or 12 monthly periods as explicitly stated.
 */

function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MIN_STATISTICAL_SAMPLE = 20;

export interface SampleGuardResult<T> {
  valid: boolean;
  sampleSize: number;
  minRequired: number;
  warningFr?: string;
  warningEn?: string;
  value: T | null;
}

export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function sampleStdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  const variance = values.reduce((acc, v) => acc + (v - m) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

/**
 * Pearson correlation coefficient with minimum sample guard.
 */
export function pearsonCorrelation(x: number[], y: number[]): SampleGuardResult<number> {
  const n = Math.min(x.length, y.length);
  if (n < MIN_STATISTICAL_SAMPLE) {
    return {
      valid: false,
      sampleSize: n,
      minRequired: MIN_STATISTICAL_SAMPLE,
      warningFr: `Échantillon insuffisant (n=${n} < ${MIN_STATISTICAL_SAMPLE}) : corrélation non significative.`,
      warningEn: `Insufficient sample (n=${n} < ${MIN_STATISTICAL_SAMPLE}): correlation not statistically meaningful.`,
      value: null,
    };
  }
  const mx = mean(x.slice(0, n));
  const my = mean(y.slice(0, n));
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    const vx = x[i] - mx;
    const vy = y[i] - my;
    num += vx * vy;
    dx += vx * vx;
    dy += vy * vy;
  }
  const denom = Math.sqrt(dx * dy);
  const corr = denom > 0 ? Math.max(-1, Math.min(1, num / denom)) : 0;
  return { valid: true, sampleSize: n, minRequired: MIN_STATISTICAL_SAMPLE, value: Math.round(corr * 10000) / 10000 };
}

/**
 * Computes an N x N correlation matrix from asset return series.
 */
export function computeCorrelationMatrix(
  labels: string[],
  series: number[][]
): { valid: boolean; matrix: number[][]; warningFr?: string; warningEn?: string } {
  const nAssets = labels.length;
  const minLen = Math.min(...series.map((s) => s.length));
  if (minLen < MIN_STATISTICAL_SAMPLE) {
    return {
      valid: false,
      matrix: [],
      warningFr: `Échantillon insuffisant (${minLen} obs. < ${MIN_STATISTICAL_SAMPLE}) pour une matrice de corrélation fiable.`,
      warningEn: `Insufficient sample (${minLen} obs. < ${MIN_STATISTICAL_SAMPLE}) for a reliable correlation matrix.`,
    };
  }
  const matrix: number[][] = Array.from({ length: nAssets }, () => Array(nAssets).fill(0));
  for (let i = 0; i < nAssets; i++) {
    matrix[i][i] = 1;
    for (let j = i + 1; j < nAssets; j++) {
      const c = pearsonCorrelation(series[i], series[j]).value ?? 0;
      matrix[i][j] = c;
      matrix[j][i] = c;
    }
  }
  return { valid: true, matrix };
}

export interface RiskMetricsReport {
  annualizedReturnPct: number;
  annualizedVolPct: number;
  sharpeRatio: number;
  maxDrawdownPct: number;
  historicalVaR95Pct: number; // positive loss magnitude in %
  expectedShortfall95Pct: number; // positive tail loss magnitude in %
  sampleSize: number;
  periodsPerYear: number;
}

/**
 * Computes annualized return, volatility, Sharpe ratio, Max Drawdown,
 * Historical VaR(95%) and Expected Shortfall / CVaR(95%) with sample guard.
 */
export function computeRiskMetrics(
  periodicReturns: number[],
  riskFreeAnnual = 0.03,
  periodsPerYear = 252
): SampleGuardResult<RiskMetricsReport> {
  const n = periodicReturns.length;
  if (n < MIN_STATISTICAL_SAMPLE) {
    return {
      valid: false,
      sampleSize: n,
      minRequired: MIN_STATISTICAL_SAMPLE,
      warningFr: `Échantillon insuffisant (n=${n} < ${MIN_STATISTICAL_SAMPLE}) : VaR, ES et Sharpe masqués pour éviter un biais statistique.`,
      warningEn: `Insufficient sample (n=${n} < ${MIN_STATISTICAL_SAMPLE}): VaR, ES, and Sharpe withheld to avoid statistical noise.`,
      value: null,
    };
  }

  const m = mean(periodicReturns);
  const sd = sampleStdDev(periodicReturns);
  const annReturn = m * periodsPerYear;
  const annVol = sd * Math.sqrt(periodsPerYear);
  const sharpe = annVol > 1e-9 ? (annReturn - riskFreeAnnual) / annVol : 0;

  // Max Drawdown on compounded wealth index
  let wealth = 1;
  let peak = 1;
  let maxDd = 0;
  for (const r of periodicReturns) {
    wealth *= 1 + r;
    if (wealth > peak) peak = wealth;
    const dd = peak > 0 ? (peak - wealth) / peak : 0;
    if (dd > maxDd) maxDd = dd;
  }

  // Historical VaR(95%) and Expected Shortfall (CVaR 95%)
  const sorted = [...periodicReturns].sort((a, b) => a - b);
  const varIdx = Math.max(0, Math.floor(0.05 * n) - 1);
  const varReturn = sorted[varIdx];
  const tailSlice = sorted.slice(0, Math.max(1, varIdx + 1));
  const esReturn = mean(tailSlice);

  return {
    valid: true,
    sampleSize: n,
    minRequired: MIN_STATISTICAL_SAMPLE,
    value: {
      annualizedReturnPct: Math.round(annReturn * 10000) / 100,
      annualizedVolPct: Math.round(annVol * 10000) / 100,
      sharpeRatio: Math.round(sharpe * 1000) / 1000,
      maxDrawdownPct: Math.round(maxDd * 10000) / 100,
      historicalVaR95Pct: Math.round(Math.max(0, -varReturn) * 10000) / 100,
      expectedShortfall95Pct: Math.round(Math.max(0, -esReturn) * 10000) / 100,
      sampleSize: n,
      periodsPerYear,
    },
  };
}

export interface PortfolioComparisonItem {
  id: string;
  nameFr: string;
  nameEn: string;
  weights: number[]; // sums to 1
  expectedReturnPct: number;
  volatilityPct: number;
  sharpeRatio: number;
  var95AnnualPct: number;
  es95AnnualPct: number;
}

/**
 * Compares 3 canonical allocations (Defensive, Balanced, Growth) using a 3-asset
 * covariance matrix (Equities, Bonds, Cash/Money Market).
 */
export function comparePortfolios(params: {
  expectedReturns: [number, number, number]; // decimals e.g. [0.095, 0.045, 0.03]
  volatilities: [number, number, number]; // decimals e.g. [0.17, 0.06, 0.01]
  corrEqBond: number; // -0.9..0.9
  riskFreeRate: number;
}): PortfolioComparisonItem[] {
  const { expectedReturns: mu, volatilities: sig, corrEqBond, riskFreeRate } = params;
  const corr: number[][] = [
    [1, corrEqBond, 0.05],
    [corrEqBond, 1, 0.15],
    [0.05, 0.15, 1],
  ];

  const allocations: { id: string; nameFr: string; nameEn: string; weights: [number, number, number] }[] = [
    { id: 'defensive', nameFr: 'Prudent (25/55/20)', nameEn: 'Defensive (25/55/20)', weights: [0.25, 0.55, 0.2] },
    { id: 'balanced', nameFr: 'Équilibré (55/35/10)', nameEn: 'Balanced (55/35/10)', weights: [0.55, 0.35, 0.1] },
    { id: 'growth', nameFr: 'Dynamique (80/15/5)', nameEn: 'Growth (80/15/5)', weights: [0.8, 0.15, 0.05] },
  ];

  return allocations.map((a) => {
    const w = a.weights;
    const ret = w[0] * mu[0] + w[1] * mu[1] + w[2] * mu[2];
    let variance = 0;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        variance += w[i] * w[j] * sig[i] * sig[j] * corr[i][j];
      }
    }
    const vol = Math.sqrt(Math.max(0, variance));
    const sharpe = vol > 1e-9 ? (ret - riskFreeRate) / vol : 0;
    // Parametric normal 95% VaR (z = 1.64485) and ES (phi(z)/0.05 = 2.0627)
    const var95 = Math.max(0, -(ret - 1.64485 * vol));
    const es95 = Math.max(0, -(ret - 2.0627 * vol));
    return {
      id: a.id,
      nameFr: a.nameFr,
      nameEn: a.nameEn,
      weights: w,
      expectedReturnPct: Math.round(ret * 10000) / 100,
      volatilityPct: Math.round(vol * 10000) / 100,
      sharpeRatio: Math.round(sharpe * 100) / 100,
      var95AnnualPct: Math.round(var95 * 10000) / 100,
      es95AnnualPct: Math.round(es95 * 10000) / 100,
    };
  });
}

export interface StressScenarioResult {
  id: string;
  labelFr: string;
  labelEn: string;
  equityShockPct: number;
  bondShockPct: number;
  portfolioImpactPct: number;
  impactMad: number;
}

export function runStressTests(params: {
  portfolioValueMad: number;
  equityWeight: number;
  bondWeight: number;
  bondDurationYears: number;
}): StressScenarioResult[] {
  const { portfolioValueMad, equityWeight, bondWeight, bondDurationYears } = params;
  const scenarios = [
    { id: 'rate200', labelFr: 'Hausse taux +200 bps', labelEn: 'Rate shock +200 bps', eq: -0.09, rateBps: 200 },
    { id: 'stagflation', labelFr: 'Stagflation sévère', labelEn: 'Severe stagflation', eq: -0.18, rateBps: 150 },
    { id: 'crash', labelFr: 'Krach actions (-30%)', labelEn: 'Equity crash (-30%)', eq: -0.3, rateBps: -75 },
    { id: 'liquidity', labelFr: 'Stress liquidité crédit', labelEn: 'Credit liquidity stress', eq: -0.15, rateBps: 100 },
  ];

  return scenarios.map((s) => {
    const bondShock = -(bondDurationYears * (s.rateBps / 10000));
    const impact = equityWeight * s.eq + bondWeight * bondShock;
    return {
      id: s.id,
      labelFr: s.labelFr,
      labelEn: s.labelEn,
      equityShockPct: Math.round(s.eq * 1000) / 10,
      bondShockPct: Math.round(bondShock * 1000) / 10,
      portfolioImpactPct: Math.round(impact * 10000) / 100,
      impactMad: Math.round(portfolioValueMad * impact),
    };
  });
}

// ============================================================================
// PHASE 11 — RISK TIME MACHINE (Macro & Portfolio Simulation Engine)
// ============================================================================

export interface RiskTimeMachineInput {
  initialCapitalMad: number;
  horizonYears: number; // 1..10
  interestRateShockBps: number; // -200 .. +400
  inflationPct: number; // 0 .. 10
  volatilityMultiplier: number; // 0.5 .. 2.5
  correlationShift: number; // -0.5 .. +0.5
  expectedReturnShiftPct: number; // -5 .. +5
  sectorShockPct: number; // -35 .. +20
  seed?: number;
}

export interface RiskTimeMachineResult {
  horizonYears: number;
  baselinePath: number[]; // length = horizonYears + 1 (Projection)
  shockedMedianPath: number[]; // length = horizonYears + 1 (Simulation)
  shockedP10Path: number[];
  shockedP90Path: number[];
  terminalDistribution: { bucketLabel: string; count: number; minVal: number; maxVal: number }[];
  medianTerminalNominal: number;
  medianTerminalReal: number; // deflated by inflation
  p05TerminalNominal: number;
  p95TerminalNominal: number;
  probOfLossPct: number;
  methodologyNoteFr: string;
  methodologyNoteEn: string;
}

export function runRiskTimeMachine(input: RiskTimeMachineInput): RiskTimeMachineResult {
  const rng = createSeededRng(input.seed ?? 16002026);
  const years = Math.max(1, Math.min(10, Math.round(input.horizonYears)));
  const nSims = 400;

  // Base balanced 60/40 portfolio assumptions (pedagogical)
  const baseMu = 0.072;
  const baseVol = 0.115;

  // Apply macro shocks transparently:
  // Duration effect (~-2.4% per +100 bps rate shock on 40% bonds with 6y duration)
  const rateEffect = -0.024 * (input.interestRateShockBps / 100);
  const corrVolEffect = 1 + Math.max(-0.25, Math.min(0.45, input.correlationShift * 0.45));
  const shockedMu = baseMu + input.expectedReturnShiftPct / 100 + rateEffect * 0.25;
  const shockedVol = Math.max(0.03, baseVol * input.volatilityMultiplier * corrVolEffect);
  const instantShockFactor = Math.max(0.5, 1 + (input.sectorShockPct / 100) * 0.6 + rateEffect * 0.5);

  const baselinePath: number[] = [];
  for (let y = 0; y <= years; y++) {
    baselinePath.push(Math.round(input.initialCapitalMad * Math.pow(1 + baseMu, y)));
  }

  const pathsByYear: number[][] = Array.from({ length: years + 1 }, () => []);
  const terminals: number[] = [];

  for (let s = 0; s < nSims; s++) {
    let val = input.initialCapitalMad * instantShockFactor;
    pathsByYear[0].push(val);
    for (let y = 1; y <= years; y++) {
      const u1 = Math.max(1e-10, rng());
      const u2 = rng();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const drift = shockedMu - 0.5 * shockedVol * shockedVol;
      val = val * Math.exp(drift + shockedVol * z);
      pathsByYear[y].push(val);
    }
    terminals.push(val);
  }

  const percentile = (arr: number[], p: number): number => {
    const sorted = [...arr].sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))));
    return sorted[idx];
  };

  const shockedMedianPath = pathsByYear.map((col) => Math.round(percentile(col, 0.5)));
  const shockedP10Path = pathsByYear.map((col) => Math.round(percentile(col, 0.1)));
  const shockedP90Path = pathsByYear.map((col) => Math.round(percentile(col, 0.9)));

  const medianTerminalNominal = shockedMedianPath[years];
  const inflFactor = Math.pow(1 + input.inflationPct / 100, years);
  const medianTerminalReal = Math.round(medianTerminalNominal / inflFactor);
  const p05TerminalNominal = Math.round(percentile(terminals, 0.05));
  const p95TerminalNominal = Math.round(percentile(terminals, 0.95));
  const losses = terminals.filter((v) => v < input.initialCapitalMad).length;
  const probOfLossPct = Math.round((losses / nSims) * 1000) / 10;

  // Build 8-bin histogram of terminal distribution
  const minT = Math.min(...terminals);
  const maxT = Math.max(...terminals);
  const bins = 8;
  const step = Math.max(1, (maxT - minT) / bins);
  const terminalDistribution = Array.from({ length: bins }, (_, i) => {
    const lo = minT + i * step;
    const hi = i === bins - 1 ? maxT + 1 : lo + step;
    const count = terminals.filter((v) => v >= lo && v < hi).length;
    return {
      bucketLabel: `${Math.round(lo / 1000)}k–${Math.round(hi / 1000)}k`,
      count,
      minVal: Math.round(lo),
      maxVal: Math.round(hi),
    };
  });

  return {
    horizonYears: years,
    baselinePath,
    shockedMedianPath,
    shockedP10Path,
    shockedP90Path,
    terminalDistribution,
    medianTerminalNominal,
    medianTerminalReal,
    p05TerminalNominal,
    p95TerminalNominal,
    probOfLossPct,
    methodologyNoteFr:
      'Simulation Monte-Carlo log-normale (400 trajectoires, graine fixe) sur portefeuille équilibré fictif 60/40. Courbe de référence = projection déterministe ; enveloppe P10–P90 = simulation stochastique (aucune observation historique garantie).',
    methodologyNoteEn:
      'Log-normal Monte Carlo simulation (400 paths, fixed seed) on a fictitious 60/40 balanced portfolio. Baseline = deterministic projection; P10–P90 band = stochastic simulation (not historical observation).',
  };
}
