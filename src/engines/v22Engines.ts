/**
 * v22 "DOUAE RAHMANI — FINANCIAL INTELLIGENCE, BEAUTIFULLY ENGINEERED."
 * Pure TypeScript engines for:
 * - 6-Family Financial Expertise Map (zero percentages, strict tool order Python, R, Excel, SPSS, Sage, SIMPL)
 * - 6-Step Financial Problem-Solving Methodology (UNDERSTAND -> COLLECT -> MODEL -> ANALYZE -> VISUALIZE -> DECIDE)
 * - 12-Part Technical Case Study Builder + Project-Specific Data-to-Decision Pipelines
 * - DR Financial Terminal unified quantitative snapshot (reusing verified v20/v21 engines)
 */

import type { CaseStudy, Certification, Lang } from '../data/types';
import { type ShockVariableId, buildMarketCity, runButterflyEffect } from './v21Engines.ts';
import { TIME_MACHINE_PRESETS, runFinancialTimeMachine } from './v20Engines.ts';

export const CANONICAL_TOOL_ORDER = ['Python', 'R', 'Excel', 'SPSS', 'Sage', 'SIMPL'] as const;

export interface ExpertiseFamilyV22 {
  id: string;
  titleFr: string;
  titleEn: string;
  skillsFr: string[];
  skillsEn: string[];
  tools: string[];
  modelsFr: string[];
  modelsEn: string[];
  educationFr: string;
  educationEn: string;
  matchKeywords: string[];
}

export const EXPERTISE_FAMILIES_V22: ExpertiseFamilyV22[] = [
  {
    id: 'financial-engineering',
    titleFr: 'Ingénierie Financière',
    titleEn: 'Financial Engineering',
    skillsFr: ['Structuration de financement', 'Évaluation d’entreprise & projets', 'Arbitrage dette / fonds propres / crédit-bail'],
    skillsEn: ['Financing structuring', 'Corporate & project valuation', 'Debt / equity / leasing optimization'],
    tools: ['Excel', 'Python'],
    modelsFr: ['WACC · DCF · VAN · TRI', 'Tableaux d’amortissement & DSCR', 'Plans de financement pluriannuels'],
    modelsEn: ['WACC · DCF · NPV · IRR', 'Amortization schedules & DSCR', 'Multi-year financing plans'],
    educationFr: 'EMSI Tanger (5e année Génie Financier) · Stage TMSA (Tanger Med)',
    educationEn: 'EMSI Tangier (5th-Year Financial Engineering) · TMSA Internship (Tanger Med)',
    matchKeywords: ['montage', 'tmsa', 'wacc', 'dcf', 'ocp', 'excel'],
  },
  {
    id: 'quantitative-finance',
    titleFr: 'Finance Quantitative',
    titleEn: 'Quantitative Finance',
    skillsFr: ['Études d’événement boursières', 'Modélisation stochastique & rendement/risque', 'Tests paramétriques & non paramétriques'],
    skillsEn: ['Equity event studies', 'Stochastic & risk-return modeling', 'Parametric & non-parametric testing'],
    tools: ['Python', 'R', 'Excel'],
    modelsFr: ['CAPM · AR / CAR / CAAR', 'Tests Patell & Kolari-Pynnönen', 'Frontière de Markowitz & Monte-Carlo GBM'],
    modelsEn: ['CAPM · AR / CAR / CAAR', 'Patell & Kolari-Pynnönen tests', 'Markowitz Frontier & Monte Carlo GBM'],
    educationFr: 'EMSI Tanger — Option Actuariat & Finance · Projet IPO Cash Plus',
    educationEn: 'EMSI Tangier — Actuarial & Finance Track · Cash Plus IPO Study',
    matchKeywords: ['ipo', 'cash-plus', 'capm', 'python', 'r'],
  },
  {
    id: 'actuarial-science',
    titleFr: 'Actuariat',
    titleEn: 'Actuarial Science',
    skillsFr: ['Mathématiques actuarielles Vie & Non-Vie', 'Tarification & mutualisation des risques', 'Provisionnement sinistres'],
    skillsEn: ['Life & Non-Life actuarial mathematics', 'Risk pricing & pooling', 'Claims reserving'],
    tools: ['R', 'Python', 'Excel'],
    modelsFr: ['Modèles linéaires généralisés (GLM)', 'Fréquence Poisson / Sévérité Log-Normale', 'Chain-Ladder & tables de survie'],
    modelsEn: ['Generalized Linear Models (GLM)', 'Poisson frequency / Log-Normal severity', 'Chain-Ladder & survival tables'],
    educationFr: 'EMSI Tanger (Option Actuariat) · 3e place Forum Assur’Carrière 2026 (FMA · Atlantic Re)',
    educationEn: 'EMSI Tangier (Actuarial Track) · 3rd Place Forum Assur’Carrière 2026 (FMA · Atlantic Re)',
    matchKeywords: ['actuar', 'tmsa', 'assur', 'r'],
  },
  {
    id: 'risk-internal-control',
    titleFr: 'Gestion des Risques & Contrôle Interne',
    titleEn: 'Risk Management & Internal Control',
    skillsFr: ['Diagnostic financier & solvabilité', 'Stress testing & liquidité', 'Contrôle de conformité fiscale et comptable'],
    skillsEn: ['Financial diagnostics & solvency', 'Stress testing & liquidity', 'Tax & accounting compliance control'],
    tools: ['Excel', 'Sage', 'SIMPL'],
    modelsFr: ['VaR 95% & Expected Shortfall (ES)', 'Équilibre FRNG · BFR · Trésorerie Nette', 'Rapprochement & séparation des tâches'],
    modelsEn: ['VaR 95% & Expected Shortfall (ES)', 'FRNG · Working Capital · Net Cash', 'Reconciliation & segregation of duties'],
    educationFr: 'Stage DRI Tanger (Fiscalité) · Stage STM (Comptabilité) · Diagnostic OCP',
    educationEn: 'DRI Tangier Internship (Tax) · STM Internship (Accounting) · OCP Diagnostic',
    matchKeywords: ['ocp', 'dri', 'stm', 'sage', 'simpl', 'akdital', 'risque'],
  },
  {
    id: 'stats-data-analytics',
    titleFr: 'Statistiques & Data Analytics',
    titleEn: 'Statistics & Data Analytics',
    skillsFr: ['Analyse exploratoire & nettoyage de données', 'Économétrie & corrélations', 'Restitution analytique & KPI décisionnels'],
    skillsEn: ['Exploratory analysis & data cleaning', 'Econometrics & correlation analysis', 'Analytical reporting & decision KPIs'],
    tools: ['Python', 'R', 'Excel', 'SPSS'],
    modelsFr: ['Régressions & tests d’hypothèses', 'Séries chronologiques & volatilité', 'Tableaux croisés & synthèses visuelles'],
    modelsEn: ['Regressions & hypothesis testing', 'Time series & volatility', 'Pivot tables & visual executive reporting'],
    educationFr: 'EMSI Tanger — Modules Data Analytics, Statistiques & Économétrie',
    educationEn: 'EMSI Tangier — Data Analytics, Statistics & Econometrics Modules',
    matchKeywords: ['python', 'r', 'spss', 'ipo', 'ocp', 'akdital', 'tmsa'],
  },
  {
    id: 'financial-technology',
    titleFr: 'Technologie Financière (FinTech)',
    titleEn: 'Financial Technology',
    skillsFr: ['Automatisation de scripts financiers', 'Simulateurs pédagogiques interactifs', 'Tableaux de bord & visualisation de données'],
    skillsEn: ['Financial script automation', 'Interactive pedagogical simulators', 'Data visualization & executive dashboards'],
    tools: ['Python', 'R', 'Excel'],
    modelsFr: ['Pipelines reproductibles Pandas / NumPy', 'Simulateurs de scénarios macro & portefeuille', 'Visualisation interactive de surfaces & réseaux'],
    modelsEn: ['Reproducible Pandas / NumPy pipelines', 'Macro & portfolio scenario simulators', 'Interactive surface & network visualization'],
    educationFr: 'EMSI Tanger · Plateforme digitale DR — Financial Intelligence',
    educationEn: 'EMSI Tangier · DR Digital Platform — Financial Intelligence',
    matchKeywords: ['python', 'ipo', 'montage', 'tmsa'],
  },
];

export function matchFamilyEvidence(
  family: ExpertiseFamilyV22,
  projects: CaseStudy[],
  certifications: Certification[],
  selectedTool?: string | null
): { projects: CaseStudy[]; certifications: Certification[] } {
  const matchedProjects = projects.filter((p) => {
    const hay = `${p.id} ${p.title.fr} ${p.title.en} ${p.tools.join(' ')} ${p.domains.join(' ')}`.toLowerCase();
    if (selectedTool) {
      return p.tools.some((t) => t.toLowerCase() === selectedTool.toLowerCase()) || hay.includes(selectedTool.toLowerCase());
    }
    return family.matchKeywords.some((kw) => hay.includes(kw));
  });

  const matchedCerts = certifications.filter((c) => {
    const hay = `${c.title.fr} ${c.title.en} ${c.issuer} ${c.domains.join(' ')}`.toLowerCase();
    return family.matchKeywords.some((kw) => hay.includes(kw));
  });

  return {
    projects: matchedProjects.length > 0 ? matchedProjects : projects.slice(0, 2),
    certifications: matchedCerts.length > 0 ? matchedCerts : certifications.slice(0, 2),
  };
}

// ============================================================================
// 2. HOW I SOLVE FINANCIAL PROBLEMS (6-Step Interactive Process)
// ============================================================================

export interface ProblemSolvingStepV22 {
  step: number;
  code: 'UNDERSTAND' | 'COLLECT' | 'MODEL' | 'ANALYZE' | 'VISUALIZE' | 'DECIDE';
  titleFr: string;
  titleEn: string;
  goalFr: string;
  goalEn: string;
  methodsFr: string[];
  methodsEn: string[];
  tools: string[];
  exampleProjectId: string;
  exampleFr: string;
  exampleEn: string;
  outputFr: string;
  outputEn: string;
}

export const PROBLEM_SOLVING_STEPS_V22: ProblemSolvingStepV22[] = [
  {
    step: 1,
    code: 'UNDERSTAND',
    titleFr: 'Comprendre la problématique',
    titleEn: 'Frame the Financial Problem',
    goalFr: 'Traduire un enjeu métier (financement, risque, valorisation ou conformité) en hypothèses vérifiables.',
    goalEn: 'Translate a business challenge (financing, risk, valuation, or compliance) into testable hypotheses.',
    methodsFr: ['Cadrage des objectifs & contraintes', 'Identification des risques clés', 'Définition des indicateurs de décision'],
    methodsEn: ['Objective & constraint scoping', 'Key risk identification', 'Decision KPI definition'],
    tools: ['Excel', 'Python'],
    exampleProjectId: 'ipo-cash-plus',
    exampleFr: 'IPO Cash Plus : définir la fenêtre d’événement et les hypothèses de contagion sur 12 institutions financières cotées.',
    exampleEn: 'Cash Plus IPO: scoping the event window and contagion hypotheses across 12 listed financial institutions.',
    outputFr: 'Cahier d’hypothèses clair et périmètre d’analyse validé.',
    outputEn: 'Clear hypothesis brief and validated analytical scope.',
  },
  {
    step: 2,
    code: 'COLLECT',
    titleFr: 'Collecter & fiabiliser les données',
    titleEn: 'Collect & Validate Data',
    goalFr: 'Rassembler des séries historiques, bilans ou pièces comptables fiables et éliminer les biais.',
    goalEn: 'Gather reliable historical series, balance sheets, or accounting vouchers and remove anomalies.',
    methodsFr: ['Extraction & nettoyage des séries', 'Contrôle de cohérence comptable', 'Alignement des calendriers boursiers'],
    methodsEn: ['Series extraction & cleaning', 'Accounting consistency checks', 'Market calendar alignment'],
    tools: ['Python', 'Excel', 'Sage', 'SIMPL'],
    exampleProjectId: 'diagnostic-ocp',
    exampleFr: 'Diagnostic OCP : collecte et retraitement fonctionnel des états financiers pluriannuels.',
    exampleEn: 'OCP Diagnostic: collecting and restating multi-year financial statements into functional balances.',
    outputFr: 'Jeu de données propre, auditable et prêt pour la modélisation.',
    outputEn: 'Clean, auditable dataset ready for modeling.',
  },
  {
    step: 3,
    code: 'MODEL',
    titleFr: 'Modéliser mathématiquement',
    titleEn: 'Build the Quantitative Model',
    goalFr: 'Construire un modèle transparent (CAPM, DCF/WACC, GLM ou stress test) adapté à la réalité du cas.',
    goalEn: 'Construct a transparent model (CAPM, DCF/WACC, GLM, or stress test) grounded in the case.',
    methodsFr: ['Estimation CAPM & rendements anormaux', 'Structuration WACC / VAN / TRI', 'Paramétrage actuariel & scénarios'],
    methodsEn: ['CAPM & abnormal return estimation', 'WACC / NPV / IRR structuring', 'Actuarial & scenario parameterization'],
    tools: ['Python', 'R', 'Excel'],
    exampleProjectId: 'montage-financier',
    exampleFr: 'Montage Financier : modélisation comparative fonds propres, dette bancaire et crédit-bail.',
    exampleEn: 'Investment Financing: comparative modeling of equity, bank debt, and leasing.',
    outputFr: 'Modèle dynamique reproductible avec hypothèses documentées.',
    outputEn: 'Reproducible dynamic model with documented assumptions.',
  },
  {
    step: 4,
    code: 'ANALYZE',
    titleFr: 'Tester, stresser & valider',
    titleEn: 'Test, Stress & Validate',
    goalFr: 'Vérifier la robustesse statistique et mesurer la sensibilité aux chocs extrêmes.',
    goalEn: 'Verify statistical robustness and measure sensitivity under extreme shocks.',
    methodsFr: ['Tests Patell & Kolari-Pynnönen', 'Analyses de sensibilité & stress tests', 'Contrôle des limites du modèle'],
    methodsEn: ['Patell & Kolari-Pynnönen tests', 'Sensitivity & stress testing', 'Model-limit verification'],
    tools: ['R', 'Python', 'SPSS', 'Excel'],
    exampleProjectId: 'ipo-cash-plus',
    exampleFr: 'IPO Cash Plus : validation croisée paramétrique et non paramétrique des CAR[-2,+2].',
    exampleEn: 'Cash Plus IPO: parametric and non-parametric cross-validation of CAR[-2,+2].',
    outputFr: 'Diagnostic robuste distinguant signal réel et bruit statistique.',
    outputEn: 'Robust diagnostic separating genuine signal from statistical noise.',
  },
  {
    step: 5,
    code: 'VISUALIZE',
    titleFr: 'Visualiser avec clarté',
    titleEn: 'Visualize with Clarity',
    goalFr: 'Rendre les résultats lisibles en quelques secondes pour des dirigeants ou comités techniques.',
    goalEn: 'Make complex findings immediately legible for executives and technical committees.',
    methodsFr: ['Graphiques de trajectoires & sensibilités', 'Synthèse visuelle FRNG / BFR / TN', 'Hiérarchisation éditoriale des KPI'],
    methodsEn: ['Trajectory & sensitivity charts', 'Visual FRNG / BFR / Net Cash synthesis', 'Editorial KPI hierarchy'],
    tools: ['Excel', 'Python', 'R'],
    exampleProjectId: 'diagnostic-ocp',
    exampleFr: 'Diagnostic OCP : tableaux de bord synthétisant solvabilité, rentabilité et trésorerie nette.',
    exampleEn: 'OCP Diagnostic: dashboards synthesizing solvency, profitability, and net cash position.',
    outputFr: 'Support visuel clair, précis et directement exploitable.',
    outputEn: 'Clear, accurate, executive-ready visual narrative.',
  },
  {
    step: 6,
    code: 'DECIDE',
    titleFr: 'Éclairer la décision',
    titleEn: 'Inform the Decision',
    goalFr: 'Formuler des recommandations concrètes, chiffrées et assorties de leurs limites.',
    goalEn: 'Deliver concrete, quantified recommendations paired with transparent limitations.',
    methodsFr: ['Arbitrage rendement / risque', 'Plan d’action & contrôles clés', 'Restitution transparente des limites'],
    methodsEn: ['Risk-return trade-off arbitration', 'Action plan & key controls', 'Transparent communication of limits'],
    tools: ['Excel', 'Python'],
    exampleProjectId: 'montage-financier',
    exampleFr: 'Montage Financier : recommandation de la structure de levier maximisant la VAN sous contrainte de DSCR.',
    exampleEn: 'Investment Financing: recommending the leverage structure maximizing NPV under DSCR constraints.',
    outputFr: 'Décision financière argumentée, traçable et prête à exécuter.',
    outputEn: 'Defensible, traceable financial decision ready for execution.',
  },
];

// ============================================================================
// 3. 12-PART TECHNICAL CASE STUDY BUILDER + PROJECT PIPELINE
// ============================================================================

export interface TwelvePartCaseStudy {
  id: string;
  pipeline: string[];
  sections: {
    num: string;
    title: string;
    content: string;
  }[];
}

export function buildTwelvePartCaseStudy(p: CaseStudy, lang: Lang): TwelvePartCaseStudy {
  const fr = lang === 'fr';
  const isIpo = p.id.includes('ipo') || p.id.includes('cash-plus');
  const isMontage = p.id.includes('montage');
  const isOcp = p.id.includes('ocp');

  const pipeline = isIpo
    ? ['DATA INPUT (12 BANQUES)', 'NETTOYAGE & ALIGNEMENT', 'MODÈLE CAPM', 'TESTS AR/CAR/PATELL', 'VISUALISATION CAR', 'DÉCISION MARCHÉ']
    : isMontage
      ? ['HYPOTHÈSES CAPEX', 'PLAN DE FINANCEMENT', 'MODÈLE WACC / DCF', 'STRESS TEST DSCR', 'DASHBOARD VAN/TRI', 'ARBITRAGE LEVIER']
      : isOcp
        ? ['ÉTATS FINANCIERS', 'RETRAITEMENT BILAN', 'RATIOS & FRNG/BFR', 'ANALYSE SOLVABILITÉ', 'SYNTHÈSE VISUELLE', 'RECOMMANDATIONS']
        : ['DATA INPUT', 'CLEANING', 'FINANCIAL MODEL', 'RISK ANALYSIS', 'DASHBOARD', 'DECISION'];

  const notPublic = fr
    ? 'Non disponible publiquement (travail académique / confidentiel — résumé méthodologique et démonstration disponibles sur demande).'
    : 'Not publicly available (academic / confidential work — methodology summary and walkthrough available upon request).';

  const sections = [
    { num: '01', title: 'Executive Summary', content: p.tagline[lang] },
    { num: '02', title: 'Business Problem', content: p.context[lang] },
    { num: '03', title: 'Data Sources', content: p.dataUsed[lang] },
    { num: '04', title: 'Financial Methodology', content: p.methodology[lang].join(' · ') },
    { num: '05', title: 'Mathematical Models', content: p.modelsAndAnalyses[lang].join(' · ') },
    {
      num: '06',
      title: 'Technical Architecture',
      content: fr
        ? `Chaîne analytique reproductible construite avec ${p.tools.join(', ')} : ${pipeline.join(' → ')}.`
        : `Reproducible analytical workflow built with ${p.tools.join(', ')}: ${pipeline.join(' → ')}.`,
    },
    {
      num: '07',
      title: 'Implementation',
      content: p.objectives[lang].join(' · '),
    },
    {
      num: '08',
      title: 'Interactive Demonstration',
      content: isIpo
        ? fr
          ? 'Comparateur visuel CAPM CAR[-2,+2] (valeurs illustratives du modèle) et simulateur Quant Lab disponibles dans la section 04.'
          : 'Interactive CAPM CAR[-2,+2] visual comparator (illustrative model values) and Quant Lab simulator available in Chapter 04.'
        : fr
          ? 'Comparateur visuel Avant/Après intégré dans Selected Work et moteurs de stress-test accessibles dans le DR Financial Terminal.'
          : 'Integrated Before/After visual comparator in Selected Work and stress-testing engines accessible in the DR Financial Terminal.',
    },
    { num: '09', title: 'Results', content: `${p.results[lang]} ${p.resultsNote[lang] ? `(${p.resultsNote[lang]})` : ''}`.trim() },
    { num: '10', title: 'Limitations', content: p.limitsAndPerspectives[lang] },
    { num: '11', title: 'Skills Demonstrated', content: `${p.tools.join(' · ')} — ${p.domains.join(', ')}` },
    { num: '12', title: 'Documents & Source Code', content: notPublic },
  ];

  return { id: p.id, pipeline, sections };
}

// ============================================================================
// 4. DR FINANCIAL TERMINAL SNAPSHOT (Pro Mode unifying shared verified engines)
// ============================================================================

export function computeTerminalSnapshot(variable: ShockVariableId, intensity: number) {
  const butterfly = runButterflyEffect(variable, intensity);
  const city = buildMarketCity(variable, intensity, 'ALL');
  const preset =
    (intensity >= 1.2 && (variable === 'volatility' || variable === 'liquidity')
      ? TIME_MACHINE_PRESETS.find((p) => p.id.includes('cris'))
      : variable === 'inflation' && intensity > 0.5
        ? TIME_MACHINE_PRESETS.find((p) => p.id.includes('inflat'))
        : variable === 'growth' && intensity > 0.5
          ? TIME_MACHINE_PRESETS.find((p) => p.id.includes('crois') || p.id.includes('growth'))
          : TIME_MACHINE_PRESETS[0]) ?? TIME_MACHINE_PRESETS[0];

  const timeMachine = runFinancialTimeMachine({
    initialCapitalMad: 100_000,
    ...preset.params,
    seed: 2027,
  });

  const avgMarketPerf = Number(
    (city.buildings.reduce((acc, b) => acc + b.perfPct, 0) / city.buildings.length).toFixed(2)
  );
  const totalSimulatedCapBn = Number(
    city.buildings.reduce((acc, b) => acc + b.marketCapBnMAD, 0).toFixed(1)
  );

  return {
    butterfly,
    buildings: city.buildings,
    timeMachine,
    presetLabelFr: preset.labelFr,
    presetLabelEn: preset.labelEn,
    avgMarketPerf,
    totalSimulatedCapBn,
  };
}
