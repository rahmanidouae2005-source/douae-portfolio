import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MarketSimulationEngine,
  INITIAL_VIRTUAL_CAPITAL,
  MARKET_SCENARIOS,
  SIMULATED_ASSETS,
  createSeededRng,
} from '../src/engines/marketEngine.ts';

test('Seeded PRNG is strictly deterministic', () => {
  const r1 = createSeededRng(12345);
  const r2 = createSeededRng(12345);
  for (let i = 0; i < 25; i++) {
    assert.equal(r1(), r2());
  }
});

test('MarketSimulationEngine reproduces identical price paths for identical seeds', () => {
  const e1 = new MarketSimulationEngine({ seed: 999, scenarioId: 'inflation_shock' });
  const e2 = new MarketSimulationEngine({ seed: 999, scenarioId: 'inflation_shock' });
  for (let s = 0; s < 6; s++) {
    e1.advanceStep();
    e2.advanceStep();
  }
  for (const asset of SIMULATED_ASSETS) {
    assert.deepEqual(e1.getPriceHistory(asset.symbol), e2.getPriceHistory(asset.symbol));
  }
});

test('Rejects invalid quantities, non-integers, unknown assets, and impossible sells', () => {
  const eng = new MarketSimulationEngine({ seed: 42, scenarioId: 'bull' });

  assert.equal(eng.placeOrder({ symbol: 'UNKNOWN', side: 'buy', type: 'market', quantity: 5 }).accepted, false);
  assert.equal(eng.placeOrder({ symbol: 'DRBK', side: 'buy', type: 'market', quantity: 0 }).accepted, false);
  assert.equal(eng.placeOrder({ symbol: 'DRBK', side: 'buy', type: 'market', quantity: -10 }).accepted, false);
  assert.equal(eng.placeOrder({ symbol: 'DRBK', side: 'buy', type: 'market', quantity: 2.5 }).accepted, false);
  assert.equal(eng.placeOrder({ symbol: 'DRBK', side: 'buy', type: 'market', quantity: Number.NaN }).accepted, false);
  assert.equal(eng.placeOrder({ symbol: 'DRBK', side: 'buy', type: 'limit', quantity: 5, limitPrice: -10 }).accepted, false);
  // Cannot sell shares we do not own
  assert.equal(eng.placeOrder({ symbol: 'DRBK', side: 'sell', type: 'market', quantity: 1 }).accepted, false);
  // Cash unchanged
  assert.equal(eng.getPortfolioSnapshot().cash, INITIAL_VIRTUAL_CAPITAL);
});

test('Market buy & sell enforce exact cash, fee, and position conservation', () => {
  const eng = new MarketSimulationEngine({ seed: 101, scenarioId: 'bull', feeBps: 15 });
  const buy = eng.placeOrder({ symbol: 'MRTC', side: 'buy', type: 'market', quantity: 20 });
  assert.equal(buy.accepted, true);
  assert.equal(buy.status, 'filled');
  assert.equal(buy.filledQuantity, 20);
  assert.ok(buy.totalFee > 0);

  const notionalBuy = buy.fills.reduce((a, f) => a + f.notional, 0);
  const snapAfterBuy = eng.getPortfolioSnapshot();
  assert.ok(Math.abs(snapAfterBuy.cash - (INITIAL_VIRTUAL_CAPITAL - notionalBuy - buy.totalFee)) < 0.02);
  assert.equal(eng.getPositions().find((p) => p.symbol === 'MRTC')?.quantity, 20);

  const sell = eng.placeOrder({ symbol: 'MRTC', side: 'sell', type: 'market', quantity: 20 });
  assert.equal(sell.accepted, true);
  assert.equal(sell.filledQuantity, 20);
  assert.equal(eng.getPositions().length, 0);

  const notionalSell = sell.fills.reduce((a, f) => a + f.notional, 0);
  const snapAfterSell = eng.getPortfolioSnapshot();
  const expectedCash = INITIAL_VIRTUAL_CAPITAL - notionalBuy - buy.totalFee + notionalSell - sell.totalFee;
  assert.ok(Math.abs(snapAfterSell.cash - expectedCash) < 0.05);
  assert.ok(Math.abs(snapAfterSell.totalFees - (buy.totalFee + sell.totalFee)) < 0.02);
});

test('Limit order rests on book respecting price-time priority and rejects unaffordable buys', () => {
  const eng = new MarketSimulationEngine({ seed: 77, scenarioId: 'rate_hike' });
  const bookBefore = eng.getBook('DRBK')!;
  const restingPrice = Math.round((bookBefore.bids[0].price - 5) * 100) / 100;

  const limitRes = eng.placeOrder({
    symbol: 'DRBK',
    side: 'buy',
    type: 'limit',
    quantity: 10,
    limitPrice: restingPrice,
  });
  assert.equal(limitRes.accepted, true);
  assert.equal(limitRes.status, 'resting');
  assert.equal(limitRes.filledQuantity, 0);

  const bookAfter = eng.getBook('DRBK')!;
  assert.ok(bookAfter.bids.some((o) => o.owner === 'trader' && o.price === restingPrice && o.remaining === 10));

  // Unaffordable order rejected
  const huge = eng.placeOrder({
    symbol: 'ATLA',
    side: 'buy',
    type: 'limit',
    quantity: 5000,
    limitPrice: 600,
  });
  assert.equal(huge.accepted, false);
});

test('All 7 economic scenarios run end-to-end and compute balanced Trading Day scores', () => {
  assert.equal(MARKET_SCENARIOS.length, 7);
  for (const sc of MARKET_SCENARIOS) {
    const eng = new MarketSimulationEngine({ seed: 2026, scenarioId: sc.id });
    eng.placeOrder({ symbol: 'DRBK', side: 'buy', type: 'market', quantity: 30 });
    eng.placeOrder({ symbol: 'ATLA', side: 'buy', type: 'market', quantity: 25 });
    eng.placeOrder({ symbol: 'MRTC', side: 'buy', type: 'market', quantity: 100 });
    for (let i = 0; i < sc.totalSteps; i++) {
      eng.advanceStep();
    }
    const report = eng.computeTradingDayScore();
    assert.ok(report.totalScore >= 0 && report.totalScore <= 100);
    assert.equal(report.diversifiedPositions, 3);
    assert.ok(eng.getTriggeredEvents().length >= 2);
  }
});

test('Liquidity crisis enforces partial fill when order exceeds thin book depth', () => {
  const eng = new MarketSimulationEngine({ seed: 55, scenarioId: 'liquidity_crisis' });
  const res = eng.placeOrder({ symbol: 'FINT', side: 'buy', type: 'market', quantity: 400 });
  assert.equal(res.accepted, true);
  assert.equal(res.status, 'partial');
  assert.ok(res.filledQuantity > 0 && res.filledQuantity < 400);
});

test('Concentrated speculation (>75% in 1 asset) incurs anti-speculation penalty', () => {
  const eConc = new MarketSimulationEngine({ seed: 55, scenarioId: 'bull' });
  eConc.placeOrder({ symbol: 'FINT', side: 'buy', type: 'market', quantity: 380 });
  for (let i = 0; i < 6; i++) eConc.advanceStep();
  const scoreConc = eConc.computeTradingDayScore();
  assert.ok(scoreConc.speculationPenalty > 0);
});
