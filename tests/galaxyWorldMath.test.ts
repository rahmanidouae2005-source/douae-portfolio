import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateInitialCandles,
  computeFictionalIndices,
  computePortfolioRiskReturn,
  generateMonteCarloFan,
  computeEfficientFrontier,
  computeReturnHistogram,
  evaluateQuantPuzzle,
  evaluateInvestigationVerdict,
  computePoissonPmf,
  computeSeverityCurve,
  evaluatePoolingPuzzle,
} from '../src/engines/galaxyWorldMath.ts';

test('Market World candles, indices, and portfolio risk/return indicators are coherent', () => {
  const c = generateInitialCandles('DRBK', 480, 20, 1810);
  assert.equal(c.length, 20);
  for (const pt of c) {
    assert.ok(pt.high >= Math.max(pt.open, pt.close));
    assert.ok(pt.low <= Math.min(pt.open, pt.close));
  }
  const indices = computeFictionalIndices({ DRBK: 500, ATLA: 640, MRTC: 130, PNRG: 350, FINT: 225, LOGI: 300 });
  assert.equal(indices.length, 3);
  assert.ok(indices[0].value > 1000);

  const rr = computePortfolioRiskReturn([100000, 101200, 100500, 102400, 103100]);
  assert.ok(rr.totalReturnPct > 3);
  assert.ok(rr.maxDrawdownPct > 0);
  assert.ok(rr.annualizedVolPct > 0);
});

test('Quantitative World Monte Carlo fan, efficient frontier, histogram, and puzzle guard', () => {
  const mc = generateMonteCarloFan({ annualReturn: 0.09, annualVol: 0.14, steps: 20, simulations: 200, seed: 42 });
  assert.equal(mc.p50.length, 21);
  assert.ok(mc.es95Pct >= mc.var95Pct);
  const hist = computeReturnHistogram(mc.terminalReturns, 12);
  assert.equal(hist.reduce((s, b) => s + b.count, 0), 200);

  const { frontier, optimal } = computeEfficientFrontier({ retA: 11.5, volA: 18, retB: 5.5, volB: 8, correlation: 0.15 });
  assert.equal(frontier.length, 26);
  assert.ok(optimal.sharpe >= frontier[0].sharpe && optimal.sharpe >= frontier[frontier.length - 1].sharpe);

  assert.equal(evaluateQuantPuzzle({ expectedReturnPct: 8.5, volatilityPct: 11.8 }).solved, true);
  assert.equal(evaluateQuantPuzzle({ expectedReturnPct: 7.2, volatilityPct: 14.5 }).solved, false);
});

test('Risk World investigation verdict flags exactly 3 real anomalies with 0 false positives', () => {
  assert.equal(evaluateInvestigationVerdict(['l-1b', 'l-2b', 'l-3b']).solved, true);
  assert.equal(evaluateInvestigationVerdict(['l-1b', 'l-2b', 'l-3b', 'l-1a']).solved, false);
  assert.equal(evaluateInvestigationVerdict(['l-1b']).foundAnomalies, 1);
});

test('Actuarial World Poisson PMF sums near 1, severity density > 0, and pooling puzzle scales as 1/sqrt(N)', () => {
  const pmf = computePoissonPmf(3.2, 16);
  const sumP = pmf.reduce((a, b) => a + b.prob, 0);
  assert.ok(sumP > 0.99 && sumP <= 1.001);

  const sev = computeSeverityCurve(8500, 0.65, 12);
  assert.equal(sev.length, 12);
  assert.ok(sev.every((p) => p.density >= 0));

  assert.equal(evaluatePoolingPuzzle({ poolSize: 10, singlePolicyCv: 1.8 }).solved, false);
  assert.equal(evaluatePoolingPuzzle({ poolSize: 400, singlePolicyCv: 1.8 }).solved, true);
});
