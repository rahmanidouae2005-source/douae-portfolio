/**
 * v24.0.0 — The Market Experience (Seeded GBM + Economic Shock Engine)
 * Strictly educational & simulated — fictional 100,000 MAD capital, zero real brokerage.
 */

export interface MarketAssetDef {
  id: 'bonds' | 'equities' | 'infra' | 'gold' | 'cash';
  ticker: string;
  labelFr: string;
  labelEn: string;
  initialPrice: number;
  annualDrift: number;
  annualVol: number;
  color: string;
}

export type MarketEventId = 'rate_hike' | 'inflation_shock' | 'growth_rally' | 'vol_spike';

export interface MarketEventDef {
  id: MarketEventId;
  labelFr: string;
  labelEn: string;
  descriptionFr: string;
  descriptionEn: string;
  priceShock: Record<MarketAssetDef['id'], number>;
  volMultiplier: number;
}

export const MARKET_ASSETS: MarketAssetDef[] = [
  { id: 'bonds', ticker: 'BDT-10Y', labelFr: 'Obligations État', labelEn: 'Gov. Bonds', initialPrice: 100, annualDrift: 0.036, annualVol: 0.055, color: '#702343' },
  { id: 'equities', ticker: 'MASI-EQ', labelFr: 'Actions MASI (sim.)', labelEn: 'MASI Equities (sim.)', initialPrice: 120, annualDrift: 0.082, annualVol: 0.165, color: '#A7436B' },
  { id: 'infra', ticker: 'INFRA-RE', labelFr: 'Infra & Immobilier', labelEn: 'Infra & Real Estate', initialPrice: 110, annualDrift: 0.062, annualVol: 0.105, color: '#C87699' },
  { id: 'gold', ticker: 'XAU-HDG', labelFr: 'Or & Couverture', labelEn: 'Gold & Hedge', initialPrice: 150, annualDrift: 0.048, annualVol: 0.125, color: '#C9A472' },
  { id: 'cash', ticker: 'MM-MAD', labelFr: 'Trésorerie', labelEn: 'Money Market', initialPrice: 100, annualDrift: 0.025, annualVol: 0.008, color: '#9E7B89' },
];

export const MARKET_EVENTS: MarketEventDef[] = [
  {
    id: 'rate_hike',
    labelFr: 'Hausse des taux (+150 bps)',
    labelEn: 'Rate Hike (+150 bps)',
    descriptionFr: 'Pression sur les obligations longues et multiples actions ; soutien au monétaire.',
    descriptionEn: 'Pressure on long-duration bonds and equity multiples; money market boosted.',
    priceShock: { bonds: -0.042, equities: -0.038, infra: -0.032, gold: -0.012, cash: 0.004 },
    volMultiplier: 1.35,
  },
  {
    id: 'inflation_shock',
    labelFr: 'Choc d’inflation (+2,5 pts)',
    labelEn: 'Inflation Shock (+2.5 pts)',
    descriptionFr: 'L’or et les actifs réels résistent ; les obligations nominales reculent.',
    descriptionEn: 'Gold and real assets cushion the shock; nominal bonds pull back.',
    priceShock: { bonds: -0.048, equities: -0.022, infra: 0.018, gold: 0.055, cash: -0.006 },
    volMultiplier: 1.4,
  },
  {
    id: 'growth_rally',
    labelFr: 'Rallye de croissance',
    labelEn: 'Growth Rally',
    descriptionFr: 'Accélération des bénéfices : actions et infrastructures progressent.',
    descriptionEn: 'Earnings expansion lifts equities and infrastructure assets.',
    priceShock: { bonds: 0.008, equities: 0.062, infra: 0.041, gold: -0.015, cash: 0.002 },
    volMultiplier: 0.95,
  },
  {
    id: 'vol_spike',
    labelFr: 'Pic de volatilité',
    labelEn: 'Volatility Spike',
    descriptionFr: 'Aversion au risque : fuite vers la qualité (or, obligations, trésorerie).',
    descriptionEn: 'Risk-off rotation toward gold, sovereign bonds, and cash.',
    priceShock: { bonds: 0.022, equities: -0.072, infra: -0.035, gold: 0.044, cash: 0.003 },
    volMultiplier: 1.85,
  },
];

export interface MarketState {
  seed: number;
  step: number;
  isOpen: boolean;
  isClosed: boolean;
  cash: number;
  initialCapital: number;
  holdings: Record<MarketAssetDef['id'], number>;
  prices: Record<MarketAssetDef['id'], number>;
  priceHistory: Record<MarketAssetDef['id'], number[]>;
  equityHistory: number[];
  volRegime: number;
  tradesCount: number;
  eventsLog: { step: number; labelFr: string; labelEn: string }[];
}

export interface MarketSessionReport {
  finalEquity: number;
  pnlMad: number;
  pnlPct: number;
  maxDrawdownPct: number;
  annualizedVolPct: number;
  sharpeApprox: number;
  tradesCount: number;
  eventsTriggered: number;
  diversificationCount: number;
  simulatedDisclaimerFr: string;
  simulatedDisclaimerEn: string;
}

/** Deterministic Park-Miller PRNG + Box-Muller normal draw */
function nextRand(seed: number): { value: number; nextSeed: number } {
  const nextSeed = (seed * 16807) % 2147483647;
  return { value: (nextSeed - 1) / 2147483646, nextSeed };
}

function nextNormal(seed: number): { z: number; nextSeed: number } {
  const r1 = nextRand(seed);
  const r2 = nextRand(r1.nextSeed);
  const u1 = Math.max(1e-7, r1.value);
  const u2 = r2.value;
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return { z: Math.max(-3.5, Math.min(3.5, z)), nextSeed: r2.nextSeed };
}

export function createInitialMarketState(seed = 20270101, initialCapital = 100000): MarketState {
  const prices = {} as Record<MarketAssetDef['id'], number>;
  const priceHistory = {} as Record<MarketAssetDef['id'], number[]>;
  const holdings = {} as Record<MarketAssetDef['id'], number>;
  for (const a of MARKET_ASSETS) {
    prices[a.id] = a.initialPrice;
    priceHistory[a.id] = [a.initialPrice];
    holdings[a.id] = 0;
  }
  return {
    seed,
    step: 0,
    isOpen: false,
    isClosed: false,
    cash: initialCapital,
    initialCapital,
    holdings,
    prices,
    priceHistory,
    equityHistory: [initialCapital],
    volRegime: 1,
    tradesCount: 0,
    eventsLog: [],
  };
}

export function computeEquity(state: MarketState): number {
  let invested = 0;
  for (const a of MARKET_ASSETS) {
    invested += (state.holdings[a.id] || 0) * (state.prices[a.id] || a.initialPrice);
  }
  return Math.round((state.cash + invested) * 100) / 100;
}

export function ringOpeningBell(state: MarketState): MarketState {
  if (state.isOpen) return state;
  return {
    ...state,
    isOpen: true,
    isClosed: false,
    eventsLog: [
      ...state.eventsLog,
      {
        step: state.step,
        labelFr: 'Cloche d’ouverture — séance simulée démarrée (100 000 MAD fictifs)',
        labelEn: 'Opening Bell — simulated session started (100,000 fictional MAD)',
      },
    ],
  };
}

export function stepMarketGbm(state: MarketState, dt = 1 / 52): MarketState {
  if (!state.isOpen || state.isClosed) return state;
  let curSeed = state.seed;
  const nextPrices = { ...state.prices };
  const nextHistory = { ...state.priceHistory };
  for (const a of MARKET_ASSETS) {
    const draw = nextNormal(curSeed);
    curSeed = draw.nextSeed;
    const sigma = a.annualVol * state.volRegime;
    const growth = Math.exp((a.annualDrift - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * draw.z);
    const updated = Math.max(10, Math.round(state.prices[a.id] * growth * 100) / 100);
    nextPrices[a.id] = updated;
    nextHistory[a.id] = [...state.priceHistory[a.id].slice(-39), updated];
  }
  const nextVolRegime = Math.max(1, 1 + (state.volRegime - 1) * 0.88);
  const draft: MarketState = {
    ...state,
    seed: curSeed,
    step: state.step + 1,
    prices: nextPrices,
    priceHistory: nextHistory,
    volRegime: nextVolRegime,
  };
  const eq = computeEquity(draft);
  return {
    ...draft,
    equityHistory: [...state.equityHistory.slice(-39), eq],
  };
}

export function executeMarketTrade(
  state: MarketState,
  assetId: MarketAssetDef['id'],
  side: 'buy' | 'sell',
  notionalMad = 10000
): MarketState {
  if (!state.isOpen || state.isClosed) return state;
  const price = state.prices[assetId];
  if (!price || price <= 0) return state;

  if (side === 'buy') {
    const spend = Math.min(state.cash, Math.max(0, notionalMad));
    if (spend < 1) return state;
    const units = spend / price;
    const nextHoldings = { ...state.holdings, [assetId]: (state.holdings[assetId] || 0) + units };
    return {
      ...state,
      cash: Math.round((state.cash - spend) * 100) / 100,
      holdings: nextHoldings,
      tradesCount: state.tradesCount + 1,
    };
  } else {
    const held = state.holdings[assetId] || 0;
    if (held <= 0) return state;
    const unitsToSell = Math.min(held, notionalMad / price);
    const proceeds = unitsToSell * price;
    const nextHoldings = { ...state.holdings, [assetId]: Math.max(0, held - unitsToSell) };
    return {
      ...state,
      cash: Math.round((state.cash + proceeds) * 100) / 100,
      holdings: nextHoldings,
      tradesCount: state.tradesCount + 1,
    };
  }
}

export function triggerMarketEvent(state: MarketState, eventId: MarketEventId): MarketState {
  if (!state.isOpen || state.isClosed) return state;
  const def = MARKET_EVENTS.find((e) => e.id === eventId);
  if (!def) return state;
  const nextPrices = { ...state.prices };
  const nextHistory = { ...state.priceHistory };
  for (const a of MARKET_ASSETS) {
    const shock = def.priceShock[a.id] ?? 0;
    const updated = Math.max(10, Math.round(state.prices[a.id] * (1 + shock) * 100) / 100);
    nextPrices[a.id] = updated;
    nextHistory[a.id] = [...state.priceHistory[a.id].slice(-39), updated];
  }
  const draft: MarketState = {
    ...state,
    step: state.step + 1,
    prices: nextPrices,
    priceHistory: nextHistory,
    volRegime: Math.min(2.2, def.volMultiplier),
    eventsLog: [
      ...state.eventsLog.slice(-6),
      { step: state.step + 1, labelFr: def.labelFr, labelEn: def.labelEn },
    ],
  };
  const eq = computeEquity(draft);
  return {
    ...draft,
    equityHistory: [...state.equityHistory.slice(-39), eq],
  };
}

export function buildMarketSessionReport(state: MarketState): MarketSessionReport {
  const finalEquity = computeEquity(state);
  const pnlMad = Math.round((finalEquity - state.initialCapital) * 100) / 100;
  const pnlPct = Math.round(((finalEquity / state.initialCapital) - 1) * 10000) / 100;

  let peak = state.equityHistory[0] || state.initialCapital;
  let maxDd = 0;
  const returns: number[] = [];
  for (let i = 0; i < state.equityHistory.length; i++) {
    const v = state.equityHistory[i];
    if (v > peak) peak = v;
    const dd = peak > 0 ? (peak - v) / peak : 0;
    if (dd > maxDd) maxDd = dd;
    if (i > 0 && state.equityHistory[i - 1] > 0) {
      returns.push(v / state.equityHistory[i - 1] - 1);
    }
  }
  const meanR = returns.length ? returns.reduce((s, r) => s + r, 0) / returns.length : 0;
  const variance = returns.length > 1
    ? returns.reduce((s, r) => s + (r - meanR) ** 2, 0) / (returns.length - 1)
    : 0;
  const annVol = Math.sqrt(variance * 52);
  const sharpe = annVol > 0.001 ? ((meanR * 52) - 0.025) / annVol : 0;
  const diversificationCount = MARKET_ASSETS.filter((a) => (state.holdings[a.id] || 0) * state.prices[a.id] >= 500).length;

  return {
    finalEquity,
    pnlMad,
    pnlPct,
    maxDrawdownPct: Math.round(maxDd * 10000) / 100,
    annualizedVolPct: Math.round(annVol * 10000) / 100,
    sharpeApprox: Math.round(sharpe * 100) / 100,
    tradesCount: state.tradesCount,
    eventsTriggered: Math.max(0, state.eventsLog.length - 1),
    diversificationCount,
    simulatedDisclaimerFr: 'Simulation pédagogique GBM (mouvement brownien géométrique + chocs). Capital 100 % fictif, aucun courtage réel.',
    simulatedDisclaimerEn: 'Educational GBM simulation (geometric Brownian motion + shocks). 100% fictional capital, no real brokerage.',
  };
}

/** Deterministic Monte-Carlo fan (10th, 50th, 90th percentiles over 12 months) for Expert mode */
export function runEducationalMonteCarlo(
  initialCapital: number,
  expectedAnnualReturn: number,
  annualVolatility: number,
  paths = 80,
  months = 12,
  seed = 2027
): { month: number; p10: number; p50: number; p90: number }[] {
  let curSeed = seed;
  const dt = 1 / 12;
  const trajectories: number[][] = [];
  for (let p = 0; p < paths; p++) {
    const path = [initialCapital];
    let v = initialCapital;
    for (let m = 1; m <= months; m++) {
      const draw = nextNormal(curSeed);
      curSeed = draw.nextSeed;
      v = v * Math.exp((expectedAnnualReturn - 0.5 * annualVolatility * annualVolatility) * dt + annualVolatility * Math.sqrt(dt) * draw.z);
      path.push(Math.round(v));
    }
    trajectories.push(path);
  }
  const result: { month: number; p10: number; p50: number; p90: number }[] = [];
  for (let m = 0; m <= months; m++) {
    const vals = trajectories.map((t) => t[m]).sort((a, b) => a - b);
    result.push({
      month: m,
      p10: vals[Math.floor(vals.length * 0.1)],
      p50: vals[Math.floor(vals.length * 0.5)],
      p90: vals[Math.floor(vals.length * 0.9)],
    });
  }
  return result;
}
