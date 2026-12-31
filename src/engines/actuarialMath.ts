/**
 * DR ACTUARIAL INTELLIGENCE LAB ENGINE (v16.0.0)
 * Pure TypeScript pedagogical actuarial models:
 * - Frequency (Poisson) & Severity (LogNormal)
 * - Risk Pooling / Mutualisation (Law of Large Numbers)
 * - Simplified Pure & Commercial Premiums
 * - Pedagogical Chain-Ladder Reserves (IBNR)
 * - Gompertz-Makeham Survival Probabilities
 * - Seeded Aggregate Loss Simulation S = sum(X_i) with VaR/TVaR
 *
 * DISCLAIMER: Strictly pedagogical models. NOT a certified actuarial pricing or Solvency II reserving tool.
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

export const ACTUARIAL_DISCLAIMER_FR =
  'Modèles strictement pédagogiques à visée démonstrative. Ne constitue pas un outil actuariel certifié ni un moteur de tarification ou de provisionnement réglementaire.';
export const ACTUARIAL_DISCLAIMER_EN =
  'Strictly pedagogical demonstration models. Not a certified actuarial pricing or regulatory reserving tool.';

export interface MutualisationPoint {
  insuredCount: number;
  expectedLossPerPolicy: number;
  stdDevPerPolicy: number;
  coeffOfVariationPct: number;
}

/**
 * Demonstrates risk pooling (mutualisation): as N independent policies grow,
 * the volatility of average loss per policy decreases at rate 1/sqrt(N).
 */
export function computeMutualisationCurve(params: {
  claimFrequencyLambda: number; // expected claims per policy per year, e.g. 0.12
  meanSeverityMad: number; // e.g. 12_000 MAD
  severityCv: number; // coefficient of variation of severity, e.g. 0.8
  counts?: number[];
}): MutualisationPoint[] {
  const { claimFrequencyLambda: lam, meanSeverityMad: muX, severityCv: cvX } = params;
  const counts = params.counts ?? [10, 50, 200, 1000, 5000, 20000];
  // Compound Poisson: E[S_1] = lam * muX, Var(S_1) = lam * E[X^2] = lam * muX^2 * (1 + cvX^2)
  const expectedPerPolicy = lam * muX;
  const varPerPolicy = lam * muX * muX * (1 + cvX * cvX);

  return counts.map((n) => {
    const stdPerPolicy = Math.sqrt(varPerPolicy / Math.max(1, n));
    const cvPct = expectedPerPolicy > 0 ? (stdPerPolicy / expectedPerPolicy) * 100 : 0;
    return {
      insuredCount: n,
      expectedLossPerPolicy: Math.round(expectedPerPolicy),
      stdDevPerPolicy: Math.round(stdPerPolicy),
      coeffOfVariationPct: Math.round(cvPct * 100) / 100,
    };
  });
}

export interface PremiumBreakdown {
  purePremiumMad: number;
  safetyLoadingMad: number;
  expenseLoadingMad: number;
  commercialPremiumMad: number;
  lossRatioExpectedPct: number;
}

/**
 * Simplified actuarial pricing:
 * Pure premium = lambda * E[X]
 * Commercial premium = Pure * (1 + safetyLoading) / (1 - expenseRatio)
 */
export function computeSimplifiedPremium(params: {
  claimFrequencyLambda: number;
  meanSeverityMad: number;
  safetyLoadingPct: number; // e.g. 15%
  expenseRatioPct: number; // e.g. 20% (capped < 60%)
}): PremiumBreakdown {
  const pure = Math.max(0, params.claimFrequencyLambda * params.meanSeverityMad);
  const safety = pure * (Math.max(0, params.safetyLoadingPct) / 100);
  const expRatio = Math.min(0.59, Math.max(0, params.expenseRatioPct / 100));
  const commercial = (pure + safety) / (1 - expRatio);
  const expenses = commercial - pure - safety;
  const lossRatio = commercial > 0 ? (pure / commercial) * 100 : 0;

  return {
    purePremiumMad: Math.round(pure),
    safetyLoadingMad: Math.round(safety),
    expenseLoadingMad: Math.round(expenses),
    commercialPremiumMad: Math.round(commercial),
    lossRatioExpectedPct: Math.round(lossRatio * 10) / 10,
  };
}

export interface ChainLadderResult {
  developmentFactors: number[];
  ultimateByYear: number[];
  paidToDateByYear: number[];
  ibnrReserveByYear: number[];
  totalPaid: number;
  totalUltimate: number;
  totalIbnrReserve: number;
}

/**
 * Pedagogical Mack Chain-Ladder reserving on a 4x4 cumulative paid claims triangle.
 * Upper-left values are observed cumulative paid claims; null entries are future development.
 */
export function computeChainLadderReserves(triangle: (number | null)[][]): ChainLadderResult {
  const n = triangle.length;
  const factors: number[] = [];

  for (let col = 0; col < n - 1; col++) {
    let num = 0;
    let den = 0;
    for (let row = 0; row < n - 1 - col; row++) {
      const curr = triangle[row][col];
      const next = triangle[row][col + 1];
      if (curr !== null && next !== null && curr > 0) {
        den += curr;
        num += next;
      }
    }
    factors.push(den > 0 ? Math.round((num / den) * 10000) / 10000 : 1);
  }

  const paidToDateByYear: number[] = [];
  const ultimateByYear: number[] = [];
  const ibnrReserveByYear: number[] = [];

  for (let row = 0; row < n; row++) {
    const lastCol = n - 1 - row;
    const latestPaid = triangle[row][lastCol] ?? 0;
    paidToDateByYear.push(Math.round(latestPaid));
    let proj = latestPaid;
    for (let c = lastCol; c < n - 1; c++) {
      proj *= factors[c];
    }
    const ult = Math.round(proj);
    ultimateByYear.push(ult);
    ibnrReserveByYear.push(Math.max(0, ult - Math.round(latestPaid)));
  }

  const totalPaid = paidToDateByYear.reduce((a, b) => a + b, 0);
  const totalUltimate = ultimateByYear.reduce((a, b) => a + b, 0);
  const totalIbnrReserve = ibnrReserveByYear.reduce((a, b) => a + b, 0);

  return {
    developmentFactors: factors,
    ultimateByYear,
    paidToDateByYear,
    ibnrReserveByYear,
    totalPaid,
    totalUltimate,
    totalIbnrReserve,
  };
}

export interface SurvivalPoint {
  age: number;
  survivalProb: number; // S(x) in 0..1
  annualMortalityQx: number; // q_x in 0..1
}

/**
 * Pedagogical Gompertz-Makeham survival curve from startAge to 100.
 * Force of mortality: mu(x) = A + B * exp(c * x)
 */
export function computeSurvivalCurve(params?: {
  startAge?: number;
  makehamA?: number;
  gompertzB?: number;
  gompertzC?: number;
}): { points: SurvivalPoint[]; remainingLifeExpectancy: number } {
  const startAge = Math.max(0, Math.min(85, Math.round(params?.startAge ?? 25)));
  const A = params?.makehamA ?? 0.0003;
  const B = params?.gompertzB ?? 0.00004;
  const c = params?.gompertzC ?? 0.088;

  const points: SurvivalPoint[] = [];
  let surv = 1.0;
  let remainingYears = 0;

  for (let age = startAge; age <= 100; age++) {
    const mu = A + B * Math.exp(c * age);
    const qx = Math.min(1, 1 - Math.exp(-mu));
    points.push({
      age,
      survivalProb: Math.round(surv * 10000) / 10000,
      annualMortalityQx: Math.round(qx * 100000) / 100000,
    });
    const nextSurv = surv * (1 - qx);
    remainingYears += 0.5 * (surv + nextSurv);
    surv = nextSurv;
  }

  return {
    points,
    remainingLifeExpectancy: Math.round(remainingYears * 10) / 10,
  };
}

export interface AggregateLossResult {
  expectedAggregateLossMad: number;
  simulatedMeanMad: number;
  var95Mad: number;
  var995Mad: number; // Solvency-style 99.5% quantile (pedagogical)
  tvar99Mad: number;
  histogram: { label: string; count: number }[];
  simulations: number;
}

/**
 * Compound Poisson-LogNormal aggregate loss simulation S = sum_{i=1..N} X_i.
 * Uses seeded PRNG for reproducibility.
 */
export function simulateAggregateLoss(params: {
  policyCount: number;
  claimFrequencyLambda: number;
  meanSeverityMad: number;
  severityCv: number;
  simulations?: number;
  seed?: number;
}): AggregateLossResult {
  const rng = createSeededRng(params.seed ?? 42026);
  const sims = Math.max(100, Math.min(1000, params.simulations ?? 500));
  const totalLambda = Math.max(0.1, params.policyCount * params.claimFrequencyLambda);
  const muX = Math.max(100, params.meanSeverityMad);
  const cvX = Math.max(0.1, params.severityCv);

  // LogNormal parameters matching mean muX and CV cvX
  const sigma2 = Math.log(1 + cvX * cvX);
  const sigma = Math.sqrt(sigma2);
  const muLn = Math.log(muX) - 0.5 * sigma2;

  const normal = () => {
    const u1 = Math.max(1e-10, rng());
    const u2 = rng();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };

  // Sample Poisson(totalLambda): exact Knuth for lambda <= 30, normal approx for large lambda
  const samplePoisson = (lam: number): number => {
    if (lam <= 30) {
      const L = Math.exp(-lam);
      let k = 0;
      let p = 1;
      do {
        k++;
        p *= rng();
      } while (p > L);
      return k - 1;
    }
    return Math.max(0, Math.round(lam + Math.sqrt(lam) * normal()));
  };

  const totals: number[] = [];
  for (let s = 0; s < sims; s++) {
    const nClaims = samplePoisson(totalLambda);
    let agg = 0;
    if (nClaims <= 80) {
      for (let i = 0; i < nClaims; i++) {
        agg += Math.exp(muLn + sigma * normal());
      }
    } else {
      // CLT approximation for very large claim counts to keep UI instant & exact in mean/variance
      const meanSum = nClaims * muX;
      const stdSum = Math.sqrt(nClaims) * muX * cvX;
      agg = Math.max(0, meanSum + stdSum * normal());
    }
    totals.push(agg);
  }

  totals.sort((a, b) => a - b);
  const simMean = totals.reduce((a, b) => a + b, 0) / sims;
  const q = (p: number) => totals[Math.min(sims - 1, Math.max(0, Math.floor(p * (sims - 1))))];
  const var95 = q(0.95);
  const var995 = q(0.995);
  const tail99Start = Math.floor(0.99 * sims);
  const tail99 = totals.slice(tail99Start);
  const tvar99 = tail99.reduce((a, b) => a + b, 0) / Math.max(1, tail99.length);

  const minV = totals[0];
  const maxV = totals[sims - 1];
  const bins = 8;
  const step = Math.max(1, (maxV - minV) / bins);
  const histogram = Array.from({ length: bins }, (_, i) => {
    const lo = minV + i * step;
    const hi = i === bins - 1 ? maxV + 1 : lo + step;
    return {
      label: `${Math.round(lo / 1000)}k`,
      count: totals.filter((v) => v >= lo && v < hi).length,
    };
  });

  return {
    expectedAggregateLossMad: Math.round(totalLambda * muX),
    simulatedMeanMad: Math.round(simMean),
    var95Mad: Math.round(var95),
    var995Mad: Math.round(var995),
    tvar99Mad: Math.round(tvar99),
    histogram,
    simulations: sims,
  };
}
