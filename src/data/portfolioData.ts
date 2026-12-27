import {
  CaseStudy,
  Certification,
  SkillDomain,
  SkillNode,
  TimelineStep,
} from './types';

export const PROFILE = {
  name: 'Douae Rahmani',
  role: {
    fr: 'Élève-ingénieure en Génie Financier — Option Actuariat & Finance',
    en: 'Financial Engineering Student — Actuarial Science & Finance Track',
  },
  tagline: {
    fr: 'Je mesure le risque pour éclairer la décision.',
    en: 'Measuring risk to inform strategic decisions.',
  },
  rotatingExpertise: {
    fr: [
      'Actuariat & Gestion des Risques',
      'Finance Quantitative & Modélisation',
      'Ingénierie Financière & Corporate',
      'Data Analytics & Contrôle Interne',
    ],
    en: [
      'Actuarial Science & Risk Management',
      'Quantitative Finance & Modeling',
      'Financial Engineering & Corporate',
      'Data Analytics & Internal Control',
    ],
  },
  availability: {
    fr: 'Stage PFE de 4 mois · Disponible dès le 1er février 2027',
    en: '4-Month Final-Year Internship (PFE) · Available from Feb 1, 2027',
  },
  availabilityShort: {
    fr: 'PFE 4 mois · 1er fév. 2027',
    en: 'PFE 4 mos · Feb 1, 2027',
  },
  school: {
    fr: 'EMSI Tanger — 5e année Génie Financier (2022–2027)',
    en: 'EMSI Tangier — 5th-Year Financial Engineering (2022–2027)',
  },
  summary: {
    fr: "Élève-ingénieure en 5e année de Génie Financier, option Actuariat et Finance, à l'EMSI Tanger. Formée aux mathématiques actuarielles, à l'assurance vie et non-vie, à la gestion des risques et à l'analyse financière, je transforme les données en modèles rigoureux et en recommandations opérationnelles.",
    en: '5th-year Financial Engineering student (Actuarial Science & Finance track) at EMSI Tangier. Trained in actuarial mathematics, life and non-life insurance, risk management, and financial analysis, I turn financial data into rigorous models and actionable recommendations.',
  },
  email: 'rahmanidouae2005@gmail.com',
  linkedin: 'https://www.linkedin.com/in/douae-rahmani-706a262aa/',
  github: 'https://github.com/rahmanidouae2005-source',
  location: {
    fr: 'Tanger, Maroc · Mobilité Maroc & International',
    en: 'Tangier, Morocco · Mobile across Morocco & Abroad',
  },
  distinction: {
    badge: {
      fr: '3e place · Olympiades Forum Assur’Carrière (FMA)',
      en: '3rd Place · Forum Assur’Carrière Olympiads (FMA)',
    },
    date: { fr: 'Novembre 2026 · Casablanca', en: 'November 2026 · Casablanca' },
    detail: {
      fr: 'Distinction obtenue lors des Olympiades du Forum Assur’Carrière organisé par la Fédération Marocaine de l’Assurance (FMA) à Casablanca.',
      en: 'Awarded 3rd place at the Forum Assur’Carrière Olympiads organized by the Moroccan Insurance Federation (FMA) in Casablanca.',
    },
  },
  toolsOrdered: [
    { name: 'Python', detail: 'Pandas, NumPy' },
    { name: 'R', detail: 'Statistiques & Actuariat' },
    { name: 'Excel', detail: 'Modélisation, TCD, KPI' },
    { name: 'SPSS', detail: 'Analyse statistique' },
    { name: 'Sage', detail: 'Comptabilité générale' },
    { name: 'SIMPL', detail: 'Télédéclaration fiscale & SIT' },
    { name: 'Word', detail: 'Rapports & synthèses' },
    { name: 'PowerPoint', detail: 'Restitutions analytiques' },
  ],
  languages: [
    { name: { fr: 'Arabe', en: 'Arabic' }, level: { fr: 'Langue maternelle', en: 'Native' } },
    { name: { fr: 'Français', en: 'French' }, level: { fr: 'Avancé (C1)', en: 'Advanced (C1)' } },
    { name: { fr: 'Anglais', en: 'English' }, level: { fr: 'Avancé (C1)', en: 'Advanced (C1)' } },
  ],
  softSkills: {
    fr: ['Rigueur et organisation', 'Esprit d’analyse et de synthèse', 'Travail en équipe', 'Communication', 'Leadership', 'Adaptabilité'],
    en: ['Rigor & Organization', 'Analytical & Synthetic Thinking', 'Teamwork', 'Communication', 'Leadership', 'Adaptability'],
  },
};

export const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: 'actuariat-risques',
    label: { fr: 'Actuariat & Gestion des Risques', en: 'Actuarial Science & Risk Management' },
    shortLabel: { fr: 'Actuariat & Risques', en: 'Actuarial & Risk' },
    accent: '#22D3EE',
    summary: {
      fr: 'Mathématiques actuarielles, assurance vie/non-vie, GLM, analyse des données discrètes, gestion des risques financiers et réglementation banques/assurances.',
      en: 'Actuarial mathematics, life/non-life insurance, GLMs, discrete data analysis, financial risk management, and banking/insurance regulation.',
    },
  },
  {
    id: 'finance-quantitative',
    label: { fr: 'Finance Quantitative & Économétrie', en: 'Quantitative Finance & Econometrics' },
    shortLabel: { fr: 'Finance Quant.', en: 'Quant Finance' },
    accent: '#818CF8',
    summary: {
      fr: 'Modèles CAPM, études d’événement (AR/CAR/CAAR), tests paramétriques et non paramétriques (Patell, Kolari-Pynnönen) et projections quantitatives.',
      en: 'CAPM models, event studies (AR/CAR/CAAR), parametric/non-parametric tests (Patell, Kolari-Pynnönen), and quantitative projections.',
    },
  },
  {
    id: 'ingenierie-financiere',
    label: { fr: 'Ingénierie Financière & Structuration', en: 'Financial Engineering & Structuring' },
    shortLabel: { fr: 'Ingénierie Fin.', en: 'Fin. Engineering' },
    accent: '#38BDF8',
    summary: {
      fr: 'Montage financier (fonds propres, dette bancaire, crédit-bail), évaluation de projets (VAN, TRI), valorisation (DCF, multiples) et finance internationale.',
      en: 'Financial structuring (equity, bank debt, leasing), project evaluation (NPV, IRR), valuation (DCF, multiples), and international finance.',
    },
  },
  {
    id: 'finance-entreprise',
    label: { fr: 'Finance d’Entreprise & Diagnostic', en: 'Corporate Finance & Diagnostics' },
    shortLabel: { fr: 'Corporate Finance', en: 'Corporate Finance' },
    accent: '#34D399',
    summary: {
      fr: 'Diagnostic financier, structure financière, rentabilité, trésorerie, BFR, plans de financement, business plans et analyse concurrentielle.',
      en: 'Financial diagnostics, capital structure, profitability, cash flow, working capital, financing plans, business plans, and competitive analysis.',
    },
  },
  {
    id: 'controle-interne',
    label: { fr: 'Contrôle de Gestion & Contrôle Interne', en: 'Management & Internal Control' },
    shortLabel: { fr: 'Contrôle Interne', en: 'Internal Control' },
    accent: '#F59E0B',
    summary: {
      fr: 'Budgets, analyse des écarts, comptabilité analytique, tableaux de bord (KPI), audit des processus et contrôle sur pièces.',
      en: 'Budgets, variance analysis, cost accounting, KPI dashboards, process auditing, and documentary compliance control.',
    },
  },
  {
    id: 'comptabilite-fiscalite',
    label: { fr: 'Comptabilité & Fiscalité', en: 'Accounting & Taxation' },
    shortLabel: { fr: 'Compta & Fiscalité', en: 'Accounting & Tax' },
    accent: '#F472B6',
    summary: {
      fr: 'Comptabilité générale (CGNC), consolidation, fiscalité marocaine (IS, TVA, IR), contrôle fiscal sur pièces et télédéclarations.',
      en: 'General accounting (CGNC), consolidation, Moroccan taxation (CIT, VAT, PIT), documentary tax audits, and electronic filings.',
    },
  },
  {
    id: 'data-analytics',
    label: { fr: 'Data Analytics & Programmation', en: 'Data Analytics & Programming' },
    shortLabel: { fr: 'Data & Tech', en: 'Data & Tech' },
    accent: '#A78BFA',
    summary: {
      fr: 'Python (Pandas, NumPy), R, Excel avancé (modélisation, TCD, KPI), SPSS, Sage et applications fiscales SIMPL / SIT.',
      en: 'Python (Pandas, NumPy), R, Advanced Excel (modeling, pivot tables, KPIs), SPSS, Sage, and SIMPL / SIT tax systems.',
    },
  },
];

export const CERTIFICATIONS: Certification[] = [
  {
    id: 'cert-ibm',
    title: { fr: 'Python for Data Science, AI & Development', en: 'Python for Data Science, AI & Development' },
    issuer: 'IBM',
    platform: 'Coursera',
    domains: ['data-analytics', 'finance-quantitative'],
    summary: {
      fr: 'Programmation Python appliquée à la manipulation de données (Pandas, NumPy) et au développement analytique.',
      en: 'Python programming applied to data manipulation (Pandas, NumPy) and analytical development.',
    },
  },
  {
    id: 'cert-uiuc',
    title: { fr: 'Corporate Finance II: Financing Investments and Managing Risk', en: 'Corporate Finance II: Financing Investments and Managing Risk' },
    issuer: 'University of Illinois Urbana-Champaign',
    platform: 'Coursera',
    domains: ['ingenierie-financiere', 'finance-entreprise', 'actuariat-risques'],
    summary: {
      fr: 'Financement des investissements, structure du capital, coût du capital et gestion des risques financiers.',
      en: 'Investment financing, capital structure, cost of capital, and financial risk management.',
    },
  },
  {
    id: 'cert-educba',
    title: { fr: 'Complete Insurance Operations & Risk Management', en: 'Complete Insurance Operations & Risk Management' },
    issuer: 'EDUCBA',
    platform: 'Coursera',
    domains: ['actuariat-risques'],
    summary: {
      fr: 'Opérations d’assurance, cycle de souscription, gestion des sinistres et pilotage des risques assurantiels.',
      en: 'Insurance operations, underwriting lifecycle, claims management, and insurance risk steering.',
    },
  },
  {
    id: 'cert-uva',
    title: { fr: 'Foundations of Business Strategy', en: 'Foundations of Business Strategy' },
    issuer: 'University of Virginia',
    platform: 'Coursera',
    domains: ['finance-entreprise'],
    summary: {
      fr: 'Analyse stratégique, positionnement concurrentiel et création de valeur durable.',
      en: 'Strategic analysis, competitive positioning, and sustainable value creation.',
    },
  },
  {
    id: 'cert-ofppt',
    title: { fr: 'Accueil professionnel, Interculturalité et Leadership citoyen', en: 'Professional Hospitality, Interculturality & Civic Leadership' },
    issuer: 'OFPPT',
    platform: 'Formation qualifiante',
    domains: ['controle-interne'],
    summary: {
      fr: 'Communication professionnelle, coordination interculturelle et leadership sur le terrain.',
      en: 'Professional communication, cross-cultural coordination, and on-site leadership.',
    },
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'tmsa',
    kind: 'internship',
    featured: true,
    title: {
      fr: 'Analyse Financière & Modélisation Actuarielle',
      en: 'Financial Analysis & Actuarial Modeling',
    },
    organization: {
      fr: 'Tanger Med Special Agency (TMSA)',
      en: 'Tanger Med Special Agency (TMSA)',
    },
    period: { fr: 'Juillet 2026 – Août 2026', en: 'July 2026 – August 2026' },
    year: 2026,
    location: { fr: 'Tanger, Maroc', en: 'Tangier, Morocco' },
    domains: ['actuariat-risques', 'finance-quantitative', 'controle-interne', 'data-analytics'],
    tools: ['Python', 'Excel'],
    tagline: {
      fr: 'Modèles quantitatifs et actuariels sous Python, suivi budgétaire et tableaux de bord KPI au sein de l’agence portuaire Tanger Med.',
      en: 'Quantitative and actuarial Python models, budget variance monitoring, and Excel KPI reporting at Tanger Med Special Agency.',
    },
    context: {
      fr: "Au sein de Tanger Med Special Agency (TMSA), le pilotage financier nécessite d'articuler analyse des états financiers, suivi budgétaire rigoureux et évaluation quantitative des risques financiers.",
      en: 'Within Tanger Med Special Agency (TMSA), financial steering requires combining financial statement analysis, strict budget monitoring, and quantitative financial risk assessment.',
    },
    objectives: {
      fr: [
        'Analyser les états financiers et les ratios de performance.',
        'Assurer le suivi budgétaire et l’analyse des écarts.',
        'Développer des modèles quantitatifs et actuariels sous Python pour les projections et l’évaluation des risques financiers.',
        'Concevoir des tableaux de bord et reportings de pilotage sous Excel (TCD, KPI).',
      ],
      en: [
        'Analyze financial statements and performance ratios.',
        'Monitor budgets and perform variance analysis.',
        'Develop quantitative and actuarial models in Python for projections and financial risk evaluation.',
        'Design management dashboards and KPI reports in Excel (pivot tables, KPIs).',
      ],
    },
    methodology: {
      fr: [
        'Lecture structurée des états financiers et calcul des ratios clés de performance.',
        'Suivi comparatif budget vs. réalisé avec identification et qualification des écarts.',
        'Implémentation sous Python (Pandas, NumPy) de scripts de projection et d’évaluation des risques.',
        'Restitution visuelle via des tableaux de bord dynamiques Excel orientés décision.',
      ],
      en: [
        'Structured review of financial statements and computation of key performance ratios.',
        'Budget vs. actual monitoring with identification and qualification of variances.',
        'Implementation in Python (Pandas, NumPy) of projection and risk assessment scripts.',
        'Decision-oriented reporting through dynamic Excel KPI dashboards.',
      ],
    },
    dataUsed: {
      fr: 'États financiers internes, données budgétaires et historiques de suivi financier de l’entité (données confidentielles d’entreprise).',
      en: 'Internal financial statements, budget tracking series, and historical financial figures (confidential corporate data).',
    },
    modelsAndAnalyses: {
      fr: [
        'Analyse des états financiers et ratios de performance.',
        'Suivi budgétaire et décomposition des écarts.',
        'Modèles quantitatifs et actuariels de projection et d’évaluation des risques financiers sous Python.',
        'Tableaux de bord automatisés Excel (TCD, indicateurs clés de performance).',
      ],
      en: [
        'Financial statement and performance ratio analysis.',
        'Budget tracking and variance decomposition.',
        'Quantitative and actuarial projection and financial risk models in Python.',
        'Automated Excel dashboards (pivot tables and KPIs).',
      ],
    },
    results: {
      fr: 'Production de modèles quantitatifs et actuariels opérationnels sous Python, d’analyses budgétaires et d’écarts, ainsi que de tableaux de bord Excel (TCD et KPI) utilisés pour le suivi financier.',
      en: 'Delivered operational quantitative and actuarial Python models, budget variance analyses, and Excel KPI dashboards supporting financial monitoring.',
    },
    resultsNote: {
      fr: 'Les chiffres financiers internes de TMSA relèvent de la confidentialité et ne sont pas publiés.',
      en: 'Internal TMSA financial figures are confidential and are not disclosed.',
    },
    vizType: 'tmsa-pipeline',
    skillsDemonstrated: {
      fr: ['Modélisation actuarielle & quantitative', 'Python (Pandas, NumPy)', 'Suivi budgétaire & analyse des écarts', 'Reporting Excel (TCD, KPI)', 'Gestion des risques financiers'],
      en: ['Actuarial & quantitative modeling', 'Python (Pandas, NumPy)', 'Budget & variance analysis', 'Excel KPI reporting', 'Financial risk management'],
    },
    limitsAndPerspectives: {
      fr: 'Durée de stage de 2 mois centrée sur les livrables prioritaires ; perspective d’industrialisation de la chaîne Python → Reporting dans le cadre d’un stage PFE de 4 mois.',
      en: '2-month internship focused on core deliverables; clear path to industrialize the Python-to-reporting workflow during a 4-month PFE.',
    },
  },
  {
    id: 'ipo-cash-plus',
    kind: 'project',
    featured: true,
    title: {
      fr: 'Étude d’événement : Impact de l’IPO de Cash Plus',
      en: 'Event Study: Market Impact of the Cash Plus IPO',
    },
    organization: {
      fr: 'Projet Académique — EMSI Tanger',
      en: 'Academic Research Project — EMSI Tangier',
    },
    period: { fr: 'Novembre 2025 – Janvier 2026', en: 'November 2025 – January 2026' },
    year: 2026,
    domains: ['finance-quantitative', 'actuariat-risques', 'data-analytics'],
    tools: ['Python', 'Excel'],
    tagline: {
      fr: 'Évaluation économétrique de l’impact de l’introduction en bourse de Cash Plus sur 12 institutions financières cotées (CAPM, AR/CAR/CAAR, Patell, Kolari-Pynnönen).',
      en: 'Econometric evaluation of the Cash Plus IPO impact on 12 listed financial institutions (CAPM, AR/CAR/CAAR, Patell, Kolari-Pynnönen tests).',
    },
    context: {
      fr: "L'introduction en bourse (IPO) d'un acteur majeur des services financiers comme Cash Plus peut engendrer des effets de contagion, de réallocation sectorielle ou de réévaluation sur les institutions financières déjà cotées.",
      en: 'The IPO of a major financial services player such as Cash Plus can trigger spillover, sector reallocation, or repricing effects across listed financial institutions.',
    },
    objectives: {
      fr: [
        'Mesurer l’existence et l’ampleur de rendements anormaux autour de l’IPO de Cash Plus.',
        'Évaluer la réaction boursière d’un panel de 12 institutions financières cotées.',
        'Tester statistiquement la significativité des effets à court terme et à moyen terme.',
      ],
      en: [
        'Measure the existence and magnitude of abnormal returns around the Cash Plus IPO.',
        'Assess market reaction across a panel of 12 listed financial institutions.',
        'Statistically test short-term and medium-term significance.',
      ],
    },
    methodology: {
      fr: [
        'Définition de la fenêtre d’estimation et des fenêtres d’événement autour de l’IPO.',
        'Estimation des rendements attendus par le modèle de marché / CAPM pour chacun des 12 titres.',
        'Calcul des rendements anormaux (AR), cumulés (CAR) et moyens cumulés (CAAR).',
        'Validation statistique via le test de Patell et le test de Kolari-Pynnönen (robuste à la corrélation transversale).',
      ],
      en: [
        'Definition of estimation and event windows around the IPO date.',
        'Expected return estimation via the CAPM / market model for each of the 12 stocks.',
        'Computation of Abnormal Returns (AR), Cumulative Abnormal Returns (CAR), and CAAR.',
        'Statistical validation using Patell and Kolari-Pynnönen tests (robust to cross-sectional correlation).',
      ],
    },
    dataUsed: {
      fr: 'Séries historiques de cours boursiers de 12 institutions financières cotées et indice de marché de référence.',
      en: 'Historical stock price series for 12 listed financial institutions and benchmark market index.',
    },
    modelsAndAnalyses: {
      fr: [
        'Modèle d’évaluation des actifs financiers (CAPM).',
        'Calcul des AR, CAR et CAAR sur fenêtres court et moyen terme.',
        'Test paramétrique de Patell.',
        'Test de Kolari-Pynnönen corrigé de la dépendance transversale entre titres du même secteur.',
      ],
      en: [
        'Capital Asset Pricing Model (CAPM).',
        'AR, CAR, and CAAR over short- and medium-term event windows.',
        'Patell parametric significance test.',
        'Kolari-Pynnönen test adjusted for cross-sectional correlation within the sector.',
      ],
    },
    results: {
      fr: 'Mise en évidence d’une réaction modérée à court terme sur le panel des 12 institutions financières cotées, sans impact statistiquement significatif à moyen terme.',
      en: 'Identified a moderate short-term reaction across the 12 listed financial institutions, with no statistically significant medium-term impact.',
    },
    resultsNote: {
      fr: 'Conclusion empirique issue directement de l’étude académique réalisée (nov. 2025 – janv. 2026).',
      en: 'Empirical conclusion directly from the completed academic study (Nov 2025 – Jan 2026).',
    },
    vizType: 'ipo-event',
    skillsDemonstrated: {
      fr: ['Économétrie financière', 'CAPM & études d’événement', 'Tests Patell & Kolari-Pynnönen', 'Analyse statistique rigoureuse', 'Interprétation de marché'],
      en: ['Financial econometrics', 'CAPM & event studies', 'Patell & Kolari-Pynnönen tests', 'Statistical rigor', 'Market interpretation'],
    },
    limitsAndPerspectives: {
      fr: 'Sensibilité des études d’événement à la liquidité des titres et aux événements concomitants ; extension possible via un modèle multi-facteurs ou l’analyse des volumes.',
      en: 'Event studies remain sensitive to stock liquidity and confounding events; extensible via multi-factor models or trading-volume analysis.',
    },
  },
  {
    id: 'montage-financier',
    kind: 'project',
    featured: true,
    title: {
      fr: 'Montage Financier d’un Projet d’Investissement',
      en: 'Financial Structuring of an Investment Project',
    },
    organization: {
      fr: 'Projet Académique — EMSI Tanger',
      en: 'Academic Project — EMSI Tangier',
    },
    period: { fr: 'Depuis septembre 2026', en: 'Since September 2026' },
    year: 2026,
    domains: ['ingenierie-financiere', 'finance-entreprise', 'actuariat-risques'],
    tools: ['Excel'],
    tagline: {
      fr: 'Structuration complète du financement (fonds propres, dette bancaire, crédit-bail), tableaux d’amortissement, VAN, TRI et capacité de remboursement.',
      en: 'End-to-end financing structure (equity, bank debt, leasing), amortization schedules, NPV, IRR, and debt repayment capacity.',
    },
    context: {
      fr: "La viabilité d'un projet d'investissement repose autant sur sa rentabilité intrinsèque que sur l'adéquation de sa structure de financement aux flux futurs et aux contraintes de remboursement.",
      en: 'An investment project’s viability depends both on its intrinsic profitability and on aligning its financing mix with future cash flows and debt-service constraints.',
    },
    objectives: {
      fr: [
        'Évaluer précisément les besoins globaux de financement du projet.',
        'Comparer et combiner les sources de financement (fonds propres, dette bancaire, crédit-bail).',
        'Construire le plan de financement et les tableaux d’amortissement.',
        'Évaluer la rentabilité (VAN, TRI) et la capacité de remboursement.',
      ],
      en: [
        'Assess total project financing requirements.',
        'Compare and structure financing sources (equity, bank debt, leasing).',
        'Build the financing plan and amortization schedules.',
        'Evaluate profitability (NPV, IRR) and debt repayment capacity.',
      ],
    },
    methodology: {
      fr: [
        'Chiffrage des investissements et du besoin en fonds de roulement initial.',
        'Modélisation comparative des scénarios de levier : fonds propres, emprunt bancaire et crédit-bail.',
        'Construction des tableaux d’amortissement financier et fiscal et du plan de financement pluriannuel.',
        'Calcul des critères de décision : VAN, TRI et ratios de capacité de remboursement.',
      ],
      en: [
        'Sizing capital expenditure and initial working capital requirements.',
        'Comparative leverage modeling across equity, bank loan, and leasing.',
        'Construction of amortization tables and multi-year financing plans.',
        'Computation of decision criteria: NPV, IRR, and repayment capacity.',
      ],
    },
    dataUsed: {
      fr: 'Hypothèses d’investissement, barèmes de financement (taux, maturités, redevances de crédit-bail) et prévisions de flux d’exploitation du cas d’étude.',
      en: 'Investment assumptions, financing terms (rates, maturities, lease payments), and projected operating cash flows from the case study.',
    },
    modelsAndAnalyses: {
      fr: [
        'Comparatif fonds propres / dette bancaire / crédit-bail.',
        'Plan de financement équilibré et tableaux d’amortissement.',
        'Calcul de la Valeur Actuelle Nette (VAN) et du Taux de Rentabilité Interne (TRI).',
        'Analyse de la capacité de remboursement.',
      ],
      en: [
        'Equity vs. bank debt vs. leasing comparison.',
        'Multi-year financing plan and amortization schedules.',
        'Net Present Value (NPV) and Internal Rate of Return (IRR) modeling.',
        'Debt repayment capacity assessment.',
      ],
    },
    results: {
      fr: 'Modèle complet de structuration financière permettant d’arbitrer entre sources de financement et de vérifier simultanément création de valeur (VAN/TRI) et soutenabilité de la dette.',
      en: 'Delivered a complete financial structuring model balancing financing mix, value creation (NPV/IRR), and debt sustainability.',
    },
    resultsNote: {
      fr: 'Projet en cours de finalisation depuis septembre 2026 ; aucun chiffre non sourcé n’est affiché.',
      en: 'Ongoing project since September 2026; no unsourced figures are displayed.',
    },
    vizType: 'montage-structure',
    skillsDemonstrated: {
      fr: ['Ingénierie financière', 'Montage financier (FP, dette, crédit-bail)', 'Évaluation VAN / TRI', 'Capacité de remboursement', 'Modélisation Excel'],
      en: ['Financial engineering', 'Financing mix (equity, debt, leasing)', 'NPV / IRR valuation', 'Repayment capacity', 'Excel modeling'],
    },
    limitsAndPerspectives: {
      fr: 'Intégration possible de tests de stress sur les taux d’intérêt et le chiffre d’affaires (voir le simulateur VAN/TRI dans le Financial Interactive Lab).',
      en: 'Can be extended with interest-rate and revenue stress tests (interactive NPV/IRR simulator available in the Financial Lab).',
    },
  },
  {
    id: 'diagnostic-ocp',
    kind: 'project',
    featured: true,
    title: {
      fr: 'Diagnostic Financier Complet du Groupe OCP',
      en: 'Comprehensive Financial Diagnostic of OCP Group',
    },
    organization: {
      fr: 'Projet Académique — EMSI Tanger',
      en: 'Academic Project — EMSI Tangier',
    },
    period: { fr: 'Février 2025 – Juin 2025', en: 'February 2025 – June 2025' },
    year: 2025,
    domains: ['finance-entreprise', 'controle-interne'],
    tools: ['Excel', 'PowerPoint'],
    tagline: {
      fr: 'Analyse approfondie de la structure financière, rentabilité, trésorerie, BFR, plan de financement et budget prévisionnel.',
      en: 'In-depth assessment of capital structure, profitability, cash position, working capital, financing plan, and forecast budget.',
    },
    context: {
      fr: "L'évaluation d'un grand groupe industriel comme l'OCP impose une lecture rigoureuse de l'équilibre bilanciel, de la génération de trésorerie et de la dynamique du besoin en fonds de roulement.",
      en: 'Evaluating a major industrial group like OCP requires a rigorous reading of balance-sheet equilibrium, cash generation, and working capital dynamics.',
    },
    objectives: {
      fr: [
        'Analyser la structure financière et l’équilibre emplois/ressources.',
        'Évaluer la rentabilité opérationnelle et financière.',
        'Diagnostiquer la trésorerie et le Besoin en Fonds de Roulement (BFR).',
        'Élaborer un plan de financement et un budget prévisionnel.',
      ],
      en: [
        'Analyze capital structure and balance-sheet equilibrium.',
        'Evaluate operating and financial profitability.',
        'Diagnose cash position and Working Capital Requirement (WCR).',
        'Build a financing plan and forecast budget.',
      ],
    },
    methodology: {
      fr: [
        'Retraitement et analyse fonctionnelle du bilan (FRNG, BFR, Trésorerie Nette).',
        'Analyse du compte de produits et charges et des soldes intermédiaires de gestion.',
        'Calcul des ratios de rentabilité, solvabilité et liquidité.',
        'Projection financière : plan de financement et budget prévisionnel.',
      ],
      en: [
        'Functional balance-sheet analysis (Working Capital, WCR, Net Cash).',
        'Income statement review and intermediate management balances.',
        'Computation of profitability, solvency, and liquidity ratios.',
        'Forward projections: financing plan and forecast budget.',
      ],
    },
    dataUsed: {
      fr: 'États financiers publiés du groupe OCP utilisés dans le cadre du diagnostic académique.',
      en: 'Published OCP Group financial statements analyzed in the academic diagnostic.',
    },
    modelsAndAnalyses: {
      fr: [
        'Analyse de la structure financière (FRNG / BFR / Trésorerie).',
        'Batterie de ratios de rentabilité et d’équilibre financier.',
        'Plan de financement pluriannuel.',
        'Budget prévisionnel d’exploitation et de trésorerie.',
      ],
      en: [
        'Capital structure analysis (FRNG / WCR / Cash).',
        'Profitability and financial balance ratio suite.',
        'Multi-year financing plan.',
        'Operating and cash forecast budget.',
      ],
    },
    results: {
      fr: 'Restitution d’un diagnostic financier complet articulant constat historique (structure, rentabilité, BFR, trésorerie) et cadrage prospectif (plan de financement et budget prévisionnel).',
      en: 'Delivered a full financial diagnostic linking historical review (structure, profitability, WCR, cash) with forward planning (financing plan and budget).',
    },
    resultsNote: {
      fr: 'Livrable académique complet réalisé sur le semestre février–juin 2025.',
      en: 'Complete academic deliverable produced during the Feb–Jun 2025 semester.',
    },
    vizType: 'ocp-diagnostic',
    skillsDemonstrated: {
      fr: ['Diagnostic financier', 'Analyse BFR & trésorerie', 'Plan de financement', 'Budget prévisionnel', 'Synthèse managériale'],
      en: ['Financial diagnostics', 'WCR & cash analysis', 'Financing plan', 'Forecast budgeting', 'Executive synthesis'],
    },
    limitsAndPerspectives: {
      fr: 'Diagnostic basé sur les états financiers publiés ; enrichissement possible par une valorisation DCF et une analyse de sensibilité aux prix des matières premières.',
      en: 'Based on published statements; could be extended with DCF valuation and commodity-price sensitivity analysis.',
    },
  },
  {
    id: 'dri',
    kind: 'internship',
    featured: false,
    title: {
      fr: 'Stage Fiscalité & Contrôle sur Pièces',
      en: 'Taxation & Documentary Audit Internship',
    },
    organization: {
      fr: 'Direction Régionale des Impôts (DRI), Tanger',
      en: 'Regional Tax Directorate (DRI), Tangier',
    },
    period: { fr: 'Juillet 2025', en: 'July 2025' },
    year: 2025,
    location: { fr: 'Tanger, Maroc', en: 'Tangier, Morocco' },
    domains: ['comptabilite-fiscalite', 'controle-interne'],
    tools: ['SIMPL', 'Excel'],
    tagline: {
      fr: 'Contrôle des déclarations IS, TVA et IR via SIMPL et SIT, détection d’incohérences et contribution au contrôle sur pièces.',
      en: 'Verification of CIT, VAT, and PIT filings using SIMPL and SIT, anomaly detection, and documentary tax audit support.',
    },
    context: {
      fr: "Au sein de la Direction Régionale des Impôts de Tanger, le contrôle sur pièces garantit la conformité des déclarations fiscales et la fiabilité de l'assiette.",
      en: 'At the Regional Tax Directorate of Tangier, documentary audits ensure tax filing compliance and data integrity.',
    },
    objectives: {
      fr: [
        'Analyser et contrôler les données fiscales sous SIMPL et SIT.',
        'Vérifier les déclarations d’IS, de TVA et d’IR et détecter les incohérences.',
        'Contribuer au contrôle sur pièces : justificatifs, dossiers et mise à jour des données contribuables.',
      ],
      en: [
        'Analyze and verify tax data using SIMPL and SIT applications.',
        'Audit CIT, VAT, and PIT declarations and detect inconsistencies.',
        'Support documentary audits: reviewing vouchers, preparing files, and updating taxpayer records.',
      ],
    },
    methodology: {
      fr: [
        'Extraction et croisement des données déclaratives dans les applications métier SIMPL et SIT.',
        'Contrôle de cohérence des déclarations IS, TVA et IR.',
        'Examen des pièces justificatives, constitution des dossiers et mise à jour des fiches contribuables.',
      ],
      en: [
        'Cross-checking declarative data within SIMPL and SIT systems.',
        'Consistency checks across CIT, VAT, and PIT filings.',
        'Reviewing supporting documentation, preparing audit files, and updating taxpayer records.',
      ],
    },
    dataUsed: {
      fr: 'Déclarations fiscales (IS, TVA, IR) et dossiers de contrôle sur pièces (strictement confidentiels).',
      en: 'Tax filings (CIT, VAT, PIT) and documentary audit files (strictly confidential).',
    },
    modelsAndAnalyses: {
      fr: [
        'Contrôle de cohérence IS / TVA / IR.',
        'Détection d’anomalies déclaratives sur SIMPL et SIT.',
        'Instruction documentaire dans le cadre du contrôle sur pièces.',
      ],
      en: [
        'CIT / VAT / PIT consistency checks.',
        'Filing anomaly detection on SIMPL and SIT.',
        'Documentary review for tax compliance audits.',
      ],
    },
    results: {
      fr: 'Maîtrise opérationnelle des applications SIMPL et SIT, identification d’incohérences fiscales et appui concret à la préparation et la mise à jour des dossiers de contrôle sur pièces.',
      en: 'Hands-on mastery of SIMPL and SIT, detection of filing discrepancies, and concrete support in preparing and updating documentary audit files.',
    },
    resultsNote: {
      fr: 'Données soumises au secret fiscal ; aucun chiffre contribuable n’est divulgué.',
      en: 'Subject to fiscal confidentiality; no taxpayer figures are disclosed.',
    },
    vizType: 'dri-control',
    skillsDemonstrated: {
      fr: ['Fiscalité marocaine (IS, TVA, IR)', 'Applications SIMPL & SIT', 'Contrôle sur pièces', 'Détection d’incohérences', 'Rigueur réglementaire'],
      en: ['Moroccan tax (CIT, VAT, PIT)', 'SIMPL & SIT systems', 'Documentary audit', 'Anomaly detection', 'Regulatory rigor'],
    },
    limitsAndPerspectives: {
      fr: 'Expérience de contrôle externe directement transférable aux fonctions d’audit interne, de conformité et de gestion des risques réglementaires.',
      en: 'External audit experience directly transferable to internal audit, compliance, and regulatory risk management.',
    },
  },
  {
    id: 'stm',
    kind: 'internship',
    featured: false,
    title: {
      fr: 'Stage Comptabilité Générale & Déclarations Fiscales',
      en: 'General Accounting & Tax Filings Internship',
    },
    organization: {
      fr: 'Société Tangéroise de Maintenance (STM), Tanger',
      en: 'Société Tangéroise de Maintenance (STM), Tangier',
    },
    period: { fr: 'Septembre 2024', en: 'September 2024' },
    year: 2024,
    location: { fr: 'Tanger, Maroc', en: 'Tangier, Morocco' },
    domains: ['comptabilite-fiscalite'],
    tools: ['Sage', 'Excel'],
    tagline: {
      fr: 'Saisie et traitement des opérations de comptabilité générale sous Sage, préparation des déclarations fiscales mensuelles et édition des états fiscaux.',
      en: 'General accounting entries and processing in Sage, monthly tax return preparation, and fiscal statement reporting.',
    },
    context: {
      fr: "Première immersion en entreprise dédiée à la chaîne comptable quotidienne et au respect des échéances fiscales mensuelles selon le CGNC.",
      en: 'First corporate immersion focused on day-to-day accounting workflows and monthly tax compliance under Moroccan GAAP (CGNC).',
    },
    objectives: {
      fr: [
        'Saisir et traiter les opérations courantes de comptabilité générale sous Sage.',
        'Préparer les déclarations fiscales mensuelles.',
        'Éditer et vérifier les états fiscaux.',
      ],
      en: [
        'Record and process general accounting entries in Sage.',
        'Prepare monthly tax declarations.',
        'Generate and verify fiscal statements.',
      ],
    },
    methodology: {
      fr: [
        'Imputation et saisie comptable des pièces justificatives sous Sage.',
        'Contrôle des journaux et rapprochement avant déclaration.',
        'Préparation des déclarations mensuelles et édition des états fiscaux.',
      ],
      en: [
        'Voucher coding and accounting entry in Sage.',
        'Journal checks and reconciliation prior to filing.',
        'Monthly declaration preparation and fiscal statement generation.',
      ],
    },
    dataUsed: {
      fr: 'Pièces comptables courantes, journaux comptables et états fiscaux mensuels de STM (confidentiels).',
      en: 'Routine accounting vouchers, ledgers, and monthly tax statements at STM (confidential).',
    },
    modelsAndAnalyses: {
      fr: [
        'Traitement comptable sous Sage (CGNC).',
        'Préparation des déclarations fiscales mensuelles.',
        'Édition des états fiscaux de synthèse.',
      ],
      en: [
        'Accounting processing in Sage (CGNC).',
        'Monthly tax declaration preparation.',
        'Generation of summary fiscal statements.',
      ],
    },
    results: {
      fr: 'Prise en main autonome de Sage sur le cycle comptable courant et participation complète aux déclarations et états fiscaux mensuels.',
      en: 'Autonomous execution of routine accounting cycles in Sage and full contribution to monthly tax filings and statements.',
    },
    resultsNote: {
      fr: 'Données comptables internes confidentielles.',
      en: 'Internal accounting records are confidential.',
    },
    vizType: 'stm-accounting',
    skillsDemonstrated: {
      fr: ['Comptabilité générale (CGNC)', 'Logiciel Sage', 'Déclarations fiscales mensuelles', 'Fiabilité des données comptables'],
      en: ['General accounting (CGNC)', 'Sage software', 'Monthly tax filings', 'Accounting data reliability'],
    },
    limitsAndPerspectives: {
      fr: 'Socle comptable indispensable pour lire sans biais les états financiers en analyse financière, contrôle de gestion et actuariat.',
      en: 'Essential accounting foundation for unbiased financial statement reading in corporate finance, control, and actuarial work.',
    },
  },
  {
    id: 'entrepreneuriat',
    kind: 'project',
    featured: false,
    title: {
      fr: 'Entrepreneuriat — Création d’Entreprise',
      en: 'Entrepreneurship — Venture Creation & Business Plan',
    },
    organization: {
      fr: 'Projet Académique — EMSI Tanger',
      en: 'Academic Project — EMSI Tangier',
    },
    period: { fr: 'Février 2026 – Juin 2026', en: 'February 2026 – June 2026' },
    year: 2026,
    domains: ['finance-entreprise', 'ingenierie-financiere'],
    tools: ['Excel', 'PowerPoint', 'Word'],
    tagline: {
      fr: 'Structuration complète d’une création d’entreprise : étude de marché, business model, business plan et prévisions financières.',
      en: 'End-to-end venture structuring: market study, business model, business plan, and financial forecasts.',
    },
    context: {
      fr: "Concevoir une entreprise viable implique d'articuler validation de marché, modèle économique cohérent et prévisions financières crédibles.",
      en: 'Building a viable venture requires aligning market validation, a coherent business model, and credible financial projections.',
    },
    objectives: {
      fr: [
        'Réaliser une étude de marché structurée.',
        'Formaliser le business model et la proposition de valeur.',
        'Rédiger le business plan et bâtir les prévisions financières.',
      ],
      en: [
        'Conduct a structured market study.',
        'Formalize the business model and value proposition.',
        'Write the business plan and construct financial forecasts.',
      ],
    },
    methodology: {
      fr: [
        'Analyse de la demande, de la concurrence et du positionnement.',
        'Structuration du modèle de revenus et de la structure de coûts.',
        'Élaboration du business plan et des tableaux financiers prévisionnels.',
      ],
      en: [
        'Demand, competitor, and positioning analysis.',
        'Revenue model and cost-structure design.',
        'Business plan drafting and multi-year financial projections.',
      ],
    },
    dataUsed: {
      fr: 'Données d’étude de marché, hypothèses commerciales et paramètres de coûts du projet.',
      en: 'Market study inputs, commercial assumptions, and project cost parameters.',
    },
    modelsAndAnalyses: {
      fr: [
        'Étude de marché et positionnement.',
        'Business model complet.',
        'Business plan et prévisions financières (compte de résultat, trésorerie, seuil de rentabilité).',
      ],
      en: [
        'Market study and positioning.',
        'Complete business model.',
        'Business plan and financial forecasts (P&L, cash flow, breakeven).',
      ],
    },
    results: {
      fr: 'Dossier complet de création d’entreprise intégrant étude de marché, business model, business plan et prévisions financières cohérentes.',
      en: 'Delivered a complete venture dossier combining market study, business model, business plan, and coherent financial projections.',
    },
    resultsNote: {
      fr: 'Projet académique réalisé entre février et juin 2026.',
      en: 'Academic project completed between Feb and Jun 2026.',
    },
    vizType: 'entrepreneuriat-bp',
    skillsDemonstrated: {
      fr: ['Étude de marché', 'Business model', 'Business plan', 'Prévisions financières', 'Présentation structurée'],
      en: ['Market research', 'Business modeling', 'Business planning', 'Financial forecasting', 'Structured pitching'],
    },
    limitsAndPerspectives: {
      fr: 'Prévisions soumises aux aléas de démarrage ; enrichissables par une analyse de scénarios (optimiste / central / prudent).',
      en: 'Early-stage forecasts remain sensitive to adoption assumptions; naturally extensible via scenario analysis.',
    },
  },
  {
    id: 'analyse-akdital',
    kind: 'project',
    featured: false,
    title: {
      fr: 'Analyse Financière du Groupe Akdital',
      en: 'Financial Analysis of Akdital Group',
    },
    organization: {
      fr: 'Projet Académique — EMSI Tanger',
      en: 'Academic Project — EMSI Tangier',
    },
    period: { fr: 'Février 2024 – Juin 2024', en: 'February 2024 – June 2024' },
    year: 2024,
    domains: ['finance-entreprise'],
    tools: ['Excel', 'PowerPoint'],
    tagline: {
      fr: 'Étude des états financiers, calcul et interprétation des ratios, évaluation de la performance et de la position concurrentielle d’Akdital.',
      en: 'Financial statement study, ratio computation and interpretation, and assessment of Akdital’s performance and competitive position.',
    },
    context: {
      fr: "Acteur de référence du secteur privé de la santé au Maroc en forte expansion, le groupe Akdital constitue un cas privilégié pour étudier la croissance, la rentabilité et l'équilibre financier.",
      en: 'As a fast-growing leader in Morocco’s private healthcare sector, Akdital Group provides an ideal case for examining growth, profitability, and financial balance.',
    },
    objectives: {
      fr: [
        'Étudier les états financiers du groupe Akdital.',
        'Calculer et interpréter les principaux ratios financiers.',
        'Évaluer la performance financière et la position concurrentielle du groupe.',
      ],
      en: [
        'Examine Akdital Group’s financial statements.',
        'Compute and interpret key financial ratios.',
        'Evaluate financial performance and competitive positioning.',
      ],
    },
    methodology: {
      fr: [
        'Collecte et lecture des états financiers publiés.',
        'Calcul des ratios de croissance, rentabilité, endettement et liquidité.',
        'Mise en perspective sectorielle et concurrentielle.',
      ],
      en: [
        'Collection and review of published financial statements.',
        'Computation of growth, profitability, leverage, and liquidity ratios.',
        'Sector and competitive benchmarking.',
      ],
    },
    dataUsed: {
      fr: 'États financiers publics du groupe Akdital et repères sectoriels.',
      en: 'Public financial statements of Akdital Group and sector benchmarks.',
    },
    modelsAndAnalyses: {
      fr: [
        'Analyse du bilan et du compte de résultat.',
        'Tableau de ratios financiers (rentabilité, structure, liquidité).',
        'Évaluation de la position concurrentielle.',
      ],
      en: [
        'Balance sheet and income statement review.',
        'Financial ratio table (profitability, leverage, liquidity).',
        'Competitive positioning assessment.',
      ],
    },
    results: {
      fr: 'Synthèse structurée de la performance financière et du positionnement concurrentiel du groupe Akdital, posant les bases méthodologiques des travaux ultérieurs (OCP, montage financier).',
      en: 'Produced a structured assessment of Akdital’s financial performance and competitive standing, laying the analytical groundwork for later projects (OCP, financial structuring).',
    },
    resultsNote: {
      fr: 'Projet académique mené entre février et juin 2024.',
      en: 'Academic project completed between Feb and Jun 2024.',
    },
    vizType: 'akdital-ratios',
    skillsDemonstrated: {
      fr: ['Lecture d’états financiers', 'Calcul & interprétation de ratios', 'Analyse de performance', 'Positionnement concurrentiel'],
      en: ['Financial statement analysis', 'Ratio computation & interpretation', 'Performance evaluation', 'Competitive analysis'],
    },
    limitsAndPerspectives: {
      fr: 'Analyse fondée sur les données historiques disponibles en 2024 ; actualisable sur les exercices suivants avec un modèle de valorisation par multiples.',
      en: 'Based on historical disclosures available in 2024; updatable with subsequent fiscal years and trading multiples.',
    },
  },
];

export const SKILL_NODES: SkillNode[] = [
  {
    id: 'sk-actuariat-math',
    domainId: 'actuariat-risques',
    name: { fr: 'Mathématiques actuarielles & Assurance Vie / Non-Vie', en: 'Actuarial Math & Life / Non-Life Insurance' },
    description: {
      fr: 'Modélisation des engagements assurantiels, tarification, provisionnement et techniques d’assurance vie et non-vie.',
      en: 'Modeling of insurance liabilities, pricing, reserving, and life/non-life actuarial techniques.',
    },
    tools: ['Python', 'R', 'Excel'],
    projectIds: ['tmsa'],
    certificationIds: ['cert-educba'],
    proof: {
      fr: 'Option Actuariat & Finance à l’EMSI Tanger, modèles actuariels sous Python chez TMSA et 3e place aux Olympiades Forum Assur’Carrière (FMA, nov. 2026).',
      en: 'Actuarial & Finance specialization at EMSI Tangier, Python actuarial models at TMSA, and 3rd place at Forum Assur’Carrière Olympiads (FMA, Nov 2026).',
    },
  },
  {
    id: 'sk-glm-risques',
    domainId: 'actuariat-risques',
    name: { fr: 'GLM, Données discrètes & Gestion des risques financiers', en: 'GLMs, Discrete Data & Financial Risk Management' },
    description: {
      fr: 'Modèles linéaires généralisés (GLM), analyse statistique des données discrètes, évaluation des risques financiers et réglementation banques/assurances.',
      en: 'Generalized Linear Models (GLMs), discrete data analysis, financial risk assessment, and banking/insurance regulation.',
    },
    tools: ['Python', 'R', 'SPSS'],
    projectIds: ['tmsa', 'ipo-cash-plus'],
    certificationIds: ['cert-educba', 'cert-uiuc'],
    proof: {
      fr: 'Développement de modèles d’évaluation des risques financiers sous Python chez TMSA et cursus spécialisé en GLM et réglementation.',
      en: 'Built financial risk assessment models in Python at TMSA alongside specialized coursework in GLMs and regulation.',
    },
  },
  {
    id: 'sk-quant-event',
    domainId: 'finance-quantitative',
    name: { fr: 'CAPM, Études d’événement & Tests économétriques', en: 'CAPM, Event Studies & Econometric Testing' },
    description: {
      fr: 'Estimation de rendements anormaux (AR, CAR, CAAR) via CAPM et validation statistique par tests Patell et Kolari-Pynnönen.',
      en: 'Abnormal return estimation (AR, CAR, CAAR) via CAPM and statistical testing with Patell and Kolari-Pynnönen tests.',
    },
    tools: ['Python', 'R', 'Excel', 'SPSS'],
    projectIds: ['ipo-cash-plus', 'tmsa'],
    certificationIds: ['cert-ibm'],
    proof: {
      fr: 'Étude empirique de l’IPO de Cash Plus sur 12 institutions financières cotées : réaction modérée à court terme, sans impact significatif à moyen terme.',
      en: 'Empirical study of the Cash Plus IPO across 12 listed financial institutions: moderate short-term reaction, no significant medium-term impact.',
    },
  },
  {
    id: 'sk-montage-van',
    domainId: 'ingenierie-financiere',
    name: { fr: 'Montage financier, VAN/TRI & Valorisation (DCF, Multiples)', en: 'Financial Structuring, NPV/IRR & Valuation (DCF, Multiples)' },
    description: {
      fr: 'Arbitrage fonds propres / dette bancaire / crédit-bail, plans de financement, tableaux d’amortissement, VAN, TRI, valorisation DCF/multiples et finance internationale.',
      en: 'Structuring equity, bank debt, and leasing, financing plans, amortization schedules, NPV/IRR, DCF/multiples valuation, and international finance.',
    },
    tools: ['Excel'],
    projectIds: ['montage-financier', 'entrepreneuriat'],
    certificationIds: ['cert-uiuc'],
    proof: {
      fr: 'Montage financier complet d’un projet d’investissement (depuis sept. 2026) et certification Corporate Finance II (UIUC).',
      en: 'Full financial structuring of an investment project (since Sept 2026) and Corporate Finance II certification (UIUC).',
    },
  },
  {
    id: 'sk-diagnostic-corp',
    domainId: 'finance-entreprise',
    name: { fr: 'Diagnostic financier, BFR, Trésorerie & Business Plan', en: 'Financial Diagnostics, WCR, Cash & Business Planning' },
    description: {
      fr: 'Lecture approfondie des états financiers, structure financière, rentabilité, trésorerie, BFR, budgets prévisionnels et positionnement concurrentiel.',
      en: 'Deep financial statement review, capital structure, profitability, cash flow, working capital, forecast budgets, and competitive analysis.',
    },
    tools: ['Excel', 'PowerPoint', 'Word'],
    projectIds: ['diagnostic-ocp', 'analyse-akdital', 'entrepreneuriat', 'tmsa'],
    certificationIds: ['cert-uiuc', 'cert-uva'],
    proof: {
      fr: 'Diagnostics complets sur OCP (2025) et Akdital (2024), projet de création d’entreprise (2026) et analyse financière chez TMSA.',
      en: 'Full diagnostics of OCP (2025) and Akdital (2024), venture business plan (2026), and financial analysis at TMSA.',
    },
  },
  {
    id: 'sk-controle-budget',
    domainId: 'controle-interne',
    name: { fr: 'Suivi budgétaire, Analyse des écarts & Audit des processus', en: 'Budget Control, Variance Analysis & Process Audit' },
    description: {
      fr: 'Pilotage budgétaire, analyse des écarts, comptabilité analytique, tableaux de bord KPI, audit des processus et contrôle documentaire.',
      en: 'Budget steering, variance analysis, cost accounting, KPI dashboards, process auditing, and documentary controls.',
    },
    tools: ['Excel', 'SIMPL'],
    projectIds: ['tmsa', 'dri', 'diagnostic-ocp'],
    certificationIds: ['cert-ofppt'],
    proof: {
      fr: 'Suivi budgétaire, écarts et reportings KPI Excel chez TMSA ; contrôle sur pièces et détection d’incohérences à la DRI Tanger.',
      en: 'Budget variance tracking and Excel KPI dashboards at TMSA; documentary compliance checks and anomaly detection at DRI Tangier.',
    },
  },
  {
    id: 'sk-compta-fisc',
    domainId: 'comptabilite-fiscalite',
    name: { fr: 'Comptabilité générale (CGNC), Consolidation & Fiscalité (IS/TVA/IR)', en: 'General Accounting (CGNC), Consolidation & Tax (CIT/VAT/PIT)' },
    description: {
      fr: 'Tenue comptable selon le CGNC, consolidation, déclarations fiscales mensuelles, contrôle IS/TVA/IR et télédéclarations.',
      en: 'Bookkeeping under Moroccan GAAP (CGNC), consolidation, monthly tax returns, CIT/VAT/PIT verification, and e-filing.',
    },
    tools: ['Sage', 'SIMPL', 'Excel'],
    projectIds: ['dri', 'stm'],
    certificationIds: [],
    proof: {
      fr: 'Stage en comptabilité générale sous Sage chez STM (sept. 2024) et stage en fiscalité/contrôle sur pièces sous SIMPL/SIT à la DRI Tanger (juil. 2025).',
      en: 'General accounting internship on Sage at STM (Sept 2024) and tax/audit internship on SIMPL/SIT at DRI Tangier (July 2025).',
    },
  },
  {
    id: 'sk-python-data',
    domainId: 'data-analytics',
    name: { fr: 'Python (Pandas, NumPy), R, Excel Avancé & SPSS', en: 'Python (Pandas, NumPy), R, Advanced Excel & SPSS' },
    description: {
      fr: 'Traitement de données, scripts quantitatifs et actuariels, modélisation financière avancée, tableaux croisés dynamiques et analyse statistique.',
      en: 'Data processing, quantitative and actuarial scripting, advanced financial modeling, pivot tables, and statistical analysis.',
    },
    tools: ['Python', 'R', 'Excel', 'SPSS'],
    projectIds: ['tmsa', 'ipo-cash-plus', 'montage-financier', 'diagnostic-ocp'],
    certificationIds: ['cert-ibm'],
    proof: {
      fr: 'Certification IBM Python for Data Science, AI & Development, modèles Python et dashboards Excel TCD/KPI développés chez TMSA.',
      en: 'IBM Python for Data Science, AI & Development certificate, Python risk models and Excel TCD/KPI dashboards built at TMSA.',
    },
  },
];

export const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: 'tl-assurcarriere',
    period: { fr: 'Novembre 2026', en: 'November 2026' },
    year: 2026,
    category: 'distinction',
    highlight: true,
    title: {
      fr: '3ème place aux Olympiades — Forum Assur’Carrière',
      en: '3rd Place — Forum Assur’Carrière Olympiads',
    },
    organization: {
      fr: 'Fédération Marocaine de l’Assurance (FMA)',
      en: 'Moroccan Insurance Federation (FMA)',
    },
    location: { fr: 'Casablanca, Maroc', en: 'Casablanca, Morocco' },
    description: {
      fr: 'Distinction nationale en actuariat et assurance lors des Olympiades du Forum Assur’Carrière 2026 organisées par la FMA.',
      en: 'National distinction in actuarial science and insurance at the 2026 Forum Assur’Carrière Olympiads organized by the FMA.',
    },
  },
  {
    id: 'tl-tmsa',
    period: { fr: 'Juillet – Août 2026', en: 'July – August 2026' },
    year: 2026,
    category: 'internship',
    title: {
      fr: 'Stage — Analyse Financière et Actuarielle',
      en: 'Internship — Financial & Actuarial Analysis',
    },
    organization: { fr: 'Tanger Med Special Agency (TMSA)', en: 'Tanger Med Special Agency (TMSA)' },
    location: { fr: 'Tanger', en: 'Tangier' },
    description: {
      fr: 'États financiers, ratios, suivi budgétaire et écarts, modèles quantitatifs/actuariels sous Python et tableaux de bord KPI sous Excel.',
      en: 'Financial statements, ratios, budget variance analysis, quantitative/actuarial Python models, and Excel KPI dashboards.',
    },
    linkedProjectId: 'tmsa',
  },
  {
    id: 'tl-emsi-ing',
    period: { fr: '2024 – 2027', en: '2024 – 2027' },
    year: 2024,
    category: 'education',
    title: {
      fr: 'Cycle Ingénieur en Génie Financier — Option Actuariat & Finance',
      en: 'Engineering Degree in Financial Engineering — Actuarial & Finance Track',
    },
    organization: { fr: 'EMSI Tanger', en: 'EMSI Tangier' },
    location: { fr: 'Tanger', en: 'Tangier' },
    description: {
      fr: 'Spécialisation en mathématiques actuarielles, assurance vie/non-vie, GLM, gestion des risques, ingénierie financière, contrôle interne et data analytics.',
      en: 'Specialization in actuarial math, life/non-life insurance, GLMs, risk management, financial engineering, internal control, and data analytics.',
    },
  },
  {
    id: 'tl-dri',
    period: { fr: 'Juillet 2025', en: 'July 2025' },
    year: 2025,
    category: 'internship',
    title: { fr: 'Stage — Fiscalité & Contrôle sur Pièces', en: 'Internship — Taxation & Documentary Audit' },
    organization: { fr: 'Direction Régionale des Impôts (DRI)', en: 'Regional Tax Directorate (DRI)' },
    location: { fr: 'Tanger', en: 'Tangier' },
    description: {
      fr: 'Contrôle des déclarations IS, TVA et IR sur SIMPL et SIT, détection d’incohérences et contribution au contrôle sur pièces.',
      en: 'Verification of CIT, VAT, and PIT filings on SIMPL and SIT, anomaly detection, and documentary tax audit support.',
    },
    linkedProjectId: 'dri',
  },
  {
    id: 'tl-stm',
    period: { fr: 'Septembre 2024', en: 'September 2024' },
    year: 2024,
    category: 'internship',
    title: { fr: 'Stage — Comptabilité Générale', en: 'Internship — General Accounting' },
    organization: { fr: 'Société Tangéroise de Maintenance (STM)', en: 'Société Tangéroise de Maintenance (STM)' },
    location: { fr: 'Tanger', en: 'Tangier' },
    description: {
      fr: 'Saisie et traitement comptable sous Sage, déclarations fiscales mensuelles et édition des états fiscaux.',
      en: 'General accounting in Sage, monthly tax returns, and fiscal statement reporting.',
    },
    linkedProjectId: 'stm',
  },
  {
    id: 'tl-emsi-prepa',
    period: { fr: '2022 – 2024', en: '2022 – 2024' },
    year: 2022,
    category: 'education',
    title: { fr: 'Cycle Préparatoire Intégré', en: 'Integrated Preparatory Cycle' },
    organization: { fr: 'EMSI Tanger', en: 'EMSI Tangier' },
    location: { fr: 'Tanger', en: 'Tangier' },
    description: {
      fr: 'Fondamentaux scientifiques, mathématiques appliquées, probabilités, statistiques et informatique.',
      en: 'Scientific fundamentals, applied mathematics, probability, statistics, and computer science.',
    },
  },
  {
    id: 'tl-bac',
    period: { fr: '2022', en: '2022' },
    year: 2022,
    category: 'education',
    title: { fr: 'Baccalauréat Sciences Physiques', en: 'Baccalaureate in Physical Sciences' },
    organization: { fr: 'Lycée Moulay Abdelaziz', en: 'Lycée Moulay Abdelaziz' },
    location: { fr: 'Tanger', en: 'Tangier' },
    description: {
      fr: 'Obtention du Baccalauréat Sciences Physiques à Tanger.',
      en: 'Graduated with Baccalaureate in Physical Sciences in Tangier.',
    },
  },
];

export const ENGAGEMENTS = [
  {
    id: 'eng-career',
    role: { fr: 'Ambassadrice — Centre de Carrière', en: 'Ambassador — Career Center' },
    org: 'EMSI Tanger',
    period: { fr: 'Depuis oct. 2024', en: 'Since Oct 2024' },
    scope: { fr: 'Au sein de l’EMSI', en: 'Campus' },
  },
  {
    id: 'eng-lions',
    role: { fr: 'Bénévole — Impact social', en: 'Volunteer — Social Impact' },
    org: 'Lions Club Tanger EMSI',
    period: { fr: 'Depuis oct. 2024', en: 'Since Oct 2024' },
    scope: { fr: 'Au sein de l’EMSI', en: 'Campus' },
  },
  {
    id: 'eng-bde',
    role: { fr: 'Responsable financière — BDE', en: 'Treasurer / Finance Lead — Student Union' },
    org: 'Bureau des Étudiants EMSI Tanger',
    period: { fr: 'Depuis oct. 2023', en: 'Since Oct 2023' },
    scope: { fr: 'Au sein de l’EMSI', en: 'Campus' },
  },
  {
    id: 'eng-irt',
    role: { fr: 'Superviseure des opérations jours de match', en: 'Matchday Operations Supervisor' },
    org: 'Ittihad Riadi de Tanger (IRT)',
    period: { fr: 'Depuis fév. 2026', en: 'Since Feb 2026' },
    scope: { fr: 'Externe', en: 'External' },
  },
  {
    id: 'eng-caf',
    role: { fr: 'Bénévole — Cérémonies officielles', en: 'Volunteer — Official Ceremonies' },
    org: 'CAF — CAN 2025',
    period: { fr: 'Déc. 2025 – Janv. 2026', en: 'Dec 2025 – Jan 2026' },
    scope: { fr: 'Externe', en: 'External' },
  },
];
