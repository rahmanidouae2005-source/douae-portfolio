import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TIME_MACHINE_PRESETS,
  runFinancialTimeMachine,
  evaluateMarket90sReport,
  createInitialPassport,
  collectPassportCard,
  recordPassportProject,
  computePassportSummary,
} from '../src/engines/v20Engines.ts';

test('Financial Time Machine defines 6 economic presets and respects inflation deflation & ordering', () => {
  assert.equal(TIME_MACHINE_PRESETS.length, 6);
  const res = runFinancialTimeMachine({
    initialCapitalMad: 100_000,
    horizonYears: 10,
    inflationPct: 5.0,
    interestRatePct: 3.5,
    volatilityPct: 16,
    growthPct: 7.0,
    correlation: 0.25,
    simulations: 200,
    seed: 2027,
  });
  assert.equal(res.years.length, 11);
  assert.ok(res.nominalP90[10] >= res.nominalP50[10] && res.nominalP50[10] >= res.nominalP10[10]);
  assert.ok(res.terminalRealMedian < res.terminalNominalMedian);
  assert.ok(res.purchasingPowerLossPct > 25);
  assert.ok(res.es95RealLossPct >= res.var95RealLossPct);
});

test('The Market in 90 Seconds computes benchmark alpha, drawdown, Sharpe, and risk-control score', () => {
  const report = evaluateMarket90sReport({
    initialCapital: 100_000,
    equityCurve: [100_000, 101_200, 100_400, 102_500, 104_000],
    initialPrices: { DRBK: 480, ATLA: 620 },
    finalPrices: { DRBK: 490, ATLA: 635 },
    distinctAssetsTraded: 3,
  });
  assert.equal(report.userReturnPct, 4);
  assert.ok(report.alphaVsBenchmarkPct > 1.5);
  assert.ok(report.maxDrawdownPct > 0);
  assert.ok(report.riskControlScore >= 70 && report.riskControlScore <= 100);
});

test('My Financial Passport tracks concept cards idempotently and records viewed projects', () => {
  let st = createInitialPassport();
  st = collectPassportCard(st, 'market-90s');
  st = collectPassportCard(st, 'market-90s');
  st = recordPassportProject(st, 'ipo-cash-plus');
  assert.equal(st.collected.length, 2);
  assert.deepEqual(st.projectsViewed, ['ipo-cash-plus']);
  const summary = computePassportSummary(st);
  assert.equal(summary.count, 2);
  assert.equal(summary.total, 6);
  assert.equal(summary.score, 33);
  assert.ok(summary.nextMissing !== null);
});
