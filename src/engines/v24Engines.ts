/**
 * v24 "DOUAE RAHMANI — ULTRA INTERACTIVE EXPERIENCE"
 * "Every scroll tells a story. Every click reveals something new."
 * Pure deterministic TypeScript engines (unit-tested, zero fabricated facts).
 */

import type { CaseStudy, Certification, Lang, TimelineStep } from '../data/types';
import { CANONICAL_TOOLS_V23, SKILL_GROUPS_V23 } from './v23Engines.ts';

export const TOTAL_CAPITAL_MAD = 100_000;

export type AssetClassId =
  | 'actions-maroc'
  | 'obligations-bdt'
  | 'immo-opci'
  | 'or-matieres'
  | 'tresorerie-opcvm';

export interface AssetClassSpec {
  id: AssetClassId;
  labelFr: string;
  labelEn: string;
  shortFr: string;
  shortEn: string;
  color: string;
  baseReturnPct: number;
  baseVolPct: number;
  sensitivities: { crisis: number; inflation: number; growth: number; volatility: number };
  noteFr: string;
  noteEn: string;
}

export const ASSET_CLASSES_V24: AssetClassSpec[] = [
  {
    id: 'actions-maroc',
    labelFr: 'Actions & Croissance (MASI)',
    labelEn: 'Equities & Growth (MASI)',
    shortFr: 'Actions', shortEn: 'Equities', color: '#702D4B',
    baseReturnPct: 8.6, baseVolPct: 16.5,
    sensitivities: { crisis: -18.5, inflation: -3.2, growth: 7.4, volatility: -6.8 },
    noteFr: 'Rendement espéré élevé, sensibilité forte au cycle économique et à la volatilité.',
    noteEn: 'Higher expected return with stronger sensitivity to economic cycles and volatility.',
  },
  {
    id: 'obligations-bdt',
    labelFr: 'Obligations & Bons du Trésor',
    labelEn: 'Government Bonds (BDT)',
    shortFr: 'Obligations', shortEn: 'Bonds', color: '#B76E91',
    baseReturnPct: 4.1, baseVolPct: 5.4,
    sensitivities: { crisis: 2.8, inflation: -5.4, growth: -1.1, volatility: 1.6 },
    noteFr: 'Amortisseur en période de crise, sensible aux hausses de taux et à l’inflation.',
    noteEn: 'Crisis stabilizer, sensitive to rate hikes and inflation surprises.',
  },
  {
    id: 'immo-opci',
    labelFr: 'Immobilier & OPCI',
    labelEn: 'Real Estate & OPCI',
    shortFr: 'OPCI', shortEn: 'Real Estate', color: '#C9A87C',
    baseReturnPct: 6.2, baseVolPct: 9.8,
    sensitivities: { crisis: -7.5, inflation: 3.1, growth: 3.8, volatility: -2.4 },
    noteFr: 'Actif réel offrant une indexation partielle à l’inflation et un rendement locatif.',
    noteEn: 'Real asset offering partial inflation pass-through and rental yield.',
  },
  {
    id: 'or-matieres',
    labelFr: 'Or & Valeurs Refuges',
    labelEn: 'Gold & Safe Havens',
    shortFr: 'Or', shortEn: 'Gold', color: '#DCA5B5',
    baseReturnPct: 5.0, baseVolPct: 12.2,
    sensitivities: { crisis: 8.4, inflation: 6.2, growth: -1.5, volatility: 4.9 },
    noteFr: 'Actif de diversification décorrélé lors des phases de stress ou d’inflation.',
    noteEn: 'Diversifying store of value during systemic stress or inflation surges.',
  },
  {
    id: 'tresorerie-opcvm',
    labelFr: 'Trésorerie & OPCVM Monétaire',
    labelEn: 'Cash & Money Market',
    shortFr: 'Cash', shortEn: 'Cash', color: '#5D4655',
    baseReturnPct: 2.8, baseVolPct: 1.1,
    sensitivities: { crisis: 0.4, inflation: -2.6, growth: 0.3, volatility: 0.5 },
    noteFr: 'Liquidité immédiate et faible volatilité, exposée à l’érosion réelle en inflation.',
    noteEn: 'Immediate liquidity and low volatility, exposed to real purchasing-power erosion.',
  },
];

export type WorldScenarioId = 'baseline' | 'crisis' | 'inflation' | 'growth' | 'volatility';

export interface WorldScenarioSpec {
  id: WorldScenarioId;
  labelFr: string; labelEn: string;
  triggerFr: string; triggerEn: string;
  rateDeltaBps: number; inflationPct: number; volMultiplier: number;
  assumptionFr: string; assumptionEn: string;
}

export const WORLD_SCENARIOS_V24: WorldScenarioSpec[] = [
  {
    id: 'baseline', labelFr: 'Régime équilibré', labelEn: 'Balanced Regime',
    triggerFr: 'Croissance modérée, inflation maîtrisée (2,2 %) et taux stables.',
    triggerEn: 'Moderate growth, contained inflation (2.2%), and stable policy rates.',
    rateDeltaBps: 0, inflationPct: 2.2, volMultiplier: 1.0,
    assumptionFr: 'Hypothèse de référence pédagogique sans choc exogène majeur.',
    assumptionEn: 'Pedagogical baseline assumption without major exogenous shocks.',
  },
  {
    id: 'crisis', labelFr: 'Crise financière', labelEn: 'Financial Crisis',
    triggerFr: 'Contraction du crédit, fuite vers la qualité et baisse des taux de soutien (-100 bps).',
    triggerEn: 'Credit crunch, flight to quality, and emergency rate cuts (-100 bps).',
    rateDeltaBps: -100, inflationPct: 1.4, volMultiplier: 1.65,
    assumptionFr: 'Choc actions (-18,5 %), soutien obligataire (+2,8 %) et valeur refuge or (+8,4 %).',
    assumptionEn: 'Equity drawdown (-18.5%), bond flight-to-safety (+2.8%), gold hedge (+8.4%).',
  },
  {
    id: 'inflation', labelFr: 'Choc inflationniste', labelEn: 'Inflation Shock',
    triggerFr: 'Inflation à 6,5 % et relèvement des taux directeurs (+175 bps).',
    triggerEn: 'Inflation spikes to 6.5% with central bank tightening (+175 bps).',
    rateDeltaBps: 175, inflationPct: 6.5, volMultiplier: 1.3,
    assumptionFr: 'Pression sur les obligations (-5,4 %) et le cash réel ; résilience de l’or (+6,2 %) et des OPCI (+3,1 %).',
    assumptionEn: 'Pressure on bonds (-5.4%) and real cash; resilience in gold (+6.2%) and OPCI (+3.1%).',
  },
  {
    id: 'growth', labelFr: 'Expansion économique', labelEn: 'Economic Growth',
    triggerFr: 'Accélération de l’investissement, hausse des bénéfices et taux modérés (+50 bps).',
    triggerEn: 'Investment acceleration, earnings expansion, and mild tightening (+50 bps).',
    rateDeltaBps: 50, inflationPct: 2.8, volMultiplier: 0.9,
    assumptionFr: 'Surperformance actions (+7,4 %) et immobilier (+3,8 %), volatilité réduite.',
    assumptionEn: 'Outperformance in equities (+7.4%) and real estate (+3.8%), lower volatility.',
  },
  {
    id: 'volatility', labelFr: 'Pic de volatilité', labelEn: 'Volatility Spike',
    triggerFr: 'Incertitude géopolitique et primes de risque tendues (volatilité x 1,55).',
    triggerEn: 'Macro uncertainty and wider risk premia (volatility x 1.55).',
    rateDeltaBps: 25, inflationPct: 3.1, volMultiplier: 1.55,
    assumptionFr: 'Dispersion accrue des rendements ; prime de diversification pour l’or et les obligations.',
    assumptionEn: 'Wider return dispersion; diversification premium for gold and bonds.',
  },
];

export type PortfolioWeights = Partial<Record<AssetClassId, number>>;

export interface ButterflyLinkNode {
  id: 'rates' | 'inflation' | 'assets' | 'companies' | 'portfolio';
  labelFr: string; labelEn: string;
  deltaLabel: string; impactPct: number;
  detailFr: string; detailEn: string;
}

export interface FinancialWorldResult {
  isSimulated: true;
  scenario: WorldScenarioSpec;
  horizonYears: number;
  totalCapitalMad: number;
  allocations: { asset: AssetClassSpec; weightPct: number; amountMad: number; effectiveReturnPct: number; contributionPct: number }[];
  expectedAnnualReturnPct: number; realAnnualReturnPct: number; annualizedVolPct: number;
  var95Mad: number; sharpeRatio: number; endingValueMad: number; pnlMad: number; pnlPct: number;
  trajectory: { year: number; portfolioMad: number; benchmarkMad: number }[];
  benchmarkEndingMad: number; alphaVsBenchmarkPct: number;
  butterflyChain: ButterflyLinkNode[];
  disclaimerFr: string; disclaimerEn: string;
}

export const DEFAULT_WORLD_WEIGHTS: Record<AssetClassId, number> = {
  'actions-maroc': 35, 'obligations-bdt': 25, 'immo-opci': 15, 'or-matieres': 15, 'tresorerie-opcvm': 10,
};

export function normalizeWeights(raw: PortfolioWeights): Record<AssetClassId, number> {
  const clean: Record<AssetClassId, number> = {
    'actions-maroc': Math.max(0, Number(raw['actions-maroc'] ?? 0)),
    'obligations-bdt': Math.max(0, Number(raw['obligations-bdt'] ?? 0)),
    'immo-opci': Math.max(0, Number(raw['immo-opci'] ?? 0)),
    'or-matieres': Math.max(0, Number(raw['or-matieres'] ?? 0)),
    'tresorerie-opcvm': Math.max(0, Number(raw['tresorerie-opcvm'] ?? 0)),
  };
  const sum = Object.values(clean).reduce((a, b) => a + b, 0);
  if (sum <= 0) return { ...DEFAULT_WORLD_WEIGHTS };
  const result = {} as Record<AssetClassId, number>;
  let acc = 0;
  const keys = Object.keys(clean) as AssetClassId[];
  keys.forEach((k, idx) => {
    if (idx === keys.length - 1) {
      result[k] = Number(Math.max(0, 100 - acc).toFixed(1));
    } else {
      const val = Number(((clean[k] / sum) * 100).toFixed(1));
      result[k] = val;
      acc += val;
    }
  });
  return result;
}

function evalPortfolioStats(weights: Record<AssetClassId, number>, scenario: WorldScenarioSpec, horizonYears: number) {
  const rf = 2.8 + scenario.rateDeltaBps / 100;
  const allocations = ASSET_CLASSES_V24.map((asset) => {
    const wPct = weights[asset.id] ?? 0;
    const w = wPct / 100;
    const shockAnnualized = scenario.id === 'baseline' ? 0 : asset.sensitivities[scenario.id] / horizonYears;
    const effectiveReturnPct = Number((asset.baseReturnPct + shockAnnualized).toFixed(2));
    return {
      asset, weightPct: wPct, amountMad: Math.round((wPct / 100) * TOTAL_CAPITAL_MAD),
      effectiveReturnPct, contributionPct: Number((w * effectiveReturnPct).toFixed(2)),
    };
  });
  const expectedAnnualReturnPct = Number(allocations.reduce((s, a) => s + a.contributionPct, 0).toFixed(2));
  const realAnnualReturnPct = Number((expectedAnnualReturnPct - scenario.inflationPct).toFixed(2));
  const rho = scenario.id === 'crisis' || scenario.id === 'volatility' ? 0.45 : 0.25;
  let variance = 0;
  for (let i = 0; i < allocations.length; i++) {
    const wi = allocations[i].weightPct / 100;
    const si = (allocations[i].asset.baseVolPct * scenario.volMultiplier) / 100;
    for (let j = 0; j < allocations.length; j++) {
      const wj = allocations[j].weightPct / 100;
      const sj = (allocations[j].asset.baseVolPct * scenario.volMultiplier) / 100;
      variance += wi * wj * si * sj * (i === j ? 1 : rho);
    }
  }
  const annualizedVolPct = Number((Math.sqrt(Math.max(0.0001, variance)) * 100).toFixed(2));
  const sharpeRatio = Number(((expectedAnnualReturnPct - rf) / Math.max(0.5, annualizedVolPct)).toFixed(2));
  const var95Pct = Math.max(0, 1.645 * annualizedVolPct - expectedAnnualReturnPct);
  const var95Mad = Math.round((var95Pct / 100) * TOTAL_CAPITAL_MAD);
  const endingValueMad = Math.round(TOTAL_CAPITAL_MAD * Math.pow(1 + expectedAnnualReturnPct / 100, horizonYears));
  return { allocations, expectedAnnualReturnPct, realAnnualReturnPct, annualizedVolPct, var95Mad, sharpeRatio, endingValueMad };
}

export function buildFinancialWorld(input: { weights: PortfolioWeights; scenarioId: WorldScenarioId; horizonYears?: number }): FinancialWorldResult {
  const scenario = WORLD_SCENARIOS_V24.find((s) => s.id === input.scenarioId) ?? WORLD_SCENARIOS_V24[0];
  const horizonYears = Math.max(1, Math.min(10, Math.round(input.horizonYears ?? 5)));
  const norm = normalizeWeights(input.weights);
  const stats = evalPortfolioStats(norm, scenario, horizonYears);
  const benchWeights: Record<AssetClassId, number> = { 'actions-maroc': 60, 'obligations-bdt': 40, 'immo-opci': 0, 'or-matieres': 0, 'tresorerie-opcvm': 0 };
  const bench = evalPortfolioStats(benchWeights, scenario, horizonYears);
  const trajectory: { year: number; portfolioMad: number; benchmarkMad: number }[] = [];
  for (let y = 0; y <= horizonYears; y++) {
    trajectory.push({
      year: y,
      portfolioMad: Math.round(TOTAL_CAPITAL_MAD * Math.pow(1 + stats.expectedAnnualReturnPct / 100, y)),
      benchmarkMad: Math.round(TOTAL_CAPITAL_MAD * Math.pow(1 + bench.expectedAnnualReturnPct / 100, y)),
    });
  }
  const pnlMad = stats.endingValueMad - TOTAL_CAPITAL_MAD;
  const pnlPct = Number(((pnlMad / TOTAL_CAPITAL_MAD) * 100).toFixed(1));
  const alphaVsBenchmarkPct = Number((((stats.endingValueMad - bench.endingValueMad) / TOTAL_CAPITAL_MAD) * 100).toFixed(1));
  const eqAlloc = stats.allocations.find((a) => a.asset.id === 'actions-maroc')!;
  const corporateImpactPct = Number((scenario.id === 'baseline' ? 1.8 : scenario.id === 'growth' ? 6.4 : scenario.id === 'crisis' ? -12.5 : scenario.id === 'inflation' ? -4.1 : -3.5).toFixed(1));
  const butterflyChain: ButterflyLinkNode[] = [
    {
      id: 'rates', labelFr: '1. Taux directeurs', labelEn: '1. Policy Rates',
      deltaLabel: (scenario.rateDeltaBps >= 0 ? '+' : '') + scenario.rateDeltaBps + ' bps',
      impactPct: Number((scenario.rateDeltaBps / 100).toFixed(2)),
      detailFr: 'Variation du coût de refinancement et du taux sans risque.',
      detailEn: 'Shift in refinancing cost and risk-free discount rate.',
    },
    {
      id: 'inflation', labelFr: '2. Inflation', labelEn: '2. Inflation',
      deltaLabel: scenario.inflationPct.toFixed(1) + ' %',
      impactPct: Number((scenario.inflationPct - 2.2).toFixed(1)),
      detailFr: 'Impact sur le pouvoir d’achat réel et les taux réels (relation de Fisher).',
      detailEn: 'Impact on real purchasing power and real yields (Fisher relation).',
    },
    {
      id: 'assets', labelFr: '3. Actifs financiers', labelEn: '3. Financial Assets',
      deltaLabel: (eqAlloc.effectiveReturnPct >= 0 ? '+' : '') + eqAlloc.effectiveReturnPct + '% / an',
      impactPct: eqAlloc.effectiveReturnPct,
      detailFr: 'Réévaluation des primes de risque actions, obligations, OPCI et or.',
      detailEn: 'Repricing of risk premia across equities, bonds, real estate, and gold.',
    },
    {
      id: 'companies', labelFr: '4. Entreprises', labelEn: '4. Corporates',
      deltaLabel: (corporateImpactPct >= 0 ? '+' : '') + corporateImpactPct + '%',
      impactPct: corporateImpactPct,
      detailFr: 'Effet sur le WACC, la capacité d’investissement et les marges opérationnelles.',
      detailEn: 'Effect on WACC, capital expenditure capacity, and operating margins.',
    },
    {
      id: 'portfolio', labelFr: '5. Votre portefeuille', labelEn: '5. Your Portfolio',
      deltaLabel: (pnlPct >= 0 ? '+' : '') + pnlPct + '% (' + horizonYears + 'a)',
      impactPct: pnlPct,
      detailFr: 'Valeur projetée : ' + stats.endingValueMad.toLocaleString('fr-FR') + ' MAD (VaR 95% : ' + stats.var95Mad.toLocaleString('fr-FR') + ' MAD).',
      detailEn: 'Projected value: ' + stats.endingValueMad.toLocaleString('en-US') + ' MAD (95% VaR: ' + stats.var95Mad.toLocaleString('en-US') + ' MAD).',
    },
  ];
  return {
    isSimulated: true, scenario, horizonYears, totalCapitalMad: TOTAL_CAPITAL_MAD,
    allocations: stats.allocations, expectedAnnualReturnPct: stats.expectedAnnualReturnPct,
    realAnnualReturnPct: stats.realAnnualReturnPct, annualizedVolPct: stats.annualizedVolPct,
    var95Mad: stats.var95Mad, sharpeRatio: stats.sharpeRatio, endingValueMad: stats.endingValueMad,
    pnlMad, pnlPct, trajectory, benchmarkEndingMad: bench.endingValueMad, alphaVsBenchmarkPct, butterflyChain,
    disclaimerFr: 'Simulation pédagogique à paramètres documentés (100 000 MAD fictifs, aucun courtage réel). Ces relations macroéconomiques sont des hypothèses simplifiées et non des vérités économiques universelles.',
    disclaimerEn: 'Pedagogical simulation with documented assumptions (fictional 100,000 MAD, no real brokerage). These macroeconomic links are simplified hypotheses, not universal economic truths.',
  };
}

export function encodeWorldShareParams(weights: PortfolioWeights, scenarioId: WorldScenarioId): string {
  const norm = normalizeWeights(weights);
  const wStr = ASSET_CLASSES_V24.map((a) => Math.round(norm[a.id])).join(',');
  return 'sim=' + encodeURIComponent(scenarioId) + '&w=' + encodeURIComponent(wStr);
}

export function decodeWorldShareParams(search: string): { weights: Record<AssetClassId, number>; scenarioId: WorldScenarioId } | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const sim = params.get('sim') as WorldScenarioId | null;
  const w = params.get('w');
  if (!sim || !w || !WORLD_SCENARIOS_V24.some((s) => s.id === sim)) return null;
  const parts = w.split(',').map((n) => Number(n));
  if (parts.length !== ASSET_CLASSES_V24.length || parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  const raw: PortfolioWeights = {};
  ASSET_CLASSES_V24.forEach((a, idx) => { raw[a.id] = parts[idx]; });
  return { weights: normalizeWeights(raw), scenarioId: sim };
}

export type SkillDomainFilterV24 = 'all' | 'financial' | 'statistical' | 'technological';

export interface ConnectNodeV24 {
  id: string; domain: 'financial' | 'statistical' | 'technological';
  labelFr: string; labelEn: string; methodFr: string; methodEn: string;
  tools: string[]; projectIds: string[]; certificationIds: string[];
  educationFr: string; educationEn: string;
}

export function buildConnectTheDotsNodes(projects: CaseStudy[], certifications: Certification[]): ConnectNodeV24[] {
  const nodes: ConnectNodeV24[] = [];
  for (const group of SKILL_GROUPS_V23) {
    const kws = group.matchKeywords.map((k) => k.toLowerCase());
    const matchedProj = projects.filter((p) => kws.some((k) => [p.title.fr, p.tagline.fr, ...p.tools, ...p.modelsAndAnalyses.fr].join(' ').toLowerCase().includes(k))).map((p) => p.id);
    const matchedCert = certifications.filter((c) => kws.some((k) => [c.title.fr, c.issuer, c.summary.fr].join(' ').toLowerCase().includes(k))).map((c) => c.id);
    group.skillsFr.forEach((skillFr, idx) => {
      nodes.push({
        id: group.id + '-' + (idx + 1), domain: group.id,
        labelFr: skillFr, labelEn: group.skillsEn[idx] || skillFr,
        methodFr: group.subtitleFr, methodEn: group.subtitleEn,
        tools: group.tools.filter((t) => (CANONICAL_TOOLS_V23 as readonly string[]).includes(t)),
        projectIds: matchedProj.length > 0 ? matchedProj : projects.slice(0, 2).map((p) => p.id),
        certificationIds: matchedCert.length > 0 ? matchedCert : certifications.slice(0, 2).map((c) => c.id),
        educationFr: 'EMSI Tanger — 5e année Génie Financier, option Actuariat & Finance',
        educationEn: 'EMSI Tangier — 5th-year Financial Engineering, Actuarial Science & Finance',
      });
    });
  }
  return nodes;
}

export interface StoryChapterV24 {
  id: string; durationSec: number;
  kickerFr: string; kickerEn: string;
  titleFr: string; titleEn: string;
  narrationFr: string; narrationEn: string;
  highlightsFr: string[]; highlightsEn: string[];
  ctaHash: string; ctaLabelFr: string; ctaLabelEn: string;
}

export function buildStoryChapters(input: { name: string; projects: CaseStudy[]; certifications: Certification[]; timeline: TimelineStep[]; lang: Lang }): StoryChapterV24[] {
  const top3 = input.projects.slice(0, 3);
  return [
    {
      id: 'story-identity', durationSec: 15, kickerFr: '01 · IDENTITÉ', kickerEn: '01 · IDENTITY',
      titleFr: input.name + ' — Génie Financier & Actuariat',
      titleEn: input.name + ' — Financial Engineering & Actuarial Science',
      narrationFr: 'Élève-ingénieure en 5e année à l’EMSI Tanger, option Actuariat et Finance. Je transforme les données financières en modèles rigoureux et en décisions lisibles.',
      narrationEn: '5th-year Financial Engineering student at EMSI Tangier (Actuarial Science & Finance). I turn financial data into rigorous models and clear decisions.',
      highlightsFr: ['3e place — Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re)', 'Stage PFE de 4 mois recherché dès février 2027'],
      highlightsEn: ['3rd Place — Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize)', 'Seeking a 4-month PFE internship starting February 2027'],
      ctaHash: '#chapter-01', ctaLabelFr: 'Voir le profil', ctaLabelEn: 'View profile',
    },
    {
      id: 'story-skills', durationSec: 15, kickerFr: '02 · CONNECT THE DOTS', kickerEn: '02 · CONNECT THE DOTS',
      titleFr: 'Finance, Statistiques & Outils Techniques', titleEn: 'Finance, Statistics & Technical Stack',
      narrationFr: 'Mes compétences s’organisent en un réseau relié aux preuves : actuariat, économétrie (CAPM, GLM, Patell) et outils vérifiés.',
      narrationEn: 'My capabilities form a proof-linked network: actuarial science, econometrics (CAPM, GLM, Patell), and verified tools.',
      highlightsFr: ['Outils vérifiés : ' + CANONICAL_TOOLS_V23.join(', '), input.certifications.length + ' certifications vérifiées'],
      highlightsEn: ['Verified tools: ' + CANONICAL_TOOLS_V23.join(', '), input.certifications.length + ' verified certifications'],
      ctaHash: '#chapter-02', ctaLabelFr: 'Explorer le réseau', ctaLabelEn: 'Explore the network',
    },
    {
      id: 'story-achievements', durationSec: 15, kickerFr: '03 · PARCOURS & DISTINCTIONS', kickerEn: '03 · TRACK RECORD',
      titleFr: 'TMSA Tanger Med, DRI Tanger & Distinctions', titleEn: 'TMSA Tanger Med, DRI Tangier & Distinctions',
      narrationFr: 'Des expériences concrètes en financement d’infrastructures portuaires (TMSA), fiscalité (DRI Tanger) et comptabilité (STM), couronnées par la 3e place au Forum Assur’Carrière 2026.',
      narrationEn: 'Hands-on internships in port infrastructure finance (TMSA), taxation (DRI Tangier), and accounting (STM), crowned by 3rd place at Forum Assur’Carrière 2026.',
      highlightsFr: input.timeline.slice(0, 3).map((t) => t.period.fr + ' — ' + t.title.fr),
      highlightsEn: input.timeline.slice(0, 3).map((t) => t.period.en + ' — ' + t.title.en),
      ctaHash: '#chapter-02', ctaLabelFr: 'Voir le parcours', ctaLabelEn: 'View timeline',
    },
    {
      id: 'story-projects', durationSec: 15, kickerFr: '04 · FINANCIAL X-RAY', kickerEn: '04 · FINANCIAL X-RAY',
      titleFr: '3 Projets Majeurs Disséqués en 8 Couches', titleEn: '3 Flagship Projects Dissected in 8 Layers',
      narrationFr: 'Chaque réalisation se démonte visuellement en 8 couches interactives — données, méthodologie, modèles mathématiques, risques, code et résultats authentiques.',
      narrationEn: 'Each flagship work dissects visually into 8 interactive layers — data, methodology, mathematical models, risks, code, and authentic results.',
      highlightsFr: top3.map((p) => p.title.fr), highlightsEn: top3.map((p) => p.title.en),
      ctaHash: '#chapter-03', ctaLabelFr: 'Ouvrir Financial X-Ray', ctaLabelEn: 'Open Financial X-Ray',
    },
    {
      id: 'story-lab', durationSec: 15, kickerFr: '05 · BUILD YOUR FINANCIAL WORLD', kickerEn: '05 · BUILD YOUR FINANCIAL WORLD',
      titleFr: 'Construisez votre portefeuille fictif de 100 000 MAD', titleEn: 'Build Your Fictional 100,000 MAD Portfolio',
      narrationFr: 'Allouez 100 000 MAD fictifs entre 5 classes d’actifs, observez les tours 3D réagir en direct, déclenchez un choc macroéconomique et suivez l’effet papillon.',
      narrationEn: 'Allocate a fictional 100,000 MAD across 5 asset classes, watch 3D towers react live, trigger a macro shock, and trace the Butterfly Effect.',
      highlightsFr: ['Scénarios : Crise, Inflation, Croissance, Volatilité', 'Benchmark 60/40 pédagogique + récapitulatif téléchargeable'],
      highlightsEn: ['Scenarios: Crisis, Inflation, Growth, Volatility', 'Educational 60/40 benchmark + downloadable recap'],
      ctaHash: '#chapter-04', ctaLabelFr: 'Lancer le laboratoire', ctaLabelEn: 'Launch the lab',
    },
  ];
}