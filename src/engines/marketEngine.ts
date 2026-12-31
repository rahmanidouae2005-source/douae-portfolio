/**
 * DR FINANCIAL EXCHANGE — Pedagogical Market Simulation Engine (v16.0.0)
 * Pure TypeScript, zero external dependencies, deterministic via seeded PRNG.
 *
 * DISCLAIMER: 100% pedagogical simulation using fictitious assets and virtual MAD.
 * No real broker, no real money, no regulated exchange affiliation.
 */

export type VolatilityRegime = 'calm' | 'elevated' | 'crisis';

export type ScenarioId =
  | 'bull'
  | 'bear'
  | 'inflation_shock'
  | 'rate_hike'
  | 'liquidity_crisis'
  | 'sector_shock'
  | 'recovery';

export type AssetSector =
  | 'Banking'
  | 'Insurance'
  | 'Telecom'
  | 'Energy'
  | 'FinTech'
  | 'Logistics';

export interface SimulatedAsset {
  symbol: string;
  nameFr: string;
  nameEn: string;
  sector: AssetSector;
  basePrice: number;
  baseVol: number; // per-step sigma
  marketCapBn: number; // fictitious bn MAD for display
  beta: number;
}

export interface EconomicEvent {
  step: number;
  titleFr: string;
  titleEn: string;
  impactFr: string;
  impactEn: string;
  regime: VolatilityRegime;
  shockBySector: Partial<Record<AssetSector, number>>; // instantaneous return shock
  spreadMultiplier: number;
}

export interface MarketScenario {
  id: ScenarioId;
  nameFr: string;
  nameEn: string;
  descriptionFr: string;
  descriptionEn: string;
  totalSteps: number;
  driftPerStep: number;
  volMultiplier: number;
  initialRegime: VolatilityRegime;
  targetReturnPct: number;
  maxAllowedDrawdownPct: number;
  minDiversifiedPositions: number;
  events: EconomicEvent[];
}

export type OrderSide = 'buy' | 'sell';
export type OrderType = 'market' | 'limit';

export interface BookOrder {
  id: string;
  side: OrderSide;
  price: number;
  quantity: number;
  remaining: number;
  timestamp: number; // monotonic sequence for strict price-time priority
  owner: 'mm' | 'trader';
}

export interface OrderBook {
  symbol: string;
  bids: BookOrder[]; // sorted price DESC, timestamp ASC
  asks: BookOrder[]; // sorted price ASC, timestamp ASC
  lastPrice: number;
  spread: number;
  spreadBps: number;
  totalBidLiquidity: number;
  totalAskLiquidity: number;
}

export interface TradeFill {
  id: string;
  orderId: string;
  symbol: string;
  side: OrderSide;
  price: number;
  quantity: number;
  notional: number;
  fee: number;
  realizedPnl: number;
  step: number;
  timestamp: number;
}

export interface Position {
  symbol: string;
  quantity: number;
  avgCost: number;
}

export interface OrderRequest {
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  limitPrice?: number;
}

export interface OrderResult {
  accepted: boolean;
  reason?: string;
  orderId?: string;
  status: 'rejected' | 'filled' | 'partial' | 'resting';
  filledQuantity: number;
  remainingQuantity: number;
  avgFillPrice: number;
  totalFee: number;
  fills: TradeFill[];
}

export interface PortfolioSnapshot {
  cash: number;
  positionsValue: number;
  totalEquity: number;
  realizedPnl: number;
  unrealizedPnl: number;
  totalFees: number;
  returnPct: number;
  hhi: number; // Herfindahl-Hirschman Index (0..1 on invested weights)
  diversifiedCount: number;
}

export interface TradingDayScore {
  totalScore: number; // 0..100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  returnScore: number;
  riskScore: number;
  diversificationScore: number;
  costScore: number;
  returnPct: number;
  maxDrawdownPct: number;
  feesPctOfCapital: number;
  diversifiedPositions: number;
  objectivesMet: {
    positiveOrTargetReturn: boolean;
    drawdownControlled: boolean;
    diversified: boolean;
    costControlled: boolean;
  };
  speculationPenalty: number;
  summaryFr: string;
  summaryEn: string;
}

export const INITIAL_VIRTUAL_CAPITAL = 100_000; // 100,000 MAD virtual
export const DEFAULT_FEE_BPS = 15; // 0.15% brokerage/exchange fee

export const SIMULATED_ASSETS: SimulatedAsset[] = [
  {
    symbol: 'DRBK',
    nameFr: 'Atlas Banque Fictive',
    nameEn: 'Atlas Fictitious Bank',
    sector: 'Banking',
    basePrice: 480,
    baseVol: 0.011,
    marketCapBn: 96,
    beta: 1.05,
  },
  {
    symbol: 'ATLA',
    nameFr: 'Atlantique Réassurance Sim',
    nameEn: 'Atlantic Reinsurance Sim',
    sector: 'Insurance',
    basePrice: 620,
    baseVol: 0.009,
    marketCapBn: 44,
    beta: 0.78,
  },
  {
    symbol: 'MRTC',
    nameFr: 'Maghreb Télécom Sim',
    nameEn: 'Maghreb Telecom Sim',
    sector: 'Telecom',
    basePrice: 125,
    baseVol: 0.008,
    marketCapBn: 82,
    beta: 0.65,
  },
  {
    symbol: 'PNRG',
    nameFr: 'Solaire & Énergie Sim',
    nameEn: 'Solar & Energy Sim',
    sector: 'Energy',
    basePrice: 340,
    baseVol: 0.015,
    marketCapBn: 38,
    beta: 1.25,
  },
  {
    symbol: 'FINT',
    nameFr: 'PayCash FinTech Sim',
    nameEn: 'PayCash FinTech Sim',
    sector: 'FinTech',
    basePrice: 215,
    baseVol: 0.021,
    marketCapBn: 19,
    beta: 1.48,
  },
  {
    symbol: 'LOGI',
    nameFr: 'MedPort Logistique Sim',
    nameEn: 'MedPort Logistics Sim',
    sector: 'Logistics',
    basePrice: 290,
    baseVol: 0.012,
    marketCapBn: 31,
    beta: 0.95,
  },
];

export const MARKET_SCENARIOS: MarketScenario[] = [
  {
    id: 'bull',
    nameFr: 'Marché haussier',
    nameEn: 'Bull Market',
    descriptionFr: 'Croissance régulière des bénéfices et flux acheteurs soutenus.',
    descriptionEn: 'Steady earnings growth and sustained buying flows.',
    totalSteps: 12,
    driftPerStep: 0.0055,
    volMultiplier: 0.9,
    initialRegime: 'calm',
    targetReturnPct: 2.0,
    maxAllowedDrawdownPct: 5.0,
    minDiversifiedPositions: 3,
    events: [
      {
        step: 4,
        titleFr: 'Résultats semestriels supérieurs au consensus',
        titleEn: 'Half-year earnings beat consensus',
        impactFr: 'Soutien sur la banque, la logistique et la FinTech.',
        impactEn: 'Support for banking, logistics and FinTech.',
        regime: 'calm',
        shockBySector: { Banking: 0.018, Logistics: 0.022, FinTech: 0.028 },
        spreadMultiplier: 0.9,
      },
      {
        step: 9,
        titleFr: 'Flux institutionnels entrants',
        titleEn: 'Institutional inflows',
        impactFr: 'Hausse modérée de la liquidité sur les valeurs défensives.',
        impactEn: 'Moderate liquidity boost across defensive names.',
        regime: 'calm',
        shockBySector: { Insurance: 0.015, Telecom: 0.012 },
        spreadMultiplier: 0.85,
      },
    ],
  },
  {
    id: 'bear',
    nameFr: 'Marché baissier',
    nameEn: 'Bear Market',
    descriptionFr: 'Contraction progressive de la demande et révision à la baisse des multiples.',
    descriptionEn: 'Gradual demand contraction and multiple compression.',
    totalSteps: 12,
    driftPerStep: -0.005,
    volMultiplier: 1.35,
    initialRegime: 'elevated',
    targetReturnPct: -1.5,
    maxAllowedDrawdownPct: 6.0,
    minDiversifiedPositions: 2,
    events: [
      {
        step: 3,
        titleFr: 'Révision baissière des perspectives de croissance',
        titleEn: 'Downward GDP growth revision',
        impactFr: 'Pression sur les valeurs cycliques et FinTech.',
        impactEn: 'Pressure on cyclicals and FinTech.',
        regime: 'elevated',
        shockBySector: { FinTech: -0.04, Energy: -0.028, Banking: -0.022 },
        spreadMultiplier: 1.4,
      },
      {
        step: 8,
        titleFr: 'Rotation vers les titres défensifs',
        titleEn: 'Defensive sector rotation',
        impactFr: 'Résilience relative des télécoms et de l’assurance.',
        impactEn: 'Relative resilience in telecom and insurance.',
        regime: 'elevated',
        shockBySector: { Telecom: 0.012, Insurance: 0.01 },
        spreadMultiplier: 1.25,
      },
    ],
  },
  {
    id: 'inflation_shock',
    nameFr: 'Choc inflationniste',
    nameEn: 'Inflation Shock',
    descriptionFr: 'Surprise haussière sur l’IPC et envolée des coûts énergétiques.',
    descriptionEn: 'Upside CPI surprise and surging energy costs.',
    totalSteps: 12,
    driftPerStep: -0.001,
    volMultiplier: 1.45,
    initialRegime: 'elevated',
    targetReturnPct: 0.5,
    maxAllowedDrawdownPct: 6.0,
    minDiversifiedPositions: 3,
    events: [
      {
        step: 3,
        titleFr: 'IPC publié +180 bps au-dessus des attentes',
        titleEn: 'CPI prints +180 bps above expectations',
        impactFr: 'L’énergie progresse, la FinTech et la logistique souffrent.',
        impactEn: 'Energy rallies while FinTech and logistics pull back.',
        regime: 'crisis',
        shockBySector: { Energy: 0.045, FinTech: -0.038, Logistics: -0.024 },
        spreadMultiplier: 1.6,
      },
      {
        step: 8,
        titleFr: 'Revalorisation des primes d’assurance',
        titleEn: 'Insurance pricing reprices higher',
        impactFr: 'Soutien fondamental sur le secteur assurance.',
        impactEn: 'Fundamental support for insurance.',
        regime: 'elevated',
        shockBySector: { Insurance: 0.022, Banking: 0.01 },
        spreadMultiplier: 1.2,
      },
    ],
  },
  {
    id: 'rate_hike',
    nameFr: 'Hausse des taux',
    nameEn: 'Rate Hike Cycle',
    descriptionFr: 'Resserrement monétaire de +75 bps sur le taux directeur.',
    descriptionEn: 'Monetary tightening of +75 bps on the policy rate.',
    totalSteps: 12,
    driftPerStep: 0.0,
    volMultiplier: 1.3,
    initialRegime: 'elevated',
    targetReturnPct: 0.8,
    maxAllowedDrawdownPct: 5.5,
    minDiversifiedPositions: 3,
    events: [
      {
        step: 4,
        titleFr: 'Décision de banque centrale : +75 bps',
        titleEn: 'Central bank hike: +75 bps',
        impactFr: 'Marges bancaires soutenues ; actifs de croissance sous pression.',
        impactEn: 'Bank net interest margins benefit; growth assets sell off.',
        regime: 'elevated',
        shockBySector: { Banking: 0.03, Insurance: 0.018, FinTech: -0.045 },
        spreadMultiplier: 1.35,
      },
      {
        step: 9,
        titleFr: 'Stabilisation de la courbe des taux',
        titleEn: 'Yield curve stabilizes',
        impactFr: 'Retour progressif du calme sur le carnet.',
        impactEn: 'Gradual calm returns to the order book.',
        regime: 'calm',
        shockBySector: { Telecom: 0.01, Logistics: 0.012 },
        spreadMultiplier: 1.0,
      },
    ],
  },
  {
    id: 'liquidity_crisis',
    nameFr: 'Crise de liquidité',
    nameEn: 'Liquidity Crisis',
    descriptionFr: 'Écartement brutal des spreads et raréfaction de la profondeur de carnet.',
    descriptionEn: 'Sudden spread widening and thin order-book depth.',
    totalSteps: 12,
    driftPerStep: -0.004,
    volMultiplier: 1.8,
    initialRegime: 'crisis',
    targetReturnPct: -1.0,
    maxAllowedDrawdownPct: 7.5,
    minDiversifiedPositions: 2,
    events: [
      {
        step: 3,
        titleFr: 'Assèchement interbancaire & spreads ×2,5',
        titleEn: 'Interbank funding stress & spreads ×2.5',
        impactFr: 'Forte volatilité ; privilégier les ordres limités et le cash.',
        impactEn: 'High volatility; limit orders and cash buffers are essential.',
        regime: 'crisis',
        shockBySector: { Banking: -0.042, FinTech: -0.05, Logistics: -0.028 },
        spreadMultiplier: 2.5,
      },
      {
        step: 8,
        titleFr: 'Injection de liquidités de la banque centrale',
        titleEn: 'Central bank liquidity facility',
        impactFr: 'Normalisation des carnets et rebond technique.',
        impactEn: 'Order books normalize and technical rebound follows.',
        regime: 'elevated',
        shockBySector: { Banking: 0.028, Insurance: 0.02, Telecom: 0.015 },
        spreadMultiplier: 1.2,
      },
    ],
  },
  {
    id: 'sector_shock',
    nameFr: 'Choc sectoriel',
    nameEn: 'Sector Shock',
    descriptionFr: 'Perturbation majeure sur la chaîne logistique et l’énergie.',
    descriptionEn: 'Major disruption across supply chains and energy.',
    totalSteps: 12,
    driftPerStep: 0.001,
    volMultiplier: 1.35,
    initialRegime: 'elevated',
    targetReturnPct: 1.0,
    maxAllowedDrawdownPct: 5.5,
    minDiversifiedPositions: 3,
    events: [
      {
        step: 4,
        titleFr: 'Congestion maritime temporaire',
        titleEn: 'Temporary maritime congestion',
        impactFr: 'Choc négatif sur la logistique, neutre/positif sur télécoms & assurance.',
        impactEn: 'Negative shock on logistics; neutral/positive on telecom & insurance.',
        regime: 'elevated',
        shockBySector: { Logistics: -0.055, Energy: 0.022, Telecom: 0.014 },
        spreadMultiplier: 1.45,
      },
      {
        step: 9,
        titleFr: 'Réouverture des corridors portuaires',
        titleEn: 'Port corridors reopen',
        impactFr: 'Rattrapage partiel du secteur logistique.',
        impactEn: 'Partial catch-up in logistics.',
        regime: 'calm',
        shockBySector: { Logistics: 0.036 },
        spreadMultiplier: 1.0,
      },
    ],
  },
  {
    id: 'recovery',
    nameFr: 'Reprise économique',
    nameEn: 'Economic Recovery',
    descriptionFr: 'Sortie de creux cyclique : rebond progressif et baisse de volatilité.',
    descriptionEn: 'Post-trough cyclical rebound and normalizing volatility.',
    totalSteps: 12,
    driftPerStep: 0.0045,
    volMultiplier: 1.05,
    initialRegime: 'elevated',
    targetReturnPct: 2.2,
    maxAllowedDrawdownPct: 5.0,
    minDiversifiedPositions: 3,
    events: [
      {
        step: 3,
        titleFr: 'PMI manufacturier repasse au-dessus de 52',
        titleEn: 'Manufacturing PMI crosses back above 52',
        impactFr: 'Rebond cyclique sur la logistique, l’énergie et la banque.',
        impactEn: 'Cyclical rebound in logistics, energy, and banking.',
        regime: 'calm',
        shockBySector: { Logistics: 0.028, Energy: 0.024, Banking: 0.02 },
        spreadMultiplier: 0.95,
      },
      {
        step: 8,
        titleFr: 'Réaccélération du crédit et de l’investissement',
        titleEn: 'Credit and capex re-acceleration',
        impactFr: 'Progression généralisée et spreads serrés.',
        impactEn: 'Broad-based advance with tight spreads.',
        regime: 'calm',
        shockBySector: { FinTech: 0.025, Insurance: 0.016 },
        spreadMultiplier: 0.9,
      },
    ],
  },
];

/**
 * Deterministic Mulberry32 PRNG for reproducible scenarios and unit tests.
 */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function boxMullerNormal(rng: () => number): number {
  const u1 = Math.max(1e-10, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function roundPrice(p: number): number {
  return Math.max(1, Math.round(p * 100) / 100);
}

function roundMoney(v: number): number {
  return Math.round(v * 100) / 100;
}

export class MarketSimulationEngine {
  readonly seed: number;
  readonly scenario: MarketScenario;
  readonly feeBps: number;
  readonly initialCapital: number;

  private rng: () => number;
  private seq = 1;
  private stepCount = 0;
  private regime: VolatilityRegime;
  private spreadMultiplier = 1;
  private cash: number;
  private realizedPnl = 0;
  private totalFees = 0;

  private assets: Map<string, SimulatedAsset> = new Map();
  private books: Map<string, OrderBook> = new Map();
  private priceHistory: Map<string, number[]> = new Map();
  private positions: Map<string, Position> = new Map();
  private trades: TradeFill[] = [];
  private equityHistory: number[] = [];
  private triggeredEvents: EconomicEvent[] = [];

  constructor(options?: {
    seed?: number;
    scenarioId?: ScenarioId;
    initialCapital?: number;
    feeBps?: number;
  }) {
    this.seed = options?.seed ?? 20261126;
    const scenarioId = options?.scenarioId ?? 'bull';
    const found = MARKET_SCENARIOS.find((s) => s.id === scenarioId) ?? MARKET_SCENARIOS[0];
    this.scenario = found;
    this.initialCapital = options?.initialCapital ?? INITIAL_VIRTUAL_CAPITAL;
    this.feeBps = options?.feeBps ?? DEFAULT_FEE_BPS;
    this.rng = createSeededRng(this.seed);
    this.regime = found.initialRegime;
    this.cash = this.initialCapital;

    for (const asset of SIMULATED_ASSETS) {
      this.assets.set(asset.symbol, asset);
      this.priceHistory.set(asset.symbol, [asset.basePrice]);
      this.books.set(asset.symbol, this.buildFreshBook(asset.symbol, asset.basePrice));
    }
    this.equityHistory.push(this.initialCapital);
  }

  private nextId(prefix: string): string {
    const n = this.seq++;
    return `${prefix}-${n}`;
  }

  private buildFreshBook(symbol: string, midPrice: number, restingTraderOrders: BookOrder[] = []): OrderBook {
    const baseHalfSpreadPct =
      this.regime === 'crisis' ? 0.0045 : this.regime === 'elevated' ? 0.0025 : 0.0012;
    const halfSpread = Math.max(0.05, midPrice * baseHalfSpreadPct * this.spreadMultiplier);
    const depthScale = this.regime === 'crisis' ? 0.5 : this.regime === 'elevated' ? 0.8 : 1.0;

    const bids: BookOrder[] = [];
    const asks: BookOrder[] = [];

    for (let lvl = 0; lvl < 5; lvl++) {
      const tick = halfSpread * (1 + lvl * 0.75);
      const bidPrice = roundPrice(midPrice - tick);
      const askPrice = roundPrice(midPrice + tick);
      const baseQty = Math.max(10, Math.round((45 + lvl * 25 + this.rng() * 35) * depthScale));
      bids.push({
        id: this.nextId('MMB'),
        side: 'buy',
        price: bidPrice,
        quantity: baseQty,
        remaining: baseQty,
        timestamp: this.seq++,
        owner: 'mm',
      });
      asks.push({
        id: this.nextId('MMA'),
        side: 'sell',
        price: askPrice,
        quantity: baseQty,
        remaining: baseQty,
        timestamp: this.seq++,
        owner: 'mm',
      });
    }

    for (const o of restingTraderOrders) {
      if (o.remaining > 0) {
        if (o.side === 'buy') bids.push(o);
        else asks.push(o);
      }
    }

    const book: OrderBook = {
      symbol,
      bids,
      asks,
      lastPrice: roundPrice(midPrice),
      spread: 0,
      spreadBps: 0,
      totalBidLiquidity: 0,
      totalAskLiquidity: 0,
    };
    this.sortAndRecomputeBook(book);
    return book;
  }

  private sortAndRecomputeBook(book: OrderBook): void {
    // Strict price-time priority: bids highest price first, then earliest timestamp
    book.bids = book.bids
      .filter((o) => o.remaining > 0)
      .sort((a, b) => (b.price !== a.price ? b.price - a.price : a.timestamp - b.timestamp));
    // Asks lowest price first, then earliest timestamp
    book.asks = book.asks
      .filter((o) => o.remaining > 0)
      .sort((a, b) => (a.price !== b.price ? a.price - b.price : a.timestamp - b.timestamp));

    const bestBid = book.bids[0]?.price ?? book.lastPrice;
    const bestAsk = book.asks[0]?.price ?? book.lastPrice;
    book.spread = roundPrice(Math.max(0, bestAsk - bestBid));
    const mid = (bestBid + bestAsk) / 2;
    book.spreadBps = mid > 0 ? Math.round((book.spread / mid) * 10000) : 0;
    book.totalBidLiquidity = book.bids.reduce((acc, o) => acc + o.remaining, 0);
    book.totalAskLiquidity = book.asks.reduce((acc, o) => acc + o.remaining, 0);
  }

  getStep(): number {
    return this.stepCount;
  }

  getRegime(): VolatilityRegime {
    return this.regime;
  }

  getAssets(): SimulatedAsset[] {
    return SIMULATED_ASSETS;
  }

  getBook(symbol: string): OrderBook | undefined {
    const b = this.books.get(symbol);
    if (!b) return undefined;
    return {
      ...b,
      bids: b.bids.map((o) => ({ ...o })),
      asks: b.asks.map((o) => ({ ...o })),
    };
  }

  getPriceHistory(symbol: string): number[] {
    return [...(this.priceHistory.get(symbol) ?? [])];
  }

  getPositions(): Position[] {
    return [...this.positions.values()].filter((p) => p.quantity > 0).map((p) => ({ ...p }));
  }

  getTrades(): TradeFill[] {
    return this.trades.map((t) => ({ ...t }));
  }

  getTriggeredEvents(): EconomicEvent[] {
    return [...this.triggeredEvents];
  }

  getEquityHistory(): number[] {
    return [...this.equityHistory];
  }

  /**
   * Computes exact mark-to-market portfolio valuation, P&L, and HHI concentration.
   */
  getPortfolioSnapshot(): PortfolioSnapshot {
    let positionsValue = 0;
    let unrealizedPnl = 0;
    const weights: number[] = [];

    for (const pos of this.positions.values()) {
      if (pos.quantity <= 0) continue;
      const book = this.books.get(pos.symbol);
      const mark = book ? book.lastPrice : pos.avgCost;
      const val = pos.quantity * mark;
      positionsValue += val;
      unrealizedPnl += (mark - pos.avgCost) * pos.quantity;
    }

    if (positionsValue > 0) {
      for (const pos of this.positions.values()) {
        if (pos.quantity <= 0) continue;
        const mark = this.books.get(pos.symbol)?.lastPrice ?? pos.avgCost;
        weights.push((pos.quantity * mark) / positionsValue);
      }
    }

    const hhi = weights.length > 0 ? weights.reduce((acc, w) => acc + w * w, 0) : 1;
    const totalEquity = roundMoney(this.cash + positionsValue);
    const returnPct = ((totalEquity - this.initialCapital) / this.initialCapital) * 100;

    return {
      cash: roundMoney(this.cash),
      positionsValue: roundMoney(positionsValue),
      totalEquity,
      realizedPnl: roundMoney(this.realizedPnl),
      unrealizedPnl: roundMoney(unrealizedPnl),
      totalFees: roundMoney(this.totalFees),
      returnPct: Math.round(returnPct * 100) / 100,
      hhi: Math.round(hhi * 1000) / 1000,
      diversifiedCount: weights.length,
    };
  }

  /**
   * Places a market or limit order with strict validation, price-time priority,
   * partial fills, fee accounting, and cash/position conservation.
   */
  placeOrder(req: OrderRequest): OrderResult {
    const book = this.books.get(req.symbol);
    if (!book) {
      return {
        accepted: false,
        reason: 'Actif inconnu / Unknown asset',
        status: 'rejected',
        filledQuantity: 0,
        remainingQuantity: 0,
        avgFillPrice: 0,
        totalFee: 0,
        fills: [],
      };
    }

    if (
      typeof req.quantity !== 'number' ||
      !Number.isFinite(req.quantity) ||
      !Number.isInteger(req.quantity) ||
      req.quantity <= 0
    ) {
      return {
        accepted: false,
        reason: 'Quantité invalide (entier strictement positif requis)',
        status: 'rejected',
        filledQuantity: 0,
        remainingQuantity: 0,
        avgFillPrice: 0,
        totalFee: 0,
        fills: [],
      };
    }

    if (req.type === 'limit') {
      if (
        typeof req.limitPrice !== 'number' ||
        !Number.isFinite(req.limitPrice) ||
        req.limitPrice <= 0
      ) {
        return {
          accepted: false,
          reason: 'Prix limite invalide (strictement positif requis)',
          status: 'rejected',
          filledQuantity: 0,
          remainingQuantity: req.quantity,
          avgFillPrice: 0,
          totalFee: 0,
          fills: [],
        };
      }
    }

    const feeRate = this.feeBps / 10000;

    // Pre-trade checks: no shorting on sell
    if (req.side === 'sell') {
      const currentPos = this.positions.get(req.symbol)?.quantity ?? 0;
      const restingSellQty = book.asks
        .filter((o) => o.owner === 'trader')
        .reduce((acc, o) => acc + o.remaining, 0);
      if (req.quantity > currentPos - restingSellQty) {
        return {
          accepted: false,
          reason: `Position insuffisante : ${currentPos - restingSellQty} actions disponibles`,
          status: 'rejected',
          filledQuantity: 0,
          remainingQuantity: req.quantity,
          avgFillPrice: 0,
          totalFee: 0,
          fills: [],
        };
      }
    }

    // Pre-trade cash check on buy
    const opposingSide = req.side === 'buy' ? book.asks : book.bids;
    if (req.side === 'buy') {
      const refPrice =
        req.type === 'limit'
          ? req.limitPrice!
          : opposingSide[0]?.price ?? book.lastPrice;
      const minRequired = refPrice * (1 + feeRate);
      if (this.cash < minRequired) {
        return {
          accepted: false,
          reason: 'Liquidités insuffisantes pour exécuter cet ordre (frais inclus)',
          status: 'rejected',
          filledQuantity: 0,
          remainingQuantity: req.quantity,
          avgFillPrice: 0,
          totalFee: 0,
          fills: [],
        };
      }
      // For market order, check if full requested notional can be covered or partial fill
      if (req.type === 'limit' && req.quantity * req.limitPrice! * (1 + feeRate) > this.cash + 1e-6) {
        return {
          accepted: false,
          reason: 'Liquidités insuffisantes pour la taille de cet ordre limité',
          status: 'rejected',
          filledQuantity: 0,
          remainingQuantity: req.quantity,
          avgFillPrice: 0,
          totalFee: 0,
          fills: [],
        };
      }
    }

    if (req.type === 'market' && opposingSide.length === 0) {
      return {
        accepted: false,
        reason: 'Carnet vide : aucune liquidité disponible',
        status: 'rejected',
        filledQuantity: 0,
        remainingQuantity: req.quantity,
        avgFillPrice: 0,
        totalFee: 0,
        fills: [],
      };
    }

    const orderId = this.nextId('ORD');
    let remaining = req.quantity;
    const fills: TradeFill[] = [];
    let totalNotional = 0;
    let totalFee = 0;

    // Match against opposing side respecting strict price-time priority
    for (const contra of opposingSide) {
      if (remaining <= 0) break;
      if (contra.remaining <= 0) continue;

      if (req.type === 'limit') {
        if (req.side === 'buy' && contra.price > req.limitPrice!) break;
        if (req.side === 'sell' && contra.price < req.limitPrice!) break;
      }

      let matchQty = Math.min(remaining, contra.remaining);
      if (req.side === 'buy') {
        const maxAffordable = Math.floor(this.cash / (contra.price * (1 + feeRate)));
        if (maxAffordable <= 0) break;
        matchQty = Math.min(matchQty, maxAffordable);
      }

      const notional = roundMoney(matchQty * contra.price);
      const fee = roundMoney(notional * feeRate);
      let realized = 0;

      if (req.side === 'buy') {
        this.cash = roundMoney(this.cash - notional - fee);
        const existing = this.positions.get(req.symbol);
        if (existing && existing.quantity > 0) {
          const newQty = existing.quantity + matchQty;
          const newAvg = (existing.quantity * existing.avgCost + notional) / newQty;
          existing.quantity = newQty;
          existing.avgCost = newAvg;
        } else {
          this.positions.set(req.symbol, {
            symbol: req.symbol,
            quantity: matchQty,
            avgCost: contra.price,
          });
        }
      } else {
        const existing = this.positions.get(req.symbol)!;
        realized = roundMoney((contra.price - existing.avgCost) * matchQty - fee);
        this.realizedPnl = roundMoney(this.realizedPnl + realized);
        this.cash = roundMoney(this.cash + notional - fee);
        existing.quantity -= matchQty;
        if (existing.quantity <= 0) {
          this.positions.delete(req.symbol);
        }
      }

      this.totalFees = roundMoney(this.totalFees + fee);
      contra.remaining -= matchQty;
      remaining -= matchQty;
      totalNotional += notional;
      totalFee = roundMoney(totalFee + fee);
      book.lastPrice = contra.price;

      const fill: TradeFill = {
        id: this.nextId('TRD'),
        orderId,
        symbol: req.symbol,
        side: req.side,
        price: contra.price,
        quantity: matchQty,
        notional,
        fee,
        realizedPnl: realized,
        step: this.stepCount,
        timestamp: this.seq++,
      };
      fills.push(fill);
      this.trades.push(fill);
    }

    // If limit order has remaining qty, rest it on the book
    if (req.type === 'limit' && remaining > 0) {
      const restingOrder: BookOrder = {
        id: orderId,
        side: req.side,
        price: roundPrice(req.limitPrice!),
        quantity: req.quantity,
        remaining,
        timestamp: this.seq++,
        owner: 'trader',
      };
      if (req.side === 'buy') book.bids.push(restingOrder);
      else book.asks.push(restingOrder);
    }

    this.sortAndRecomputeBook(book);
    // Update latest equity point
    const snap = this.getPortfolioSnapshot();
    this.equityHistory[this.equityHistory.length - 1] = snap.totalEquity;

    const filledQuantity = req.quantity - remaining;
    if (filledQuantity === 0 && req.type === 'market') {
      return {
        accepted: false,
        reason: 'Ordre marché non exécuté (liquidités ou profondeur insuffisantes)',
        orderId,
        status: 'rejected',
        filledQuantity: 0,
        remainingQuantity: req.quantity,
        avgFillPrice: 0,
        totalFee: 0,
        fills: [],
      };
    }

    const status =
      remaining === 0 ? 'filled' : filledQuantity > 0 ? 'partial' : 'resting';

    return {
      accepted: true,
      orderId,
      status,
      filledQuantity,
      remainingQuantity: remaining,
      avgFillPrice: filledQuantity > 0 ? roundPrice(totalNotional / filledQuantity) : 0,
      totalFee,
      fills,
    };
  }

  /**
   * Advances the simulation by one session step: triggers scheduled economic events,
   * updates asset prices coherently, refreshes market-maker quotes, and attempts
   * crossing resting trader limit orders if the market moves through them.
   */
  advanceStep(): { step: number; event: EconomicEvent | null; snapshot: PortfolioSnapshot } {
    this.stepCount += 1;
    const ev = this.scenario.events.find((e) => e.step === this.stepCount) ?? null;
    if (ev) {
      this.regime = ev.regime;
      this.spreadMultiplier = ev.spreadMultiplier;
      this.triggeredEvents.push(ev);
    } else {
      // Gently mean-revert spread multiplier toward 1.0
      this.spreadMultiplier = 1 + (this.spreadMultiplier - 1) * 0.75;
    }

    const marketFactor = boxMullerNormal(this.rng);

    for (const asset of SIMULATED_ASSETS) {
      const book = this.books.get(asset.symbol)!;
      const prev = book.lastPrice;
      const idiosyncratic = boxMullerNormal(this.rng);
      const regimeMult =
        this.regime === 'crisis' ? 1.55 : this.regime === 'elevated' ? 1.2 : 1.0;
      const vol = asset.baseVol * this.scenario.volMultiplier * regimeMult;
      const sectorShock = ev?.shockBySector[asset.sector] ?? 0;
      const ret =
        this.scenario.driftPerStep * asset.beta +
        sectorShock +
        vol * (0.65 * asset.beta * marketFactor + 0.75 * idiosyncratic);
      const nextPrice = roundPrice(prev * Math.exp(Math.max(-0.18, Math.min(0.18, ret))));

      const hist = this.priceHistory.get(asset.symbol)!;
      hist.push(nextPrice);

      // Preserve resting trader limit orders and check if new market price crosses them
      const traderResting = [
        ...book.bids.filter((o) => o.owner === 'trader' && o.remaining > 0),
        ...book.asks.filter((o) => o.owner === 'trader' && o.remaining > 0),
      ];
      const stillResting: BookOrder[] = [];

      for (const order of traderResting) {
        const crossed =
          (order.side === 'buy' && nextPrice <= order.price) ||
          (order.side === 'sell' && nextPrice >= order.price);
        if (crossed) {
          this.executeRestingFill(asset.symbol, order, order.price);
        } else {
          stillResting.push(order);
        }
      }

      this.books.set(asset.symbol, this.buildFreshBook(asset.symbol, nextPrice, stillResting));
    }

    const snapshot = this.getPortfolioSnapshot();
    this.equityHistory.push(snapshot.totalEquity);
    return { step: this.stepCount, event: ev, snapshot };
  }

  private executeRestingFill(symbol: string, order: BookOrder, fillPrice: number): void {
    const feeRate = this.feeBps / 10000;
    const qty = order.remaining;
    const notional = roundMoney(qty * fillPrice);
    const fee = roundMoney(notional * feeRate);
    let realized = 0;

    if (order.side === 'buy') {
      if (this.cash < notional + fee) return; // cannot afford anymore
      this.cash = roundMoney(this.cash - notional - fee);
      const existing = this.positions.get(symbol);
      if (existing && existing.quantity > 0) {
        const newQty = existing.quantity + qty;
        existing.avgCost = (existing.quantity * existing.avgCost + notional) / newQty;
        existing.quantity = newQty;
      } else {
        this.positions.set(symbol, { symbol, quantity: qty, avgCost: fillPrice });
      }
    } else {
      const existing = this.positions.get(symbol);
      if (!existing || existing.quantity < qty) return;
      realized = roundMoney((fillPrice - existing.avgCost) * qty - fee);
      this.realizedPnl = roundMoney(this.realizedPnl + realized);
      this.cash = roundMoney(this.cash + notional - fee);
      existing.quantity -= qty;
      if (existing.quantity <= 0) this.positions.delete(symbol);
    }

    this.totalFees = roundMoney(this.totalFees + fee);
    order.remaining = 0;
    this.trades.push({
      id: this.nextId('TRD'),
      orderId: order.id,
      symbol,
      side: order.side,
      price: fillPrice,
      quantity: qty,
      notional,
      fee,
      realizedPnl: realized,
      step: this.stepCount,
      timestamp: this.seq++,
    });
  }

  /**
   * Computes max drawdown percentage over the recorded equity curve.
   */
  getMaxDrawdownPct(): number {
    let peak = this.equityHistory[0] ?? this.initialCapital;
    let maxDd = 0;
    for (const eq of this.equityHistory) {
      if (eq > peak) peak = eq;
      const dd = peak > 0 ? ((peak - eq) / peak) * 100 : 0;
      if (dd > maxDd) maxDd = dd;
    }
    return Math.round(maxDd * 100) / 100;
  }

  /**
   * Computes the pedagogical Trading Day closing report & multi-criteria score.
   * Rewards balanced risk-adjusted management and penalizes reckless concentration.
   */
  computeTradingDayScore(): TradingDayScore {
    const snap = this.getPortfolioSnapshot();
    const maxDd = this.getMaxDrawdownPct();
    const feesPct = (snap.totalFees / this.initialCapital) * 100;

    // 1. Return component (0..30)
    const relReturn = snap.returnPct - this.scenario.targetReturnPct;
    const returnScore = Math.max(0, Math.min(30, Math.round(20 + relReturn * 3)));

    // 2. Risk control component (0..30)
    const ddRatio = maxDd / Math.max(1, this.scenario.maxAllowedDrawdownPct);
    const riskScore = Math.max(0, Math.min(30, Math.round(30 * (1 - Math.max(0, ddRatio - 0.35) * 0.85))));

    // 3. Diversification component (0..25)
    let diversificationScore = 10;
    if (snap.diversifiedCount >= this.scenario.minDiversifiedPositions && snap.hhi <= 0.45) {
      diversificationScore = 25;
    } else if (snap.diversifiedCount >= 2 && snap.hhi <= 0.65) {
      diversificationScore = 18;
    } else if (snap.diversifiedCount === 1 && snap.positionsValue > this.initialCapital * 0.5) {
      diversificationScore = 5;
    }

    // 4. Cost discipline (0..15)
    const costScore = Math.max(0, Math.min(15, Math.round(15 - feesPct * 12)));

    // Anti-speculation penalty: >80% in a single volatile asset or drawdown > 1.5x limit
    let speculationPenalty = 0;
    if (snap.diversifiedCount === 1 && snap.positionsValue > this.initialCapital * 0.75) {
      speculationPenalty += 12;
    }
    if (maxDd > this.scenario.maxAllowedDrawdownPct * 1.5) {
      speculationPenalty += 10;
    }

    const totalScore = Math.max(
      0,
      Math.min(100, returnScore + riskScore + diversificationScore + costScore - speculationPenalty)
    );

    const grade: TradingDayScore['grade'] =
      totalScore >= 88
        ? 'A+'
        : totalScore >= 76
          ? 'A'
          : totalScore >= 62
            ? 'B'
            : totalScore >= 48
              ? 'C'
              : 'D';

    const objectivesMet = {
      positiveOrTargetReturn: snap.returnPct >= this.scenario.targetReturnPct,
      drawdownControlled: maxDd <= this.scenario.maxAllowedDrawdownPct,
      diversified: snap.diversifiedCount >= this.scenario.minDiversifiedPositions,
      costControlled: feesPct <= 0.5,
    };

    const summaryFr =
      totalScore >= 76
        ? `Gestion disciplinée sur le scénario « ${this.scenario.nameFr} » : rendement ${snap.returnPct.toFixed(2)}%, drawdown max ${maxDd.toFixed(2)}%, ${snap.diversifiedCount} lignes en portefeuille.`
        : `Séance formatrice sur « ${this.scenario.nameFr} » : surveillez la diversification (${snap.diversifiedCount} lignes) et la maîtrise du drawdown (${maxDd.toFixed(2)}%).`;

    const summaryEn =
      totalScore >= 76
        ? `Disciplined portfolio management in "${this.scenario.nameEn}": return ${snap.returnPct.toFixed(2)}%, max drawdown ${maxDd.toFixed(2)}%, ${snap.diversifiedCount} holdings.`
        : `Instructive session in "${this.scenario.nameEn}": watch diversification (${snap.diversifiedCount} holdings) and drawdown control (${maxDd.toFixed(2)}%).`;

    return {
      totalScore,
      grade,
      returnScore,
      riskScore,
      diversificationScore,
      costScore,
      returnPct: snap.returnPct,
      maxDrawdownPct: maxDd,
      feesPctOfCapital: Math.round(feesPct * 1000) / 1000,
      diversifiedPositions: snap.diversifiedCount,
      objectivesMet,
      speculationPenalty,
      summaryFr,
      summaryEn,
    };
  }
}
