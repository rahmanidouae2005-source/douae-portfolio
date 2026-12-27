// Mathematically exact financial calculations for the Financial Interactive Lab.
// All simulations use explicitly labeled pedagogical parameters.

export interface FrontierPoint {
  weightA: number;
  expectedReturn: number;
  volatility: number;
  sharpe: number;
}

/**
 * 2-Asset Markowitz Portfolio Efficient Frontier
 * E[Rp] = w * rA + (1 - w) * rB
 * Var(Rp) = w^2 * sA^2 + (1-w)^2 * sB^2 + 2 * w * (1-w) * rho * sA * sB
 */
export function computeMarkowitzFrontier(params: {
  rA: number; // annual return % (e.g. 9)
  sA: number; // annual volatility % (e.g. 16)
  rB: number; // annual return % (e.g. 4.5)
  sB: number; // annual volatility % (e.g. 6)
  rho: number; // correlation [-0.95, 0.95]
  rf: number; // risk-free rate % (e.g. 3)
  steps?: number;
}): {
  points: FrontierPoint[];
  minVar: FrontierPoint;
  maxSharpe: FrontierPoint;
} {
  const { rA, sA, rB, sB, rho, rf, steps = 50 } = params;
  const points: FrontierPoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const w = i / steps;
    const expectedReturn = w * rA + (1 - w) * rB;
    const variance =
      w * w * sA * sA +
      (1 - w) * (1 - w) * sB * sB +
      2 * w * (1 - w) * rho * sA * sB;
    const volatility = Math.sqrt(Math.max(variance, 1e-8));
    const sharpe = (expectedReturn - rf) / volatility;
    points.push({ weightA: w, expectedReturn, volatility, sharpe });
  }

  let minVar = points[0];
  let maxSharpe = points[0];
  for (const p of points) {
    if (p.volatility < minVar.volatility) minVar = p;
    if (p.sharpe > maxSharpe.sharpe) maxSharpe = p;
  }

  return { points, minVar, maxSharpe };
}

/**
 * Deterministic-seedable Box-Muller normal generator for reproducible yet re-simulatable GBM paths.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface MonteCarloResult {
  paths: number[][]; // sample paths for display
  terminalValues: number[];
  histogram: { binCenter: number; count: number; isTail: boolean }[];
  parametricVaR: number; // positive loss amount
  simulatedVaR: number; // positive loss amount
  simulatedCVaR: number; // positive Expected Shortfall amount
  meanTerminal: number;
  probLoss: number;
}

/**
 * Geometric Brownian Motion Monte-Carlo + Parametric & Empirical VaR / CVaR (Expected Shortfall)
 * S(t+dt) = S(t) * exp((mu - 0.5*sigma^2)*dt + sigma*sqrt(dt)*Z)
 */
export function runMonteCarloVaR(params: {
  initialValue: number; // e.g. 100000
  muPct: number; // annual drift % (e.g. 7)
  sigmaPct: number; // annual volatility % (e.g. 18)
  horizonDays: number; // trading days (e.g. 20, 60, 252)
  confidence: 0.95 | 0.99;
  numSimulations?: number;
  seed?: number;
}): MonteCarloResult {
  const {
    initialValue,
    muPct,
    sigmaPct,
    horizonDays,
    confidence,
    numSimulations = 1200,
    seed = 42,
  } = params;

  const mu = muPct / 100;
  const sigma = sigmaPct / 100;
  const T = horizonDays / 252;
  const steps = Math.min(Math.max(horizonDays, 10), 60);
  const dt = T / steps;
  const driftStep = (mu - 0.5 * sigma * sigma) * dt;
  const volStep = sigma * Math.sqrt(dt);

  const rand = mulberry32(seed);
  const randNormal = () => {
    const u1 = Math.max(rand(), 1e-12);
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  const samplePathCount = 24;
  const paths: number[][] = [];
  const terminalValues: number[] = [];

  for (let s = 0; s < numSimulations; s++) {
    let v = initialValue;
    const storePath = s < samplePathCount;
    const path = storePath ? [v] : [];
    for (let t = 0; t < steps; t++) {
      const z = randNormal();
      v = v * Math.exp(driftStep + volStep * z);
      if (storePath) path.push(v);
    }
    if (storePath) paths.push(path);
    terminalValues.push(v);
  }

  const sorted = [...terminalValues].sort((a, b) => a - b);
  const alpha = 1 - confidence;
  const varIdx = Math.max(0, Math.floor(alpha * sorted.length));
  const quantileVal = sorted[varIdx];
  const simulatedVaR = Math.max(0, initialValue - quantileVal);

  const tailSlice = sorted.slice(0, Math.max(1, varIdx + 1));
  const tailMean = tailSlice.reduce((acc, x) => acc + x, 0) / tailSlice.length;
  const simulatedCVaR = Math.max(0, initialValue - tailMean);

  // Parametric normal VaR on horizon T
  const zAlpha = confidence === 0.99 ? 2.3263 : 1.6449;
  const parametricVaR = Math.max(
    0,
    initialValue * (zAlpha * sigma * Math.sqrt(T) - mu * T)
  );

  const meanTerminal =
    terminalValues.reduce((acc, x) => acc + x, 0) / terminalValues.length;
  const probLoss =
    terminalValues.filter((x) => x < initialValue).length / terminalValues.length;

  // Build 22-bin histogram of terminal values
  const minV = sorted[Math.floor(sorted.length * 0.005)];
  const maxV = sorted[Math.floor(sorted.length * 0.995)];
  const bins = 22;
  const width = Math.max((maxV - minV) / bins, 1);
  const counts = new Array(bins).fill(0);

  for (const val of terminalValues) {
    const idx = Math.min(bins - 1, Math.max(0, Math.floor((val - minV) / width)));
    counts[idx]++;
  }

  const histogram = counts.map((count, i) => {
    const binCenter = minV + (i + 0.5) * width;
    return {
      binCenter,
      count,
      isTail: binCenter <= quantileVal,
    };
  });

  return {
    paths,
    terminalValues,
    histogram,
    parametricVaR,
    simulatedVaR,
    simulatedCVaR,
    meanTerminal,
    probLoss,
  };
}

export interface NpvIrrResult {
  npv: number;
  irr: number | null; // percentage
  paybackYears: number | null;
  profitabilityIndex: number;
  cashFlows: { year: number; cf: number; discountedCf: number; cumulativeDiscounted: number }[];
  sensitivity: { wacc: number; npv: number }[];
}

/**
 * Exact NPV (VAN), Newton-Raphson IRR (TRI), Discounted Payback & WACC Sensitivity
 */
export function computeNpvIrr(params: {
  capex: number; // positive initial investment
  annualCf: number; // annual operating cash flow
  growthPct: number; // annual CF growth %
  years: number; // project horizon (3..12)
  waccPct: number; // discount rate %
}): NpvIrrResult {
  const { capex, annualCf, growthPct, years, waccPct } = params;
  const r = waccPct / 100;
  const g = growthPct / 100;

  const flows: number[] = [-capex];
  for (let t = 1; t <= years; t++) {
    flows.push(annualCf * Math.pow(1 + g, t - 1));
  }

  const npvAt = (rate: number) =>
    flows.reduce((acc, cf, t) => acc + cf / Math.pow(1 + rate, t), 0);

  const npv = npvAt(r);

  // Discounted cash flow table & payback
  const cashFlows: NpvIrrResult['cashFlows'] = [];
  let cumulative = 0;
  let paybackYears: number | null = null;

  for (let t = 0; t <= years; t++) {
    const discountedCf = flows[t] / Math.pow(1 + r, t);
    const prevCum = cumulative;
    cumulative += discountedCf;
    if (t > 0 && paybackYears === null && cumulative >= 0 && discountedCf > 0) {
      paybackYears = t - 1 + Math.abs(prevCum) / discountedCf;
    }
    cashFlows.push({
      year: t,
      cf: flows[t],
      discountedCf,
      cumulativeDiscounted: cumulative,
    });
  }

  // Newton-Raphson IRR
  let irr: number | null = null;
  let guess = 0.12;
  for (let iter = 0; iter < 60; iter++) {
    let f = 0;
    let df = 0;
    for (let t = 0; t <= years; t++) {
      const denom = Math.pow(1 + guess, t);
      f += flows[t] / denom;
      if (t > 0) {
        df -= (t * flows[t]) / (denom * (1 + guess));
      }
    }
    if (Math.abs(f) < 1e-6) {
      irr = guess * 100;
      break;
    }
    if (Math.abs(df) < 1e-10) break;
    const next = guess - f / df;
    if (next <= -0.95 || next > 5) break;
    guess = next;
  }

  // WACC sensitivity curve (2% to 20%)
  const sensitivity: { wacc: number; npv: number }[] = [];
  for (let w = 2; w <= 20; w += 1) {
    sensitivity.push({ wacc: w, npv: npvAt(w / 100) });
  }

  const pvInflows = npv + capex;
  const profitabilityIndex = capex > 0 ? pvInflows / capex : 0;

  return {
    npv,
    irr,
    paybackYears,
    profitabilityIndex,
    cashFlows,
    sensitivity,
  };
}

export interface RiskItem {
  id: string;
  code: string;
  nameFr: string;
  nameEn: string;
  categoryFr: string;
  categoryEn: string;
  inherentProb: number; // 1..5
  inherentImpact: number; // 1..5
  controlEffectiveness: number; // 0..0.75 (reduction factor)
  controlFr: string;
  controlEn: string;
}

export function computeResidualRisk(item: RiskItem): {
  inherentScore: number;
  residualProb: number;
  residualImpact: number;
  residualScore: number;
  level: 'low' | 'medium' | 'high' | 'critical';
} {
  const inherentScore = item.inherentProb * item.inherentImpact;
  const factor = 1 - item.controlEffectiveness;
  const residualProb = Math.max(1, Math.round(item.inherentProb * (0.45 + 0.55 * factor)));
  const residualImpact = Math.max(1, Math.round(item.inherentImpact * (0.65 + 0.35 * factor)));
  const residualScore = residualProb * residualImpact;

  let level: 'low' | 'medium' | 'high' | 'critical' = 'low';
  if (residualScore >= 16) level = 'critical';
  else if (residualScore >= 10) level = 'high';
  else if (residualScore >= 5) level = 'medium';

  return { inherentScore, residualProb, residualImpact, residualScore, level };
}
