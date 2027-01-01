/**
 * v21 "DR — THE FINANCIAL MUSE" Pure Financial & Interactive Engines
 * - The Butterfly Effect (documented 2-step linear impulse propagation with damping)
 * - Market City (scenario-linked 3D/2D financial skyline + fictional portfolio builder)
 * - The Financial Mystery (fictional internal-control dossier, board & timeline engine)
 * All figures are explicitly pedagogical / simulated — never forecasts or live market data.
 */

export type ShockVariableId =
  | 'inflation'
  | 'interestRates'
  | 'growth'
  | 'volatility'
  | 'fx'
  | 'sectorShock'
  | 'liquidity';

export type NodeId =
  | 'equities'
  | 'bonds'
  | 'corporates'
  | 'banks'
  | 'consumption'
  | 'commodities'
  | 'portfolios'
  | 'risks';

export type RelationEpistemicTag = 'causal-hypothesis' | 'correlation' | 'pedagogical-assumption';

export interface ButterflyShockSpec {
  id: ShockVariableId;
  labelFr: string;
  labelEn: string;
  unitHintFr: string;
  unitHintEn: string;
  plainSummaryFr: string;
  plainSummaryEn: string;
}

export interface ButterflyNodeResult {
  id: NodeId;
  labelFr: string;
  labelEn: string;
  x: number;
  y: number;
  direct: number;
  indirect: number;
  total: number;
  radius: number;
  tone: 'gain' | 'loss' | 'neutral';
}

export interface ButterflyEdgeResult {
  from: NodeId;
  to: NodeId;
  weight: number;
  propagatedImpact: number;
  tag: RelationEpistemicTag;
  labelFr: string;
  labelEn: string;
}

export interface ButterflyResult {
  variable: ShockVariableId;
  intensity: number;
  damping: number;
  nodes: ButterflyNodeResult[];
  edges: ButterflyEdgeResult[];
  systemStressIndex: number; // 0..100 pedagogical composite
  explanationFr: string;
  explanationEn: string;
  disclaimerFr: string;
  disclaimerEn: string;
}

export const BUTTERFLY_VARIABLES: ButterflyShockSpec[] = [
  {
    id: 'inflation',
    labelFr: 'Inflation',
    labelEn: 'Inflation',
    unitHintFr: '+100 bps IPC',
    unitHintEn: '+100 bps CPI',
    plainSummaryFr: 'Une hausse de l’inflation érode le pouvoir d’achat, pèse sur les obligations et pousse les matières premières à la hausse.',
    plainSummaryEn: 'Higher inflation erodes purchasing power, pressures bond prices, and lifts commodity prices.',
  },
  {
    id: 'interestRates',
    labelFr: 'Taux d’intérêt',
    labelEn: 'Interest Rates',
    unitHintFr: '+100 bps taux directeur',
    unitHintEn: '+100 bps policy rate',
    plainSummaryFr: 'La hausse des taux renchérit le crédit, compresse les valorisations obligataires/actions mais soutient initialement les marges bancaires.',
    plainSummaryEn: 'Higher rates raise borrowing costs and compress bond/equity multiples while initially supporting bank net interest margins.',
  },
  {
    id: 'growth',
    labelFr: 'Croissance économique',
    labelEn: 'Economic Growth',
    unitHintFr: '+1% PIB réel',
    unitHintEn: '+1% real GDP',
    plainSummaryFr: 'Une accélération de la croissance stimule les bénéfices des entreprises, la consommation et les marchés actions.',
    plainSummaryEn: 'Faster GDP growth boosts corporate earnings, household consumption, and equity markets.',
  },
  {
    id: 'volatility',
    labelFr: 'Volatilité',
    labelEn: 'Volatility',
    unitHintFr: '+10 pts VIX simulé',
    unitHintEn: '+10 pts simulated VIX',
    plainSummaryFr: 'Un pic de volatilité augmente les primes de risque, réduit l’appétit pour les actions et renforce la recherche de liquidité.',
    plainSummaryEn: 'A volatility spike raises risk premia, weighs on equities, and drives flight-to-safety rebalancing.',
  },
  {
    id: 'fx',
    labelFr: 'Taux de change (FX)',
    labelEn: 'FX Shock',
    unitHintFr: '±5% devise de référence',
    unitHintEn: '±5% reference FX',
    plainSummaryFr: 'Un choc de change modifie la compétitivité des entreprises exportatrices, le coût des matières premières importées et le risque de bilan.',
    plainSummaryEn: 'An FX shift alters exporter competitiveness, imported commodity costs, and balance-sheet translation risk.',
  },
  {
    id: 'sectorShock',
    labelFr: 'Choc sectoriel',
    labelEn: 'Sector Shock',
    unitHintFr: 'Tension chaîne logistique',
    unitHintEn: 'Supply-chain disruption',
    plainSummaryFr: 'Un choc sectoriel ciblé renchérit les intrants, compresse les marges des entreprises et se propage aux portefeuilles peu diversifiés.',
    plainSummaryEn: 'A targeted sector shock raises input costs, squeezes corporate margins, and spills over into concentrated portfolios.',
  },
  {
    id: 'liquidity',
    labelFr: 'Liquidité',
    labelEn: 'Liquidity',
    unitHintFr: 'Resserr. / Injection',
    unitHintEn: 'Tightening / Injection',
    plainSummaryFr: 'Un retrait de liquidité élargit les spreads de crédit, fragilise les banques et amplifie la baisse simultanée des actifs risqués.',
    plainSummaryEn: 'Liquidity tightening widens credit spreads, pressures banks, and amplifies cross-asset drawdowns.',
  },
];

const NODE_META: Record<NodeId, { labelFr: string; labelEn: string; x: number; y: number }> = {
  equities: { labelFr: 'Marchés Actions', labelEn: 'Equities', x: 185, y: 78 },
  bonds: { labelFr: 'Obligations', labelEn: 'Bonds', x: 435, y: 78 },
  corporates: { labelFr: 'Entreprises', labelEn: 'Corporates', x: 105, y: 195 },
  banks: { labelFr: 'Banques', labelEn: 'Banks', x: 310, y: 175 },
  consumption: { labelFr: 'Consommation', labelEn: 'Consumption', x: 515, y: 195 },
  commodities: { labelFr: 'Matières Premières', labelEn: 'Commodities', x: 185, y: 310 },
  portfolios: { labelFr: 'Portefeuilles', labelEn: 'Portfolios', x: 310, y: 295 },
  risks: { labelFr: 'Risques Financiers', labelEn: 'Financial Risks', x: 450, y: 310 },
};

// Direct 1st-order pedagogical impulse vector per shock variable (unit shock = +1.0)
export const BUTTERFLY_DIRECT_MATRIX: Record<ShockVariableId, Record<NodeId, number>> = {
  inflation: {
    equities: -0.35,
    bonds: -0.75,
    corporates: -0.25,
    banks: 0.1,
    consumption: -0.55,
    commodities: 0.72,
    portfolios: -0.4,
    risks: 0.58,
  },
  interestRates: {
    equities: -0.5,
    bonds: -0.82,
    corporates: -0.45,
    banks: 0.35,
    consumption: -0.38,
    commodities: -0.22,
    portfolios: -0.48,
    risks: 0.45,
  },
  growth: {
    equities: 0.72,
    bonds: -0.18,
    corporates: 0.78,
    banks: 0.42,
    consumption: 0.68,
    commodities: 0.45,
    portfolios: 0.55,
    risks: -0.35,
  },
  volatility: {
    equities: -0.65,
    bonds: 0.25,
    corporates: -0.3,
    banks: -0.4,
    consumption: -0.2,
    commodities: 0.15,
    portfolios: -0.52,
    risks: 0.85,
  },
  fx: {
    equities: -0.18,
    bonds: -0.2,
    corporates: -0.35,
    banks: -0.15,
    consumption: -0.28,
    commodities: 0.52,
    portfolios: -0.22,
    risks: 0.42,
  },
  sectorShock: {
    equities: -0.42,
    bonds: -0.12,
    corporates: -0.68,
    banks: -0.28,
    consumption: -0.32,
    commodities: 0.48,
    portfolios: -0.38,
    risks: 0.56,
  },
  liquidity: {
    equities: -0.6,
    bonds: -0.45,
    corporates: -0.48,
    banks: -0.72,
    consumption: -0.25,
    commodities: -0.3,
    portfolios: -0.58,
    risks: 0.8,
  },
};

export interface StructuralEdgeSpec {
  from: NodeId;
  to: NodeId;
  weight: number;
  tag: RelationEpistemicTag;
  labelFr: string;
  labelEn: string;
}

// Documented 2nd-order inter-node propagation graph (damped by 0.45)
export const BUTTERFLY_STRUCTURAL_EDGES: StructuralEdgeSpec[] = [
  { from: 'corporates', to: 'equities', weight: 0.55, tag: 'causal-hypothesis', labelFr: 'Résultats → Valorisation', labelEn: 'Earnings → Valuation' },
  { from: 'consumption', to: 'corporates', weight: 0.48, tag: 'causal-hypothesis', labelFr: 'Demande → Chiffre d’affaires', labelEn: 'Demand → Revenue' },
  { from: 'banks', to: 'corporates', weight: 0.42, tag: 'causal-hypothesis', labelFr: 'Crédit → Investissement', labelEn: 'Credit → Capex' },
  { from: 'bonds', to: 'banks', weight: 0.36, tag: 'correlation', labelFr: 'Portefeuille obligataire', labelEn: 'Bond book valuation' },
  { from: 'equities', to: 'portfolios', weight: 0.52, tag: 'causal-hypothesis', labelFr: 'Exposition actions', labelEn: 'Equity allocation' },
  { from: 'bonds', to: 'portfolios', weight: 0.38, tag: 'causal-hypothesis', labelFr: 'Exposition taux', labelEn: 'Duration exposure' },
  { from: 'commodities', to: 'corporates', weight: -0.3, tag: 'pedagogical-assumption', labelFr: 'Coût des intrants', labelEn: 'Input cost pressure' },
  { from: 'commodities', to: 'consumption', weight: -0.25, tag: 'pedagogical-assumption', labelFr: 'Facture énergétique', labelEn: 'Energy bill' },
  { from: 'banks', to: 'risks', weight: -0.45, tag: 'causal-hypothesis', labelFr: 'Canal systémique bancaire', labelEn: 'Banking systemic channel' },
  { from: 'portfolios', to: 'risks', weight: -0.4, tag: 'correlation', labelFr: 'Drawdown → VaR / Stress', labelEn: 'Drawdown → VaR / Stress' },
  { from: 'equities', to: 'consumption', weight: 0.22, tag: 'pedagogical-assumption', labelFr: 'Effet richesse', labelEn: 'Wealth effect' },
];

export const BUTTERFLY_DAMPING = 0.45;

export function runButterflyEffect(variable: ShockVariableId, rawIntensity: number): ButterflyResult {
  const intensity = Math.max(-2, Math.min(2, Number.isFinite(rawIntensity) ? rawIntensity : 1));
  const directVec = BUTTERFLY_DIRECT_MATRIX[variable];
  const nodeIds = Object.keys(NODE_META) as NodeId[];

  const direct: Record<NodeId, number> = {} as Record<NodeId, number>;
  const indirect: Record<NodeId, number> = {} as Record<NodeId, number>;

  for (const id of nodeIds) {
    direct[id] = Number((directVec[id] * intensity).toFixed(3));
    indirect[id] = 0;
  }

  const edges: ButterflyEdgeResult[] = BUTTERFLY_STRUCTURAL_EDGES.map((e) => {
    const propagated = BUTTERFLY_DAMPING * e.weight * direct[e.from];
    indirect[e.to] += propagated;
    return {
      from: e.from,
      to: e.to,
      weight: e.weight,
      propagatedImpact: Number(propagated.toFixed(3)),
      tag: e.tag,
      labelFr: e.labelFr,
      labelEn: e.labelEn,
    };
  });

  const nodes: ButterflyNodeResult[] = nodeIds.map((id) => {
    const d1 = direct[id];
    const d2 = Number(indirect[id].toFixed(3));
    const total = Number((d1 + d2).toFixed(3));
    // For the "risks" node, a positive total means HIGHER financial risk (loss/warning tone)
    const isRiskNode = id === 'risks';
    const tone: 'gain' | 'loss' | 'neutral' =
      Math.abs(total) < 0.08
        ? 'neutral'
        : isRiskNode
          ? total > 0
            ? 'loss'
            : 'gain'
          : total > 0
            ? 'gain'
            : 'loss';

    return {
      id,
      labelFr: NODE_META[id].labelFr,
      labelEn: NODE_META[id].labelEn,
      x: NODE_META[id].x,
      y: NODE_META[id].y,
      direct: d1,
      indirect: d2,
      total,
      radius: Number((22 + Math.min(18, Math.abs(total) * 14)).toFixed(1)),
      tone,
    };
  });

  const riskNode = nodes.find((n) => n.id === 'risks')!;
  const systemStressIndex = Math.round(Math.max(0, Math.min(100, 35 + riskNode.total * 35)));
  const spec = BUTTERFLY_VARIABLES.find((v) => v.id === variable)!;

  return {
    variable,
    intensity,
    damping: BUTTERFLY_DAMPING,
    nodes,
    edges,
    systemStressIndex,
    explanationFr: spec.plainSummaryFr,
    explanationEn: spec.plainSummaryEn,
    disclaimerFr: 'Modèle pédagogique à matrice d’impulsion linéaire (élasticités illustratives, non des prévisions financières).',
    disclaimerEn: 'Pedagogical linear impulse-matrix model (illustrative elasticities, not financial forecasts).',
  };
}

// ============================================================================
// 2. MARKET CITY — FINANCIAL DATA IN MOTION (linked to Butterfly scenarios)
// ============================================================================

export type CitySector = 'Banque & Finance' | 'Industrie & Matières' | 'Tech & Télécoms' | 'Infrastructures';

export interface MarketCityBuilding {
  id: string;
  ticker: string;
  nameFr: string;
  nameEn: string;
  sector: CitySector;
  marketCapBnMAD: number; // Defines building height
  perfPct: number; // Defines building color (gain/neutral/loss)
  volumeM: number; // Defines building activity pulse
  beta: number;
  peRatio: number;
  x: number; // 3D grid X
  z: number; // 3D grid Z
  sparkline: number[];
}

interface BaseCityAsset {
  id: string;
  ticker: string;
  nameFr: string;
  nameEn: string;
  sector: CitySector;
  baseCapBn: number;
  basePerf: number;
  baseVolM: number;
  beta: number;
  peRatio: number;
  x: number;
  z: number;
  sens: { equities: number; bonds: number; corporates: number; banks: number; commodities: number };
}

const BASE_CITY_ASSETS: BaseCityAsset[] = [
  { id: 'atw-sim', ticker: 'DRBK', nameFr: 'Banque Atlantique (Sim.)', nameEn: 'Atlantic Bank (Sim.)', sector: 'Banque & Finance', baseCapBn: 98, basePerf: 1.8, baseVolM: 42, beta: 0.95, peRatio: 13.4, x: -3.0, z: -1.6, sens: { equities: 0.4, bonds: 0.2, corporates: 0.2, banks: 0.9, commodities: 0 } },
  { id: 'ins-sim', ticker: 'ATLA', nameFr: 'Assurance Atlas (Sim.)', nameEn: 'Atlas Insurance (Sim.)', sector: 'Banque & Finance', baseCapBn: 46, basePerf: 1.1, baseVolM: 19, beta: 0.72, peRatio: 15.1, x: -1.0, z: -1.6, sens: { equities: 0.25, bonds: 0.65, corporates: 0.1, banks: 0.5, commodities: 0 } },
  { id: 'min-sim', ticker: 'PHOS', nameFr: 'Phosphates & Chimie (Sim.)', nameEn: 'Phosphates & Chem (Sim.)', sector: 'Industrie & Matières', baseCapBn: 84, basePerf: 2.4, baseVolM: 36, beta: 1.18, peRatio: 11.8, x: 1.0, z: -1.6, sens: { equities: 0.35, bonds: 0, corporates: 0.45, banks: 0, commodities: 0.85 } },
  { id: 'mat-sim', ticker: 'CIMR', nameFr: 'Matériaux & BTP (Sim.)', nameEn: 'Materials & Build (Sim.)', sector: 'Industrie & Matières', baseCapBn: 38, basePerf: -0.4, baseVolM: 15, beta: 0.88, peRatio: 14.2, x: 3.0, z: -1.6, sens: { equities: 0.3, bonds: -0.1, corporates: 0.7, banks: 0.15, commodities: -0.35 } },
  { id: 'tel-sim', ticker: 'MRTC', nameFr: 'Télécoms Maghreb (Sim.)', nameEn: 'Maghreb Telecom (Sim.)', sector: 'Tech & Télécoms', baseCapBn: 76, basePerf: 0.6, baseVolM: 31, beta: 0.68, peRatio: 16.5, x: -3.0, z: 1.6, sens: { equities: 0.45, bonds: 0.25, corporates: 0.35, banks: 0, commodities: 0 } },
  { id: 'fin-sim', ticker: 'FINT', nameFr: 'Paiements & Fintech (Sim.)', nameEn: 'Payments & Fintech (Sim.)', sector: 'Tech & Télécoms', baseCapBn: 34, basePerf: 3.2, baseVolM: 28, beta: 1.38, peRatio: 24.0, x: -1.0, z: 1.6, sens: { equities: 0.8, bonds: 0.3, corporates: 0.4, banks: 0.2, commodities: 0 } },
  { id: 'prt-sim', ticker: 'LOGI', nameFr: 'Port & Logistique (Sim.)', nameEn: 'Port & Logistics (Sim.)', sector: 'Infrastructures', baseCapBn: 64, basePerf: 2.1, baseVolM: 27, beta: 0.92, peRatio: 15.8, x: 1.0, z: 1.6, sens: { equities: 0.4, bonds: 0.1, corporates: 0.65, banks: 0.1, commodities: 0.2 } },
  { id: 'nrg-sim', ticker: 'PNRG', nameFr: 'Énergie Renouvelable (Sim.)', nameEn: 'Renewable Energy (Sim.)', sector: 'Infrastructures', baseCapBn: 52, basePerf: 1.5, baseVolM: 23, beta: 0.84, peRatio: 17.2, x: 3.0, z: 1.6, sens: { equities: 0.35, bonds: 0.35, corporates: 0.35, banks: 0, commodities: 0.45 } },
];

export function buildMarketCity(
  variable: ShockVariableId,
  intensity: number,
  sectorFilter: CitySector | 'ALL' = 'ALL'
): { buildings: MarketCityBuilding[]; butterfly: ButterflyResult } {
  const butterfly = runButterflyEffect(variable, intensity);
  const byId = Object.fromEntries(butterfly.nodes.map((n) => [n.id, n.total])) as Record<NodeId, number>;

  const buildings: MarketCityBuilding[] = BASE_CITY_ASSETS.filter(
    (a) => sectorFilter === 'ALL' || a.sector === sectorFilter
  ).map((a, idx) => {
    const macroShift =
      a.sens.equities * byId.equities +
      a.sens.bonds * byId.bonds +
      a.sens.corporates * byId.corporates +
      a.sens.banks * byId.banks +
      a.sens.commodities * byId.commodities;

    const perfPct = Number((a.basePerf + macroShift * 3.8).toFixed(2));
    const marketCapBnMAD = Number(Math.max(12, a.baseCapBn * (1 + perfPct / 100)).toFixed(1));
    const volumeM = Number(Math.max(5, a.baseVolM * (1 + Math.abs(macroShift) * 0.45)).toFixed(1));

    // Deterministic pedagogical 12-point sparkline ending at base + perfPct
    const sparkline: number[] = [];
    for (let t = 0; t < 12; t++) {
      const frac = t / 11;
      const wave = Math.sin((t + idx * 1.3) * 0.9) * 0.65;
      sparkline.push(Number((100 + perfPct * frac + wave * (1 - frac * 0.4)).toFixed(2)));
    }

    return {
      id: a.id,
      ticker: a.ticker,
      nameFr: a.nameFr,
      nameEn: a.nameEn,
      sector: a.sector,
      marketCapBnMAD,
      perfPct,
      volumeM,
      beta: a.beta,
      peRatio: a.peRatio,
      x: a.x,
      z: a.z,
      sparkline,
    };
  });

  return { buildings, butterfly };
}

export function evaluateCityPortfolio(
  buildings: MarketCityBuilding[],
  selectedIds: string[]
): {
  count: number;
  weightedPerfPct: number;
  avgBeta: number;
  totalCapBnMAD: number;
  sectorCount: number;
} {
  const chosen = buildings.filter((b) => selectedIds.includes(b.id));
  if (chosen.length === 0) {
    return { count: 0, weightedPerfPct: 0, avgBeta: 0, totalCapBnMAD: 0, sectorCount: 0 };
  }
  const weightedPerfPct = Number(
    (chosen.reduce((acc, b) => acc + b.perfPct, 0) / chosen.length).toFixed(2)
  );
  const avgBeta = Number(
    (chosen.reduce((acc, b) => acc + b.beta, 0) / chosen.length).toFixed(2)
  );
  const totalCapBnMAD = Number(chosen.reduce((acc, b) => acc + b.marketCapBnMAD, 0).toFixed(1));
  const sectorCount = new Set(chosen.map((b) => b.sector)).size;
  return { count: chosen.length, weightedPerfPct, avgBeta, totalCapBnMAD, sectorCount };
}

// ============================================================================
// 3. THE FINANCIAL MYSTERY — INTERNAL CONTROL INVESTIGATION ENGINE (FICTIONAL)
// ============================================================================

export interface MysteryDossier {
  id: string;
  code: string;
  titleFr: string;
  titleEn: string;
  dateLabel: string;
  amountMAD: string;
  excerptFr: string;
  excerptEn: string;
  clueId: string;
  isAnomaly: boolean;
  clueLabelFr: string;
  clueLabelEn: string;
  hintFr: string;
  hintEn: string;
}

export const MYSTERY_DOSSIERS: MysteryDossier[] = [
  {
    id: 'doc-vendor',
    code: 'DOC-01 · FICHE TIERS',
    titleFr: 'Création Fournisseur « Nexa-Transit SARL »',
    titleEn: 'Vendor Creation "Nexa-Transit SARL"',
    dateLabel: '14 Oct · 17h42',
    amountMAD: 'RIB nouveau',
    excerptFr: 'Fournisseur créé dans le référentiel par le même opérateur qui valide les bons à payer, sans extrait RC ni validation achats.',
    excerptEn: 'Vendor created in master data by the same operator who approves payment vouchers, with no trade registry or procurement sign-off.',
    clueId: 'clue-sod',
    isAnomaly: true,
    clueLabelFr: 'Cumul de fonctions (Création tiers + Validation)',
    clueLabelEn: 'Segregation of Duties breach (Vendor creation + Approval)',
    hintFr: 'Vérifiez qui a créé le fournisseur et qui a validé le paiement : la séparation des tâches est-elle respectée ?',
    hintEn: 'Check who created the vendor and who approved payment: is segregation of duties respected?',
  },
  {
    id: 'doc-po',
    code: 'DOC-02 · BON DE COMMANDE',
    titleFr: 'BC #4410 — Prestation Logistique Standard',
    titleEn: 'PO #4410 — Standard Logistics Service',
    dateLabel: '15 Oct · 09h15',
    amountMAD: '240 000 MAD',
    excerptFr: 'Seuil d’autorisation Direction Financière fixé à 250 000 MAD. Deux bons de commande consécutifs de 240 000 MAD chacun émis le même matin.',
    excerptEn: 'CFO sign-off threshold is 250,000 MAD. Two consecutive purchase orders of 240,000 MAD each were issued the same morning.',
    clueId: 'clue-split',
    isAnomaly: true,
    clueLabelFr: 'Fractionnement sous seuil (2 × 240 kMAD < 250 kMAD)',
    clueLabelEn: 'Threshold splitting (2 × 240 kMAD < 250 kMAD)',
    hintFr: 'Comparez le montant de chaque bon (240 kMAD) au seuil de validation CFO (250 kMAD).',
    hintEn: 'Compare each PO amount (240 kMAD) to the 250 kMAD CFO approval threshold.',
  },
  {
    id: 'doc-bank',
    code: 'DOC-03 · RELEVÉ BANCAIRE',
    titleFr: 'Exécution de 2 virements vers RIB #884-NT',
    titleEn: '2 Wire Transfers to IBAN #884-NT',
    dateLabel: '16 Oct · 11h05',
    amountMAD: '480 000 MAD',
    excerptFr: 'Deux virements de 240 000 MAD exécutés à 4 minutes d’intervalle portant la même référence facture #INV-884.',
    excerptEn: 'Two 240,000 MAD wires executed 4 minutes apart citing the exact same invoice reference #INV-884.',
    clueId: 'clue-dup',
    isAnomaly: true,
    clueLabelFr: 'Doublon de paiement sur facture #INV-884',
    clueLabelEn: 'Duplicate payment on invoice #INV-884',
    hintFr: 'Observez le numéro de facture sur les deux virements bancaires.',
    hintEn: 'Check the invoice reference cited on both wire transfers.',
  },
  {
    id: 'doc-receipt',
    code: 'DOC-04 · RAPPORT RÉCEPTION',
    titleFr: 'Contrôle Entrepôt Tanger — Livraison #L-902',
    titleEn: 'Tangier Warehouse Control — Delivery #L-902',
    dateLabel: '15 Oct · 16h30',
    amountMAD: '1 livraison réelle',
    excerptFr: 'L’équipe entrepôt confirme une seule livraison conforme valorisée à 240 000 MAD ; aucune seconde prestation enregistrée.',
    excerptEn: 'Warehouse confirms one valid delivery valued at 240,000 MAD; no second service was ever received.',
    clueId: 'clue-3way',
    isAnomaly: false,
    clueLabelFr: 'Preuve de rapprochement 3-Way Match (1 seule réception)',
    clueLabelEn: '3-Way Match proof (only 1 physical receipt)',
    hintFr: 'Ce document est conforme : il sert de preuve pour démontrer que le second paiement n’a aucune contrepartie physique.',
    hintEn: 'This document is clean: it proves the second wire had no physical delivery behind it.',
  },
];

export const MYSTERY_CHRONOLOGY_IDS = ['doc-vendor', 'doc-po', 'doc-receipt', 'doc-bank'] as const;

export interface MysteryEvaluation {
  anomaliesFound: number;
  anomaliesTotal: number;
  falsePositives: number;
  timelineCorrect: boolean;
  solved: boolean;
  score: number;
  recommendedProjectId: string;
  conclusionFr: string;
  conclusionEn: string;
}

export function evaluateMysteryBoard(
  pinnedAnomalyClueIds: string[],
  timelineOrder: string[]
): MysteryEvaluation {
  const realAnomalyIds = MYSTERY_DOSSIERS.filter((d) => d.isAnomaly).map((d) => d.clueId);
  const pinnedSet = new Set(pinnedAnomalyClueIds);

  const anomaliesFound = realAnomalyIds.filter((id) => pinnedSet.has(id)).length;
  const falsePositives = Array.from(pinnedSet).filter((id) => !realAnomalyIds.includes(id)).length;
  const timelineCorrect =
    timelineOrder.length === MYSTERY_CHRONOLOGY_IDS.length &&
    MYSTERY_CHRONOLOGY_IDS.every((id, i) => timelineOrder[i] === id);

  const solved = anomaliesFound === realAnomalyIds.length && falsePositives === 0 && timelineCorrect;
  const score = Math.max(
    0,
    Math.min(100, Math.round((anomaliesFound / realAnomalyIds.length) * 65 + (timelineCorrect ? 35 : 0) - falsePositives * 15))
  );

  return {
    anomaliesFound,
    anomaliesTotal: realAnomalyIds.length,
    falsePositives,
    timelineCorrect,
    solved,
    score,
    recommendedProjectId: 'diagnostic-ocp',
    conclusionFr: solved
      ? 'Enquête résolue ! Trois contrôles clés auraient bloqué l’écart de 240 kMAD : séparation des tâches (création tiers vs paiement), détection de fractionnement sous seuil et rapprochement 3-way match (BC / Réception / Facture).'
      : 'Poursuivez l’analyse : épinglez les 3 anomalies réelles sur le tableau (sans confondre le bon de réception conforme) et rétablissez la chronologie exacte des 4 pièces.',
    conclusionEn: solved
      ? 'Case solved! Three core controls would have stopped the 240 kMAD leakage: Segregation of Duties (vendor setup vs. payment), split-PO threshold detection, and 3-way matching (PO / Receipt / Invoice).'
      : 'Keep investigating: pin the 3 true anomalies on the board (without flagging the clean warehouse receipt) and restore the exact chronological order of the 4 documents.',
  };
}
