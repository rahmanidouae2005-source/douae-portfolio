import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASSET_CLASSES_V24,
  DEFAULT_WORLD_WEIGHTS,
  TOTAL_CAPITAL_MAD,
  buildConnectTheDotsNodes,
  buildFinancialWorld,
  buildStoryChapters,
  decodeWorldShareParams,
  encodeWorldShareParams,
  normalizeWeights,
} from '../src/engines/v24Engines.ts';

test('v24 Financial World normalizes allocations to 100% and 100,000 MAD', () => {
  const norm = normalizeWeights({ 'actions-maroc': 60, 'obligations-bdt': 60 });
  const total = Object.values(norm).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(total - 100) < 0.2);

  const world = buildFinancialWorld({ weights: DEFAULT_WORLD_WEIGHTS, scenarioId: 'baseline', horizonYears: 5 });
  assert.equal(world.isSimulated, true);
  assert.equal(world.totalCapitalMad, TOTAL_CAPITAL_MAD);
  assert.equal(world.allocations.length, ASSET_CLASSES_V24.length);
  assert.equal(world.trajectory.length, 6);
  assert.equal(world.butterflyChain.length, 5);
  assert.deepEqual(
    world.butterflyChain.map((n) => n.id),
    ['rates', 'inflation', 'assets', 'companies', 'portfolio']
  );
});

test('v24 Financial World responds coherently to crisis vs growth scenarios', () => {
  const equityHeavy = { 'actions-maroc': 80, 'obligations-bdt': 10, 'tresorerie-opcvm': 10 };
  const crisis = buildFinancialWorld({ weights: equityHeavy, scenarioId: 'crisis', horizonYears: 5 });
  const growth = buildFinancialWorld({ weights: equityHeavy, scenarioId: 'growth', horizonYears: 5 });
  assert.ok(growth.endingValueMad > crisis.endingValueMad);
  assert.ok(crisis.annualizedVolPct > growth.annualizedVolPct);
  assert.ok(crisis.var95Mad > 0);
});

test('v24 URL sharing encodes and decodes portfolio compositions round-trip', () => {
  const query = encodeWorldShareParams({ 'actions-maroc': 40, 'obligations-bdt': 30, 'or-matieres': 30 }, 'inflation');
  const decoded = decodeWorldShareParams(query);
  assert.ok(decoded);
  assert.equal(decoded.scenarioId, 'inflation');
  assert.equal(decoded.weights['actions-maroc'], 40);
  assert.equal(decoded.weights['or-matieres'], 30);
  assert.equal(decodeWorldShareParams('sim=invalid&w=10,20'), null);
});

test('v24 Connect The Dots & Story Mode stay authentic (zero C#/VBA, 5 chapters totaling 75s)', () => {
  const mockProjects = [
    {
      id: 'cash-plus-ipo',
      title: { fr: 'IPO Cash Plus', en: 'Cash Plus IPO' },
      tagline: { fr: 'CAPM Patell', en: 'CAPM Patell' },
      tools: ['Python', 'Excel'],
      modelsAndAnalyses: { fr: ['CAPM'], en: ['CAPM'] },
    },
  ];
  const mockCerts = [
    { id: 'c1', title: { fr: 'IBM Python', en: 'IBM Python' }, issuer: 'IBM', summary: { fr: 'Python', en: 'Python' } },
  ];
  const nodes = buildConnectTheDotsNodes(mockProjects as any, mockCerts as any);
  assert.ok(nodes.length >= 9);
  for (const n of nodes) {
    for (const t of n.tools) {
      assert.ok(!/c#|vba/i.test(t));
    }
  }

  const chapters = buildStoryChapters({
    name: 'Douae Rahmani',
    projects: mockProjects as any,
    certifications: mockCerts as any,
    timeline: [{ period: { fr: '2026', en: '2026' }, title: { fr: 'TMSA', en: 'TMSA' } }] as any,
    lang: 'fr',
  });
  assert.equal(chapters.length, 5);
  const totalSec = chapters.reduce((s, c) => s + c.durationSec, 0);
  assert.ok(totalSec >= 60 && totalSec <= 90);
});

import {
  createInitialMarketState,
  ringOpeningBell,
  executeMarketTrade,
  stepMarketGbm,
  triggerMarketEvent,
  computeEquity,
  buildMarketSessionReport,
  runEducationalMonteCarlo,
} from '../src/engines/marketExperienceEngine.ts';

test('v24 Market Experience: Opening Bell, Buy/Sell invariants, GBM determinism & event shocks', () => {
  const s0 = createInitialMarketState(20270101, 100000);
  assert.equal(s0.isOpen, false);
  // Cannot trade before opening bell
  const blocked = executeMarketTrade(s0, 'equities', 'buy', 20000);
  assert.equal(blocked.tradesCount, 0);

  const s1 = ringOpeningBell(s0);
  assert.equal(s1.isOpen, true);
  const s2 = executeMarketTrade(s1, 'equities', 'buy', 25000);
  assert.equal(s2.tradesCount, 1);
  assert.equal(s2.cash, 75000);
  assert.equal(Math.round(computeEquity(s2)), 100000);

  // Deterministic GBM step
  const a1 = stepMarketGbm(s2);
  const a2 = stepMarketGbm(s2);
  assert.deepEqual(a1.prices, a2.prices);

  // Trigger volatility spike -> equities fall, gold rises
  const shocked = triggerMarketEvent(a1, 'vol_spike');
  assert.ok(shocked.prices.equities < a1.prices.equities);
  assert.ok(shocked.prices.gold > a1.prices.gold);

  // Sell back & report
  const sold = executeMarketTrade(shocked, 'equities', 'sell', 10000);
  assert.ok(sold.cash > shocked.cash);
  const report = buildMarketSessionReport(sold);
  assert.equal(report.tradesCount, 2);
  assert.ok(report.simulatedDisclaimerFr.includes('fictif'));
});

test('v24 Monte-Carlo educational fan preserves p10 <= p50 <= p90 ordering', () => {
  const fan = runEducationalMonteCarlo(100000, 0.06, 0.14, 60, 12, 2027);
  assert.equal(fan.length, 13);
  for (const pt of fan) {
    assert.ok(pt.p10 <= pt.p50 && pt.p50 <= pt.p90);
  }
});
