import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_STATISTICAL_SAMPLE,
  pearsonCorrelation,
  computeCorrelationMatrix,
  computeRiskMetrics,
  comparePortfolios,
  runStressTests,
  runRiskTimeMachine,
} from '../src/engines/quantMath.ts';
import {
  computeMutualisationCurve,
  computeSimplifiedPremium,
  computeChainLadderReserves,
  computeSurvivalCurve,
  simulateAggregateLoss,
} from '../src/engines/actuarialMath.ts';

test('Sample guard rejects statistically insufficient series (< 20 obs)', () => {
  const tiny = [0.01, -0.02, 0.015, 0.005];
  const rm = computeRiskMetrics(tiny);
  assert.equal(rm.valid, false);
  assert.equal(rm.value, null);
  assert.equal(rm.minRequired, MIN_STATISTICAL_SAMPLE);

  const corr = pearsonCorrelation(tiny, tiny);
  assert.equal(corr.valid, false);
  assert.equal(corr.value, null);
});

test('Pearson correlation and risk metrics match reference values on valid datasets', () => {
  const x = Array.from({ length: 40 }, (_, i) => (i % 2 === 0 ? 0.01 : -0.005) + i * 0.0002);
  const ySame = x.map((v) => v * 2 + 0.001);
  const yOpp = x.map((v) => -v);

  assert.equal(pearsonCorrelation(x, ySame).value, 1);
  assert.equal(pearsonCorrelation(x, yOpp).value, -1);

  const mat = computeCorrelationMatrix(['A', 'B'], [x, yOpp]);
  assert.equal(mat.valid, true);
  assert.equal(mat.matrix[0][0], 1);
  assert.equal(mat.matrix[0][1], -1);

  const rm = computeRiskMetrics(x, 0.03, 252);
  assert.equal(rm.valid, true);
  assert.ok(rm.value!.expectedShortfall95Pct >= rm.value!.historicalVaR95Pct);
  assert.ok(rm.value!.maxDrawdownPct >= 0);
});

test('Portfolio comparison & stress testing return ordered risk profiles', () => {
  const cmp = comparePortfolios({
    expectedReturns: [0.095, 0.045, 0.03],
    volatilities: [0.17, 0.06, 0.01],
    corrEqBond: 0.15,
    riskFreeRate: 0.03,
  });
  assert.equal(cmp.length, 3);
  assert.ok(cmp[0].volatilityPct < cmp[1].volatilityPct && cmp[1].volatilityPct < cmp[2].volatilityPct);

  const stress = runStressTests({
    portfolioValueMad: 100_000,
    equityWeight: 0.6,
    bondWeight: 0.4,
    bondDurationYears: 6,
  });
  assert.equal(stress.length, 4);
  const crash = stress.find((s) => s.id === 'crash')!;
  assert.ok(crash.portfolioImpactPct < 0 && crash.impactMad < 0);
});

test('Risk Time Machine is deterministic and respects inflation deflation & quantiles', () => {
  const r1 = runRiskTimeMachine({
    initialCapitalMad: 100_000,
    horizonYears: 5,
    interestRateShockBps: 150,
    inflationPct: 3.5,
    volatilityMultiplier: 1.3,
    correlationShift: 0.2,
    expectedReturnShiftPct: 0,
    sectorShockPct: -10,
    seed: 2026,
  });
  const r2 = runRiskTimeMachine({
    initialCapitalMad: 100_000,
    horizonYears: 5,
    interestRateShockBps: 150,
    inflationPct: 3.5,
    volatilityMultiplier: 1.3,
    correlationShift: 0.2,
    expectedReturnShiftPct: 0,
    sectorShockPct: -10,
    seed: 2026,
  });
  assert.deepEqual(r1.shockedMedianPath, r2.shockedMedianPath);
  assert.equal(r1.baselinePath.length, 6);
  assert.ok(r1.p05TerminalNominal <= r1.medianTerminalNominal);
  assert.ok(r1.medianTerminalNominal <= r1.p95TerminalNominal);
  assert.ok(r1.medianTerminalReal < r1.medianTerminalNominal);
});

test('Actuarial Lab: mutualisation reduces CV, premiums & Chain-Ladder & survival & aggregate loss', () => {
  const mut = computeMutualisationCurve({
    claimFrequencyLambda: 0.12,
    meanSeverityMad: 12_000,
    severityCv: 0.8,
  });
  assert.ok(mut[0].coeffOfVariationPct > mut[mut.length - 1].coeffOfVariationPct);

  const prem = computeSimplifiedPremium({
    claimFrequencyLambda: 0.12,
    meanSeverityMad: 10_000,
    safetyLoadingPct: 15,
    expenseRatioPct: 20,
  });
  assert.equal(prem.purePremiumMad, 1200);
  assert.equal(prem.safetyLoadingMad, 180);
  assert.equal(prem.commercialPremiumMad, 1725);

  const cl = computeChainLadderReserves([
    [1000, 1500, 1725, 1800],
    [1100, 1650, 1900, null],
    [1200, 1800, null, null],
    [1300, null, null, null],
  ]);
  assert.equal(cl.developmentFactors.length, 3);
  assert.equal(cl.developmentFactors[0], 1.5);
  assert.ok(cl.totalIbnrReserve > 0);
  assert.equal(cl.totalUltimate, cl.totalPaid + cl.totalIbnrReserve);

  const surv = computeSurvivalCurve({ startAge: 25 });
  assert.equal(surv.points[0].survivalProb, 1);
  assert.ok(surv.points[surv.points.length - 1].survivalProb < 0.1);
  assert.ok(surv.remainingLifeExpectancy > 40 && surv.remainingLifeExpectancy < 75);

  const agg = simulateAggregateLoss({
    policyCount: 250,
    claimFrequencyLambda: 0.12,
    meanSeverityMad: 12_000,
    severityCv: 0.8,
    simulations: 400,
    seed: 42026,
  });
  assert.ok(agg.var95Mad <= agg.var995Mad);
  assert.ok(agg.tvar99Mad >= agg.var95Mad);
});
