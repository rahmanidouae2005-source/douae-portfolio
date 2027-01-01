import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUTTERFLY_VARIABLES,
  MYSTERY_CHRONOLOGY_IDS,
  buildMarketCity,
  evaluateCityPortfolio,
  evaluateMysteryBoard,
  runButterflyEffect,
} from '../src/engines/v21Engines.ts';

test('The Butterfly Effect defines 7 shock variables and computes damped 2nd-order propagation', () => {
  assert.equal(BUTTERFLY_VARIABLES.length, 7);
  const res = runButterflyEffect('interestRates', 1.5);
  assert.equal(res.nodes.length, 8);
  assert.ok(res.edges.length >= 10);

  const bonds = res.nodes.find((n) => n.id === 'bonds');
  const banks = res.nodes.find((n) => n.id === 'banks');
  const risks = res.nodes.find((n) => n.id === 'risks');
  assert.ok(bonds && banks && risks);
  // Higher interest rates hurt bonds directly and raise financial risks
  assert.ok(bonds.direct < 0);
  assert.ok(risks.total > 0);
  // Reversing shock sign flips direct impulse sign cleanly
  const rev = runButterflyEffect('interestRates', -1.5);
  const revBonds = rev.nodes.find((n) => n.id === 'bonds')!;
  assert.equal(revBonds.direct, -bonds.direct);
});

test('Market City links building metrics to Butterfly scenarios and evaluates fictional portfolios', () => {
  const growthCity = buildMarketCity('growth', 1.5, 'ALL');
  const crisisCity = buildMarketCity('liquidity', 1.5, 'ALL');
  assert.equal(growthCity.buildings.length, 8);
  assert.equal(crisisCity.buildings.length, 8);

  const avgGrowthPerf =
    growthCity.buildings.reduce((acc, b) => acc + b.perfPct, 0) / growthCity.buildings.length;
  const avgCrisisPerf =
    crisisCity.buildings.reduce((acc, b) => acc + b.perfPct, 0) / crisisCity.buildings.length;
  assert.ok(avgGrowthPerf > avgCrisisPerf);

  const filtered = buildMarketCity('growth', 1.0, 'Banque & Finance');
  assert.equal(filtered.buildings.length, 2);

  const pf = evaluateCityPortfolio(growthCity.buildings, ['atw-sim', 'prt-sim', 'fin-sim']);
  assert.equal(pf.count, 3);
  assert.equal(pf.sectorCount, 3);
  assert.ok(pf.totalCapBnMAD > 0);
});

test('The Financial Mystery validates true anomalies, flags false positives, and checks chronology', () => {
  const solved = evaluateMysteryBoard(
    ['clue-sod', 'clue-split', 'clue-dup'],
    [...MYSTERY_CHRONOLOGY_IDS]
  );
  assert.equal(solved.solved, true);
  assert.equal(solved.score, 100);
  assert.equal(solved.anomaliesFound, 3);
  assert.equal(solved.falsePositives, 0);
  assert.equal(solved.timelineCorrect, true);

  const partialWithFalsePositive = evaluateMysteryBoard(
    ['clue-sod', 'clue-3way'],
    ['doc-bank', 'doc-vendor', 'doc-po', 'doc-receipt']
  );
  assert.equal(partialWithFalsePositive.solved, false);
  assert.equal(partialWithFalsePositive.falsePositives, 1);
  assert.equal(partialWithFalsePositive.timelineCorrect, false);
});
