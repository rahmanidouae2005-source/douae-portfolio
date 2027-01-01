/**
 * v23 "DOUAE RAHMANI — THE FINANCE EDITION"
 * Signature: "Intelligence, elegantly engineered."
 * Pure TypeScript engines for the 3 core innovations:
 *  1. THE FINANCIAL X-RAY (8-layer spatial project architecture)
 *  2. ONE DECISION CHANGES EVERYTHING (unified Butterfly + Time Machine + Portfolio comparison + Expert formulas)
 *  3. THE DR FINANCIAL TIMES (factual editorial journal with strict published/draft separation)
 *  + 3-domain Skills Taxonomy (Financial, Statistical, Technological — zero %, canonical tool order)
 */

import type { BiText, CaseStudy, Certification, Lang } from '../data/types';
import { type ShockVariableId, runButterflyEffect } from './v21Engines.ts';
import { TIME_MACHINE_PRESETS, runFinancialTimeMachine } from './v20Engines.ts';

export const CANONICAL_TOOLS_V23 = ['Python', 'R', 'Excel', 'SPSS', 'Sage', 'SIMPL'] as const;

export type XRayLayerKey =
  | 'sources'
  | 'preparation'
  | 'modeling'
  | 'statistics'
  | 'risk'
  | 'architecture'
  | 'visualization'
  | 'results';

export interface XRayLayerV23 {
  key: XRayLayerKey;
  index: string;
  labelFr: string;
  labelEn: string;
  contentFr: string;
  contentEn: string;
  methodsFr: string[];
  methodsEn: string[];
  tools: string[];
  documented: boolean;
}

export type XRayOverrides = Partial<Record<XRayLayerKey, string>>;

const NOT_DOC_FR = 'Non documenté publiquement pour ce projet (aucun artefact externe fabriqué).';
const NOT_DOC_EN = 'Not publicly documented for this project (no fabricated external artifacts).';

export function buildProjectXRay(project: CaseStudy, overrides?: XRayOverrides): XRayLayerV23[] {
  const ov = (k: XRayLayerKey) => overrides?.[k]?.trim();
  const combined = [project.modelsAndAnalyses.fr.join(' '), project.methodology.fr.join(' '), project.tagline.fr, project.context.fr].join(' ');
  const hasStats = /patell|kolari|statist|économétr|capm|car|glm|régression|spss|probabil/i.test(combined);
  const hasRisk = /risque|stress|dscr|solvabilité|contrôle|audit|bfr|liquidité|volatilité|contagion/i.test(combined);
  const hasViz = project.id === 'ipo-cash-plus' || project.id === 'montage-financier' || /dashboard|tableau|powerpoint|graph|visual/i.test([project.tools.join(' '), project.results.fr, project.tagline.fr].join(' '));

  return [
    {
      key: 'sources', index: '01', labelFr: 'Sources de données', labelEn: 'Data Sources',
      contentFr: ov('sources') || project.dataUsed.fr || NOT_DOC_FR,
      contentEn: ov('sources') || project.dataUsed.en || NOT_DOC_EN,
      methodsFr: ['Collecte documentaire & vérification de cohérence'],
      methodsEn: ['Document collection & consistency checks'],
      tools: project.tools.slice(0, 2),
      documented: Boolean(ov('sources') || project.dataUsed.fr),
    },
    {
      key: 'preparation', index: '02', labelFr: 'Préparation des données', labelEn: 'Data Preparation',
      contentFr: ov('preparation') || (project.methodology.fr[0] ? 'Structuration et normalisation préparatoire : ' + project.methodology.fr[0] : NOT_DOC_FR),
      contentEn: ov('preparation') || (project.methodology.en[0] ? 'Preparatory structuring and normalization: ' + project.methodology.en[0] : NOT_DOC_EN),
      methodsFr: project.methodology.fr.slice(0, 2),
      methodsEn: project.methodology.en.slice(0, 2),
      tools: project.tools,
      documented: Boolean(ov('preparation') || project.methodology.fr[0]),
    },
    {
      key: 'modeling', index: '03', labelFr: 'Modélisation financière', labelEn: 'Financial Modeling',
      contentFr: ov('modeling') || project.modelsAndAnalyses.fr.join(' · ') || NOT_DOC_FR,
      contentEn: ov('modeling') || project.modelsAndAnalyses.en.join(' · ') || NOT_DOC_EN,
      methodsFr: project.modelsAndAnalyses.fr,
      methodsEn: project.modelsAndAnalyses.en,
      tools: project.tools,
      documented: Boolean(ov('modeling') || project.modelsAndAnalyses.fr.length > 0),
    },
    {
      key: 'statistics', index: '04', labelFr: 'Analyse statistique', labelEn: 'Statistical Analysis',
      contentFr: ov('statistics') || (hasStats ? (project.methodology.fr.slice(1).join(' · ') || project.modelsAndAnalyses.fr.join(' · ')) : NOT_DOC_FR),
      contentEn: ov('statistics') || (hasStats ? (project.methodology.en.slice(1).join(' · ') || project.modelsAndAnalyses.en.join(' · ')) : NOT_DOC_EN),
      methodsFr: hasStats ? project.modelsAndAnalyses.fr.slice(0, 3) : [],
      methodsEn: hasStats ? project.modelsAndAnalyses.en.slice(0, 3) : [],
      tools: hasStats ? project.tools : [],
      documented: Boolean(ov('statistics') || hasStats),
    },
    {
      key: 'risk', index: '05', labelFr: 'Gestion des risques', labelEn: 'Risk Management',
      contentFr: ov('risk') || (hasRisk ? project.context.fr + ' — Limites : ' + project.resultsNote.fr : NOT_DOC_FR),
      contentEn: ov('risk') || (hasRisk ? project.context.en + ' — Limits: ' + project.resultsNote.en : NOT_DOC_EN),
      methodsFr: hasRisk ? ['Analyse de sensibilité & identification des hypothèses limites'] : [],
      methodsEn: hasRisk ? ['Sensitivity analysis & boundary assumption tracking'] : [],
      tools: hasRisk ? project.tools : [],
      documented: Boolean(ov('risk') || hasRisk),
    },
    {
      key: 'architecture', index: '06', labelFr: 'Architecture technique', labelEn: 'Technical Architecture',
      contentFr: ov('architecture') || (project.tools.length > 0 ? 'Environnement analytique (' + project.tools.join(', ') + ') — Code source et fichiers bruts : Non documenté publiquement.' : NOT_DOC_FR),
      contentEn: ov('architecture') || (project.tools.length > 0 ? 'Analytical stack (' + project.tools.join(', ') + ') — Source code & raw workbooks: Not publicly documented.' : NOT_DOC_EN),
      methodsFr: project.tools.length > 0 ? ['Stack vérifiée : ' + project.tools.join(' + ')] : [],
      methodsEn: project.tools.length > 0 ? ['Verified stack: ' + project.tools.join(' + ')] : [],
      tools: project.tools,
      documented: Boolean(ov('architecture') || project.tools.length > 0),
    },
    {
      key: 'visualization', index: '07', labelFr: 'Visualisation', labelEn: 'Visualization',
      contentFr: ov('visualization') || (project.id === 'ipo-cash-plus' ? 'Courbe CAR[-2,+2] (valeurs illustratives du modèle CAPM) et synthèse des fenêtres d’événement.' : project.id === 'montage-financier' ? 'Comparateur interactif de structure financière (Fonds propres / Dette / Crédit-bail, VAN & DSCR).' : hasViz ? 'Tableaux de synthèse financière, ratios clés et restitution décisionnelle.' : NOT_DOC_FR),
      contentEn: ov('visualization') || (project.id === 'ipo-cash-plus' ? 'CAR[-2,+2] curve (illustrative CAPM model values) and event-window summary.' : project.id === 'montage-financier' ? 'Interactive financing-structure comparator (Equity / Debt / Leasing, NPV & DSCR).' : hasViz ? 'Financial summary tables, key ratios, and executive presentation.' : NOT_DOC_EN),
      methodsFr: hasViz ? ['Restitution graphique lisible orientée décision'] : [],
      methodsEn: hasViz ? ['Decision-oriented visual reporting'] : [],
      tools: project.tools,
      documented: Boolean(ov('visualization') || hasViz),
    },
    {
      key: 'results', index: '08', labelFr: 'Résultats & recommandations', labelEn: 'Results & Recommendations',
      contentFr: ov('results') || project.results.fr || NOT_DOC_FR,
      contentEn: ov('results') || project.results.en || NOT_DOC_EN,
      methodsFr: project.objectives.fr,
      methodsEn: project.objectives.en,
      tools: project.tools,
      documented: Boolean(ov('results') || project.results.fr),
    },
  ];
}

export type OneDecisionScenarioId = 'rate-hike' | 'inflation-surge' | 'liquidity-crunch' | 'dovish-expansion';
export type PortfolioProfileId = 'defensive' | 'balanced' | 'growth';

export interface OneDecisionScenario {
  id: OneDecisionScenarioId;
  shockVariable: ShockVariableId;
  defaultSigma: number;
  timeMachinePresetId: string;
  labelFr: string;
  labelEn: string;
  decisionPromptFr: string;
  decisionPromptEn: string;
  assumptionFr: string;
  assumptionEn: string;
}

export const ONE_DECISION_SCENARIOS: OneDecisionScenario[] = [
  {
    id: 'rate-hike', shockVariable: 'interestRates', defaultSigma: 1.5, timeMachinePresetId: 'high-inflation',
    labelFr: 'Hausse des taux directeurs', labelEn: 'Policy Rate Hike',
    decisionPromptFr: 'Une banque centrale relève ses taux pour freiner la surchauffe.',
    decisionPromptEn: 'A central bank raises policy rates to cool overheating.',
    assumptionFr: 'Sensibilité obligataire négative, revalorisation bancaire sélective, compression des multiples.',
    assumptionEn: 'Negative bond duration impact, selective bank margin lift, growth multiple compression.',
  },
  {
    id: 'inflation-surge', shockVariable: 'inflation', defaultSigma: 1.8, timeMachinePresetId: 'high-inflation',
    labelFr: 'Poussée inflationniste', labelEn: 'Inflation Surge',
    decisionPromptFr: 'L’inflation dépasse la cible et érode les rendements réels.',
    decisionPromptEn: 'Inflation overshoots target and erodes real returns.',
    assumptionFr: 'Érosion du pouvoir d’achat réel (Fisher), prime de risque accrue, meilleure résilience des actifs réels.',
    assumptionEn: 'Real purchasing power erosion (Fisher), higher risk premia, better resilience in real assets.',
  },
  {
    id: 'liquidity-crunch', shockVariable: 'volatility', defaultSigma: -1.6, timeMachinePresetId: 'financial-crisis',
    labelFr: 'Stress de liquidité', labelEn: 'Liquidity Crunch',
    decisionPromptFr: 'La liquidité interbancaire se contracte brutalement.',
    decisionPromptEn: 'Interbank liquidity tightens abruptly.',
    assumptionFr: 'Élargissement des spreads, corrélations en hausse, drawdown amplifié sur les actifs risqués.',
    assumptionEn: 'Spread widening, rising correlations, amplified drawdown on risky assets.',
  },
  {
    id: 'dovish-expansion', shockVariable: 'interestRates', defaultSigma: -1.2, timeMachinePresetId: 'recovery',
    labelFr: 'Assouplissement & expansion', labelEn: 'Rate Cut & Expansion',
    decisionPromptFr: 'Baisse des taux soutenant l’investissement et le crédit.',
    decisionPromptEn: 'Rate cut supporting investment and credit expansion.',
    assumptionFr: 'Abaissement du WACC, soutien aux infrastructures et valeurs de croissance.',
    assumptionEn: 'Lower WACC, support for infrastructure and growth equities.',
  },
];

const PROFILE_WEIGHTS: Record<PortfolioProfileId, { equity: number; bonds: number; cash: number; labelFr: string; labelEn: string }> = {
  defensive: { equity: 0.25, bonds: 0.55, cash: 0.20, labelFr: 'Prudent (25/55/20)', labelEn: 'Defensive (25/55/20)' },
  balanced: { equity: 0.50, bonds: 0.35, cash: 0.15, labelFr: 'Équilibré (50/35/15)', labelEn: 'Balanced (50/35/15)' },
  growth: { equity: 0.75, bonds: 0.15, cash: 0.10, labelFr: 'Dynamique (75/15/10)', labelEn: 'Growth (75/15/10)' },
};

export interface PropagationStage {
  id: string;
  labelFr: string;
  labelEn: string;
  deltaLabel: string;
  intensity: number;
}

export interface ScenarioMetrics {
  expectedReturnPct: number;
  volatilityPct: number;
  var95RealPct: number;
  maxDrawdownPct: number;
  endingValue100k: number;
  stressIndex: number;
}

export interface OneDecisionResult {
  isSimulated: true;
  scenario: OneDecisionScenario;
  profile: PortfolioProfileId;
  shockSigma: number;
  horizonYears: number;
  propagationStages: PropagationStage[];
  baseline: ScenarioMetrics;
  stressed: ScenarioMetrics;
  sectorImpacts: { sectorFr: string; sectorEn: string; deltaPct: number }[];
  formulas: { name: string; formula: string; noteFr: string; noteEn: string }[];
}

export function runOneDecisionSimulation(input: {
  scenarioId: OneDecisionScenarioId;
  shockSigma: number;
  profile: PortfolioProfileId;
  horizonYears?: number;
}): OneDecisionResult {
  const scenario = ONE_DECISION_SCENARIOS.find((s) => s.id === input.scenarioId) ?? ONE_DECISION_SCENARIOS[0];
  const shockSigma = Math.max(-2.5, Math.min(2.5, Number(input.shockSigma) || 0));
  const horizonYears = Math.max(3, Math.min(15, Math.round(input.horizonYears ?? 10)));
  const w = PROFILE_WEIGHTS[input.profile] ?? PROFILE_WEIGHTS.balanced;

  const baseButterfly = runButterflyEffect(scenario.shockVariable, 0);
  const stressButterfly = runButterflyEffect(scenario.shockVariable, shockSigma);

  const basePreset = TIME_MACHINE_PRESETS.find((p) => p.id === 'recovery') ?? TIME_MACHINE_PRESETS[0];
  const stressPreset = TIME_MACHINE_PRESETS.find((p) => p.id === scenario.timeMachinePresetId) ?? TIME_MACHINE_PRESETS[0];
  const profileVolMult = input.profile === 'defensive' ? 0.65 : input.profile === 'growth' ? 1.25 : 1.0;
  const baseTm = runFinancialTimeMachine({ ...basePreset.params, horizonYears, volatilityPct: basePreset.params.volatilityPct * profileVolMult, initialCapitalMad: 100000, seed: 2027 });
  const stressTm = runFinancialTimeMachine({ ...stressPreset.params, horizonYears, volatilityPct: stressPreset.params.volatilityPct * profileVolMult, initialCapitalMad: 100000, seed: 2027 });

  const equityShock = (stressButterfly.nodes.find((n) => n.id === 'equities')?.total ?? 0) * 8;
  const bondShock = (stressButterfly.nodes.find((n) => n.id === 'bonds')?.total ?? 0) * 8;
  const volShock = (stressButterfly.nodes.find((n) => n.id === 'risks')?.total ?? 0) * 12;

  const portfolioShockPct = Number((w.equity * equityShock + w.bonds * bondShock).toFixed(2));
  const baseExpectedRet = Number((w.equity * 8.2 + w.bonds * 3.8 + w.cash * 2.5).toFixed(2));
  const stressExpectedRet = Number((baseExpectedRet + portfolioShockPct * 0.45).toFixed(2));
  const baseVol = Number((w.equity * 16.5 + w.bonds * 5.2).toFixed(2));
  const stressVol = Number(Math.max(3, baseVol * (1 + Math.abs(volShock) / 140)).toFixed(2));

  const baseline: ScenarioMetrics = {
    expectedReturnPct: baseExpectedRet,
    volatilityPct: baseVol,
    var95RealPct: Number(-baseTm.var95RealLossPct.toFixed(1)),
    maxDrawdownPct: Number((-baseVol * 1.15).toFixed(1)),
    endingValue100k: Math.round(baseTm.terminalRealMedian),
    stressIndex: Math.round(baseButterfly.systemStressIndex),
  };
  const stressed: ScenarioMetrics = {
    expectedReturnPct: stressExpectedRet,
    volatilityPct: stressVol,
    var95RealPct: Number(-stressTm.var95RealLossPct.toFixed(1)),
    maxDrawdownPct: Number((-stressVol * 1.35 - Math.max(0, -portfolioShockPct)).toFixed(1)),
    endingValue100k: Math.max(35000, Math.round(stressTm.terminalRealMedian * (1 + portfolioShockPct / 100))),
    stressIndex: Math.round(stressButterfly.systemStressIndex),
  };

  const sgn = (n: number) => (n >= 0 ? '+' : '') + n.toFixed(1);
  const propagationStages: PropagationStage[] = [
    { id: 'macro', labelFr: '1. Décision macro', labelEn: '1. Macro Decision', deltaLabel: sgn(shockSigma) + 'σ', intensity: Math.min(100, Math.round(Math.abs(shockSigma) * 38)) },
    { id: 'rates', labelFr: '2. Taux & Volatilité', labelEn: '2. Rates & Volatility', deltaLabel: sgn(volShock) + '%', intensity: Math.min(100, Math.round(Math.abs(volShock) * 3.5)) },
    { id: 'markets', labelFr: '3. Actions & Obligations', labelEn: '3. Equities & Bonds', deltaLabel: 'Eq ' + sgn(equityShock) + '% · Obl ' + sgn(bondShock) + '%', intensity: Math.min(100, Math.round((Math.abs(equityShock) + Math.abs(bondShock)) * 5)) },
    { id: 'portfolio', labelFr: '4. Portefeuille fictif', labelEn: '4. Fictional Portfolio', deltaLabel: (portfolioShockPct >= 0 ? '+' : '') + portfolioShockPct.toFixed(2) + '%', intensity: Math.min(100, Math.round(stressed.stressIndex)) },
  ];

  const sectorImpacts = [
    { sectorFr: 'Actions (Equity)', sectorEn: 'Equities', deltaPct: Number(equityShock.toFixed(2)) },
    { sectorFr: 'Obligations (Taux)', sectorEn: 'Fixed Income', deltaPct: Number(bondShock.toFixed(2)) },
    { sectorFr: 'Banques & Crédit', sectorEn: 'Banks & Credit', deltaPct: Number(((stressButterfly.nodes.find((n) => n.id === 'banks')?.total ?? 0) * 8).toFixed(2)) },
    { sectorFr: 'Immobilier / Infra', sectorEn: 'Real Estate / Infra', deltaPct: Number(((stressButterfly.nodes.find((n) => n.id === 'corporates')?.total ?? 0) * 8).toFixed(2)) },
  ];

  const formulas = [
    { name: 'Propagation amortie (2nd ordre)', formula: 'Δy_i = Σ_j W_{ij} · x_j + 0.35 · Σ_k W_{ik} · (Δy_k^{(1)})', noteFr: 'Matrice de transmission macro-marchés amortie pour éviter toute divergence non réaliste.', noteEn: 'Damped macro-to-market transmission matrix preventing unrealistic divergence.' },
    { name: 'Impact Portefeuille pondéré', formula: 'ΔP = ' + w.equity.toFixed(2) + '·ΔEq + ' + w.bonds.toFixed(2) + '·ΔBond + ' + w.cash.toFixed(2) + '·0', noteFr: 'Pondération du profil ' + w.labelFr + ' (simulation pédagogique).', noteEn: 'Allocation for ' + w.labelEn + ' profile (pedagogical simulation).' },
    { name: 'VaR réelle 95% (Time Machine)', formula: 'VaR_{95,réelle} = Q_{5%}(W_T / (1 + π)^T) / W_0 - 1', noteFr: 'Distribution Monte Carlo déterministe déflatée de l’inflation sur ' + horizonYears + ' ans.', noteEn: 'Deterministic inflation-deflated Monte Carlo distribution over ' + horizonYears + ' years.' },
  ];

  return { isSimulated: true, scenario, profile: input.profile, shockSigma, horizonYears, propagationStages, baseline, stressed, sectorImpacts, formulas };
}

export type JournalCategory = 'distinction' | 'certification' | 'project' | 'academic';

export type JournalEntry = ManagedJournalEntry;

export interface ManagedJournalEntry {
  id: string;
  date: string;
  category: JournalCategory;
  title: BiText;
  summary: BiText;
  source: BiText;
  status: 'published' | 'draft' | 'archived';
  updatedAt: string;
}

export function createDefaultJournalEntries(nowIso: string): ManagedJournalEntry[] {
  return [
    {
      id: 'ft-assur-carriere-2026', date: '2026-11-26', category: 'distinction',
      title: { fr: '3e place au Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re)', en: '3rd Place at Forum Assur’Carrière 2026 (FMA · Atlantic Re Prize)' },
      summary: { fr: 'Brève factuelle — Lors des Olympiades du Forum Assur’Carrière 2026 organisées par la Fédération Marocaine de l’Assurance à Casablanca, Douae Rahmani a décroché la 3e place (prix remis par Atlantic Re).', en: 'Factual brief — At the Forum Assur’Carrière 2026 Olympiads organized by the Moroccan Insurance Federation (FMA) in Casablanca, Douae Rahmani earned 3rd place (prize awarded by Atlantic Re).' },
      source: { fr: 'Fédération Marocaine de l’Assurance (FMA) · 26 novembre 2026', en: 'Moroccan Insurance Federation (FMA) · November 26, 2026' },
      status: 'published', updatedAt: nowIso,
    },
    {
      id: 'ft-certifications-draft', date: '2026-10-15', category: 'certification',
      title: { fr: 'Certifications IBM & University of Illinois Urbana-Champaign (Brouillon)', en: 'IBM & University of Illinois Urbana-Champaign Certifications (Draft)' },
      summary: { fr: 'Brève brouillon à valider — Complétion des certifications Python for Data Science, AI & Development (IBM) et Corporate Finance II : Financing Investments and Managing Risk (UIUC).', en: 'Draft brief pending validation — Completion of Python for Data Science, AI & Development (IBM) and Corporate Finance II: Financing Investments and Managing Risk (UIUC).' },
      source: { fr: 'CV vérifié · Octobre 2026', en: 'Verified CV · October 2026' },
      status: 'draft', updatedAt: nowIso,
    },
    {
      id: 'ft-tmsa-internship-draft', date: '2026-08-31', category: 'academic',
      title: { fr: 'Stage d’analyse financière & actuarielle chez TMSA — Tanger Med (Brouillon)', en: 'Financial & Actuarial Analysis Internship at TMSA — Tanger Med (Draft)' },
      summary: { fr: 'Brève brouillon à valider — Retour factuel sur le stage de juillet–août 2026 au sein de Tanger Med Special Agency (financement des infrastructures portuaires, modèles Python & tableaux de bord Excel).', en: 'Draft brief pending validation — Factual summary of the July–August 2026 internship at Tanger Med Special Agency (port infrastructure financing, Python models & Excel KPI dashboards).' },
      source: { fr: 'CV vérifié · TMSA Tanger Med', en: 'Verified CV · TMSA Tanger Med' },
      status: 'draft', updatedAt: nowIso,
    },
  ];
}

export function getPublishedJournalEntries(entries: ManagedJournalEntry[]): ManagedJournalEntry[] {
  return entries.filter((e) => e.status === 'published');
}

export interface SkillGroupV23 {
  id: 'financial' | 'statistical' | 'technological';
  index: string;
  labelFr: string;
  labelEn: string;
  subtitleFr: string;
  subtitleEn: string;
  skillsFr: string[];
  skillsEn: string[];
  tools: string[];
  matchKeywords: string[];
}

export const SKILL_GROUPS_V23: SkillGroupV23[] = [
  {
    id: 'financial', index: '01', labelFr: 'Domaines Financiers & Actuariels', labelEn: 'Financial & Actuarial Domains',
    subtitleFr: 'Ingénierie financière, actuariat vie/non-vie, gestion des risques et contrôle interne.',
    subtitleEn: 'Financial engineering, life/non-life actuarial science, risk management and internal control.',
    skillsFr: ['Modélisation financière (WACC, DCF, VAN, TRI, DSCR)', 'Mathématiques actuarielles, tarification & provisionnement', 'Diagnostic financier, BFR, solvabilité & contrôle interne', 'Réglementation des banques et assurances'],
    skillsEn: ['Financial modeling (WACC, DCF, NPV, IRR, DSCR)', 'Actuarial mathematics, pricing & reserving', 'Financial diagnostics, working capital, solvency & internal control', 'Banking and insurance regulation'],
    tools: ['Excel', 'Sage', 'SIMPL', 'Python'],
    matchKeywords: ['wacc', 'dcf', 'actuari', 'risque', 'contrôle', 'diagnostic', 'ocp', 'tmsa', 'financement'],
  },
  {
    id: 'statistical', index: '02', labelFr: 'Statistiques & Finance Quantitative', labelEn: 'Statistics & Quantitative Finance',
    subtitleFr: 'Économétrie de marché, études d’événements, modèles linéaires généralisés (GLM) et données discrètes.',
    subtitleEn: 'Market econometrics, event studies, generalized linear models (GLMs) and discrete data analysis.',
    skillsFr: ['Études d’événements boursiers (CAPM, AR, CAR, CAAR)', 'Tests paramétriques & non paramétriques (Patell, Kolari-Pynnönen)', 'Modèles linéaires généralisés (GLM) & analyse des données discrètes', 'Simulation stochastique & mesure du risque (VaR, stress tests)'],
    skillsEn: ['Equity event studies (CAPM, AR, CAR, CAAR)', 'Parametric & non-parametric tests (Patell, Kolari-Pynnönen)', 'Generalized Linear Models (GLMs) & discrete data analysis', 'Stochastic simulation & risk measurement (VaR, stress testing)'],
    tools: ['Python', 'R', 'SPSS', 'Excel'],
    matchKeywords: ['ipo', 'capm', 'patell', 'glm', 'statist', 'quant', 'r', 'spss', 'cash plus'],
  },
  {
    id: 'technological', index: '03', labelFr: 'Outils Technologiques & Data Analytics', labelEn: 'Technology & Data Analytics',
    subtitleFr: 'Chaînes de calcul reproductibles, traitement de données et tableaux de bord décisionnels.',
    subtitleEn: 'Reproducible analytical pipelines, data processing and executive decision dashboards.',
    skillsFr: ['Python scientifique (Pandas, NumPy) pour la modélisation financière', 'Programmation statistique sous R & analyse SPSS', 'Excel avancé : modélisation dynamique & tableaux de bord KPI', 'Environnements comptables et fiscaux (Sage, SIMPL)'],
    skillsEn: ['Scientific Python (Pandas, NumPy) for financial modeling', 'Statistical programming in R & SPSS analytics', 'Advanced Excel: dynamic modeling & KPI dashboards', 'Accounting and tax environments (Sage, SIMPL)'],
    tools: ['Python', 'R', 'Excel', 'SPSS', 'Sage', 'SIMPL'],
    matchKeywords: ['python', 'r', 'excel', 'spss', 'sage', 'simpl', 'data', 'dashboard'],
  },
];

export function matchSkillGroupProof(group: SkillGroupV23, projects: CaseStudy[], certifications: Certification[], lang: Lang) {
  const kws = group.matchKeywords.map((k) => k.toLowerCase());
  const matchedProjects = projects.filter((p) => kws.some((k) => [p.title[lang], p.tagline[lang], ...p.tools, ...p.modelsAndAnalyses[lang]].join(' ').toLowerCase().includes(k)));
  const matchedCerts = certifications.filter((c) => kws.some((k) => [c.title[lang], c.issuer, c.summary[lang]].join(' ').toLowerCase().includes(k)));
  return {
    projects: matchedProjects.length > 0 ? matchedProjects : projects.slice(0, 2),
    certifications: matchedCerts.length > 0 ? matchedCerts : certifications.slice(0, 2),
  };
}