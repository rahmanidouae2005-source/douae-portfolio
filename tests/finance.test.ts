import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMarkowitzFrontier,
  runMonteCarloVaR,
  computeNpvIrr,
  computeResidualRisk,
} from '../src/utils/financeMath.ts';
import {
  computeIpoEventStudy,
  computeTmsaStressTest,
  computeInvestmentFinancingNpv,
  computeWorkingCapitalSensitivity,
} from '../src/utils/projectSandboxMath.ts';

test('IPO Event Study CAR[-2,+2] equals exact sum of 5 daily abnormal returns (audit p. 15 worked check)', () => {
  // Worked example from audit p. 15:
  // beta = 1.0, Rf = 0, Rm = 0.20% each day -> E[Ri] = 0.20% each day
  // Observed: -2: 0.40%, -1: 0.10%, 0: 1.20%, +1: -0.10%, +2: 0.20%
  // AR: +0.20%, -0.10%, +1.00%, -0.30%, 0.00% -> CAR = +0.80% (NOT 1.00% * 3.2 = 3.20%)
  const res = computeIpoEventStudy({
    beta: 1.0,
    riskFreeDailyPct: 0,
    eventDayMarketReturnPct: 0.20,
    eventDayObservedReturnPct: 1.20,
  });

  assert.equal(res.days.length, 5);
  assert.ok(Math.abs(res.eventDayArPct - 1.0) < 1e-6, `Expected eventDayArPct 1.0, got ${res.eventDayArPct}`);
  assert.ok(Math.abs(res.carPct - 0.8) < 1e-6, `Expected CAR 0.80%, got ${res.carPct}`);

  const manualSum = res.days.reduce((sum, d) => sum + d.abnormalReturnPct, 0);
  assert.ok(Math.abs(res.carPct - manualSum) < 1e-6);
  assert.ok(Math.abs(res.days[4].cumulativeAbnormalReturnPct - res.carPct) < 1e-6);
});

test('IPO Event Study respects beta and risk-free rate across all 5 days', () => {
  const res = computeIpoEventStudy({
    beta: 1.25,
    riskFreeDailyPct: 0.01,
    eventDayMarketReturnPct: 1.0,
    eventDayObservedReturnPct: 2.5,
  });
  // Event day expected = 0.01 + 1.25 * (1.0 - 0.01) = 1.2475%
  // Event day AR = 2.5 - 1.2475 = 1.2525%
  assert.ok(Math.abs(res.eventDayArPct - 1.2525) < 1e-4);
  const manualSum = res.days.reduce((s, d) => s + d.abnormalReturnPct, 0);
  assert.ok(Math.abs(res.carPct - manualSum) < 1e-4);
});

test('TMSA CAPEX Stress Test uses exact M MAD and % units and reduces DSCR under stress', () => {
  const base = computeTmsaStressTest({
    budgetedCapexMMad: 150,
    costOverrunPct: 0,
    financingRatePct: 4.5,
  });
  assert.equal(base.actualCapexMMad, 150);
  assert.equal(base.varianceMMad, 0);
  assert.equal(base.dscr, 1.85);

  const stressed = computeTmsaStressTest({
    budgetedCapexMMad: 150,
    costOverrunPct: 20,
    financingRatePct: 7.5,
  });
  assert.equal(stressed.actualCapexMMad, 180);
  assert.equal(stressed.varianceMMad, 30);
  assert.ok(stressed.dscr < base.dscr, 'Stressed DSCR must be lower than baseline DSCR');
});

test('Investment Financing WACC & NPV reflects tax shield and exact DCF summation', () => {
  const res = computeInvestmentFinancingNpv({
    equityPct: 40,
    debtPct: 40,
    annualCashFlowKMad: 45,
    initialCapexKMad: 150,
    horizonYears: 5,
  });
  assert.equal(res.leasingPct, 20);
  // WACC = 0.4*11 + 0.4*5.8*0.8 + 0.2*7.2*0.8 = 4.4 + 1.856 + 1.152 = 7.408% -> 7.41%
  assert.equal(res.waccPct, 7.41);
  assert.ok(res.npvKMad > 30 && res.npvKMad < 40, `Unexpected NPV: ${res.npvKMad}`);
  assert.ok(res.discountedPaybackYears !== null && res.discountedPaybackYears > 3 && res.discountedPaybackYears < 5);
});

test('Working Capital (BFR) sensitivity computes exact DSO + DIO - DPO in days', () => {
  const res = computeWorkingCapitalSensitivity({
    dsoDays: 60,
    dpoDays: 45,
    ebitdaMarginPct: 18,
  });
  assert.equal(res.bfrDays, 43); // 60 + 28 - 45 = 43
  assert.equal(res.cashImpactKMad, 2.8); // (45 - 43) * 1.4 = 2.8 kMAD
});

test('Markowitz 2-asset frontier produces 51 allocations and responds monotonically to Asset A return', () => {
  const high = computeMarkowitzFrontier({ rA: 10.5, sA: 16, rB: 4.5, sB: 6, rho: 0.2, rf: 3.0 });
  const low = computeMarkowitzFrontier({ rA: 7.0, sA: 16, rB: 4.5, sB: 6, rho: 0.2, rf: 3.0 });

  assert.equal(high.points.length, 51);
  assert.ok(high.maxSharpe.weightA > low.maxSharpe.weightA);
  assert.ok(high.maxSharpe.expectedReturn > low.maxSharpe.expectedReturn);
  assert.ok(high.minVar.volatility <= high.points[0].volatility + 1e-9);
  assert.ok(high.minVar.volatility <= high.points[50].volatility + 1e-9);
});

test('NPV / IRR converges accurately for fixed cash flows', () => {
  const res = computeNpvIrr({
    capex: 100,
    annualCf: 30,
    growthPct: 0,
    years: 5,
    waccPct: 10,
  });
  // PV of 30/yr for 5 yrs at 10% = 30 * 3.79078677 = 113.7236 -> NPV = 13.72
  assert.ok(Math.abs(res.npv - 13.72) < 0.05, `Expected NPV ~13.72, got ${res.npv}`);
  // IRR where 30 * (1 - (1+r)^-5)/r = 100 -> ~15.24%
  assert.ok(res.irr !== null && Math.abs(res.irr - 15.24) < 0.1, `Expected IRR ~15.24%, got ${res.irr}`);
  assert.ok(res.paybackYears !== null && res.paybackYears > 4 && res.paybackYears < 5);
  assert.ok(res.profitabilityIndex > 1.13 && res.profitabilityIndex < 1.15);
});

test('Monte Carlo VaR / CVaR is deterministic for identical seeds and satisfies CVaR >= VaR', () => {
  const params = {
    initialValue: 100000,
    muPct: 8,
    sigmaPct: 18,
    horizonDays: 252,
    simulations: 800,
    confidence: 0.95 as const,
    seed: 20261229,
  };
  const mc1 = runMonteCarloVaR(params);
  const mc2 = runMonteCarloVaR(params);

  assert.equal(mc1.simulatedVaR, mc2.simulatedVaR);
  assert.equal(mc1.simulatedCVaR, mc2.simulatedCVaR);
  assert.ok(mc1.simulatedVaR >= 0);
  assert.ok(mc1.simulatedCVaR >= mc1.simulatedVaR);
  assert.ok(mc1.parametricVaR >= 0);
});

test('Residual Risk computes inherent score and reduced residual score under controls', () => {
  const r = computeResidualRisk({
    id: 'r-test',
    code: 'R-01',
    nameFr: 'Test',
    nameEn: 'Test',
    categoryFr: 'Risque',
    categoryEn: 'Risk',
    inherentProb: 4,
    inherentImpact: 5,
    controlEffectiveness: 0.5,
  });
  assert.equal(r.inherentScore, 20);
  assert.ok(r.residualScore < r.inherentScore);
  assert.ok(r.residualScore >= 1 && r.residualScore <= 25);
});
