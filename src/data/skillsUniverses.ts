export interface SkillUniverse {
  id: string;
  code: string;
  orbit: 1 | 2 | 3;
  angleDeg: number;
  accent: string;
  shortLabel: { fr: string; en: string };
  title: { fr: string; en: string };
  description: { fr: string; en: string };
  demonstrated: { fr: string[]; en: string[] };
  developing: { fr: string[]; en: string[] };
  goals: { fr: string[]; en: string[] };
  tools: string[];
  projectIds: string[];
  certIds: string[];
}

export const SKILLS_UNIVERSES: SkillUniverse[] = [
  {
    id: 'corporate-finance',
    code: '01',
    orbit: 1,
    angleDeg: -60,
    accent: '#702343',
    shortLabel: { fr: 'Corporate Finance', en: 'Corporate Finance' },
    title: {
      fr: 'Corporate Finance & Ingénierie Financière',
      en: 'Corporate Finance & Financial Engineering',
    },
    description: {
      fr: 'Diagnostic financier complet, évaluation de projets d’investissement (VAN, TRI, délai de récupération), structure de financement, BFR et analyse de solvabilité d’entreprises marocaines et d’infrastructures.',
      en: 'Full financial diagnosis, capital budgeting (NPV, IRR, payback), capital structure, working capital (BFR), and solvency analysis for Moroccan corporates and infrastructure projects.',
    },
    demonstrated: {
      fr: [
        'Analyse des états de synthèse, SIG, CAF, ratios de rentabilité et d’endettement (OCP, Akdital)',
        'Montage financier de projet d’investissement : VAN, TRI, coût du capital (WACC) et sensibilité',
        'Suivi budgétaire CAPEX / OPEX et analyse de financement d’infrastructures portuaires (TMSA)',
      ],
      en: [
        'Financial statement analysis, intermediate balances, cash flow, profitability & leverage ratios (OCP, Akdital)',
        'Investment project structuring: NPV, IRR, WACC, and sensitivity analysis',
        'CAPEX/OPEX budget tracking and port infrastructure financing analysis (TMSA)',
      ],
    },
    developing: {
      fr: [
        'Modélisation DCF multi-scénarios et valorisation par multiples comparables',
        'Structuration de financements de projets complexes (Project Finance & DSCR)',
      ],
      en: [
        'Multi-scenario DCF modeling and comparable multiples valuation',
        'Complex project finance structuring & DSCR covenant modeling',
      ],
    },
    goals: {
      fr: [
        'Approfondir le M&A, le LBO et la structuration financière en stage PFE & M2 Finance',
      ],
      en: [
        'Deepen M&A, LBO, and structured finance during PFE internship & M2 Finance',
      ],
    },
    tools: ['Excel (TCD, KPI)', 'Modélisation DCF / VAN-TRI', 'Analyse financière CGNC/IFRS'],
    projectIds: ['tmsa', 'montage-financier', 'diagnostic-ocp', 'analyse-akdital'],
    certIds: ['cert-uiuc'],
  },
  {
    id: 'quantitative-finance',
    code: '02',
    orbit: 1,
    angleDeg: 65,
    accent: '#A7436B',
    shortLabel: { fr: 'Finance Quantitative', en: 'Quant Finance' },
    title: {
      fr: 'Finance Quantitative & Actuariat',
      en: 'Quantitative Finance & Actuarial Science',
    },
    description: {
      fr: 'Mathématiques financières et actuarielles, étude d’événements boursiers (CAPM, rendements anormaux cumulés), valorisation d’options et simulations stochastiques appliquées aux marchés et à l’assurance.',
      en: 'Financial and actuarial mathematics, equity event studies (CAPM, cumulative abnormal returns), option pricing, and stochastic simulations applied to markets and insurance.',
    },
    demonstrated: {
      fr: [
        'Étude d’événement boursier (IPO Cash Plus, 12 institutions financières cotées, CAR[-2,+2] = +0,80 %)',
        'Modélisation actuarielle et évaluation de risques financiers sur infrastructures (TMSA)',
        'Bases de tarification d’options et mathématiques actuarielles (cursus 5e année Actuariat & Finance)',
      ],
      en: [
        'Equity event study (Cash Plus IPO, 12 listed financial institutions, CAR[-2,+2] = +0.80%)',
        'Actuarial modeling and financial risk assessment for infrastructure (TMSA)',
        'Option pricing foundations and actuarial mathematics (5th-year Actuarial & Finance track)',
      ],
    },
    developing: {
      fr: [
        'Simulations de Monte-Carlo avancées et calibrage de modèles stochastiques sous Python/R',
        'Optimisation de portefeuille (Markowitz, ratio de Sharpe) et backtesting quantitatif',
      ],
      en: [
        'Advanced Monte-Carlo simulations and stochastic model calibration in Python/R',
        'Portfolio optimization (Markowitz, Sharpe ratio) and quantitative backtesting',
      ],
    },
    goals: {
      fr: [
        'Intégrer un Master 2 en Actuariat ou Finance Quantitative et préparer des certifications quantitatives',
      ],
      en: [
        'Join a Master 2 in Actuarial Science or Quantitative Finance and deepen stochastic pricing',
      ],
    },
    tools: ['Python (NumPy, Pandas)', 'R / RStudio', 'CAPM & Event Studies', 'Oracle Crystal Ball'],
    projectIds: ['ipo-cash-plus', 'tmsa'],
    certIds: ['cert-uiuc', 'cert-educba'],
  },
  {
    id: 'risk-management',
    code: '03',
    orbit: 1,
    angleDeg: 190,
    accent: '#C25982',
    shortLabel: { fr: 'Risk Management', en: 'Risk Management' },
    title: {
      fr: 'Gestion des Risques & Assurance',
      en: 'Risk Management & Insurance',
    },
    description: {
      fr: 'Identification, quantification et maîtrise des risques financiers, actuariels et opérationnels : VaR, Expected Shortfall, cartographie des risques résiduels, stress testing et opérations d’assurance.',
      en: 'Identification, quantification, and mitigation of financial, actuarial, and operational risks: VaR, Expected Shortfall, residual risk mapping, stress testing, and insurance operations.',
    },
    demonstrated: {
      fr: [
        'Opérations d’assurance et gestion des risques certifiées (EDUCBA) & 3e place Olympiades Forum Assur’Carrière 2026',
        'Analyse de sensibilité, scénarios de stress CAPEX/financement et évaluation du risque résiduel',
        'Mesure du risque de marché par VaR / Expected Shortfall et matrice probabilité × impact',
      ],
      en: [
        'Certified insurance operations & risk management (EDUCBA) & 3rd Place at Forum Assur’Carrière 2026 Olympiad',
        'Sensitivity analysis, CAPEX/financing stress scenarios, and residual risk assessment',
        'Market risk measurement via VaR / Expected Shortfall and probability × impact matrices',
      ],
    },
    developing: {
      fr: [
        'Cadres prudentiels Solvabilité II / Bâle III et stress testing de liquidité & trésorerie',
      ],
      en: [
        'Solvency II / Basel III prudential frameworks and liquidity & treasury stress testing',
      ],
    },
    goals: {
      fr: [
        'Contribuer à une direction des risques ou d’actuariat en banque, assurance ou réassurance dès février 2027',
      ],
      en: [
        'Contribute to a Risk or Actuarial department in banking, insurance, or reinsurance from Feb 2027',
      ],
    },
    tools: ['Matrice 5×5 Risques', 'VaR / CVaR', 'Stress Testing', 'Excel & Python'],
    projectIds: ['tmsa', 'ipo-cash-plus', 'montage-financier'],
    certIds: ['cert-educba', 'cert-uiuc'],
  },
  {
    id: 'audit-compliance',
    code: '04',
    orbit: 2,
    angleDeg: -22,
    accent: '#8E3559',
    shortLabel: { fr: 'Audit & Contrôle', en: 'Audit & Control' },
    title: {
      fr: 'Audit, Contrôle Interne & Conformité',
      en: 'Audit, Internal Control & Compliance',
    },
    description: {
      fr: 'Contrôle fiscal sur pièces, tenue comptable, rapprochements bancaires, déclarations TVA / IS / IR et sécurisation des procédures financières et administratives.',
      en: 'Desk tax audit, general accounting, bank reconciliations, VAT / CIT / PIT tax filings, and financial & administrative internal controls.',
    },
    demonstrated: {
      fr: [
        'Contrôle fiscal sur pièces et vérification de dossiers déclaratifs (Stage DRI Tanger, juil. 2025)',
        'Comptabilité générale, lettrage, rapprochements et télédéclarations fiscales (Stage STM, sept. 2024)',
        'Maîtrise opérationnelle de Sage Comptabilité et du portail fiscal SIMPL',
      ],
      en: [
        'Desk tax review and compliance verification of corporate tax files (DRI Tangier internship, Jul 2025)',
        'General ledger accounting, reconciliations, and e-tax filings (STM internship, Sep 2024)',
        'Hands-on proficiency with Sage Accounting and the SIMPL tax portal',
      ],
    },
    developing: {
      fr: [
        'Cartographie des contrôles internes (COSO) et audit analytique assisté par données',
      ],
      en: [
        'Internal control mapping (COSO) and data-assisted analytical audit procedures',
      ],
    },
    goals: {
      fr: [
        'Automatiser les contrôles de cohérence comptable et financière via scripts Python',
      ],
      en: [
        'Automate accounting and financial consistency checks using Python scripts',
      ],
    },
    tools: ['Sage', 'SIMPL', 'CGNC / Fiscalité marocaine', 'Excel'],
    projectIds: ['dri', 'stm'],
    certIds: ['cert-educba'],
  },
  {
    id: 'data-analytics-bi',
    code: '05',
    orbit: 2,
    angleDeg: 48,
    accent: '#D9B78C',
    shortLabel: { fr: 'Data & BI', en: 'Data & BI' },
    title: {
      fr: 'Data Analytics & Business Intelligence',
      en: 'Data Analytics & Business Intelligence',
    },
    description: {
      fr: 'Préparation de données financières, construction d’indicateurs de performance (KPI), tableaux croisés dynamiques et visualisation claire pour éclairer la décision managériale.',
      en: 'Financial data preparation, KPI design, pivot-table reporting, and executive visualization to turn raw numbers into actionable decisions.',
    },
    demonstrated: {
      fr: [
        'Nettoyage, agrégation et analyse exploratoire de séries financières sous Python (Pandas) et Excel',
        'Conception de tableaux de bord KPI, suivis budgétaires et synthèses graphiques (TMSA, OCP)',
        'Manipulation de données structurées et visualisations interactives orientées décideurs',
      ],
      en: [
        'Cleaning, aggregation, and exploratory analysis of financial series in Python (Pandas) and Excel',
        'KPI dashboard design, budget tracking, and executive visual reporting (TMSA, OCP)',
        'Structured data handling and decision-oriented interactive visualizations',
      ],
    },
    developing: {
      fr: [
        'Tableaux de bord BI multi-sources (Power BI / DAX) et pipelines de reporting reproductibles',
      ],
      en: [
        'Multi-source BI dashboards (Power BI / DAX) and reproducible reporting pipelines',
      ],
    },
    goals: {
      fr: [
        'Concevoir des systèmes de Business Intelligence financière de bout en bout (extraction → KPI → alerte)',
      ],
      en: [
        'Design end-to-end financial Business Intelligence systems (extraction → KPI → alerts)',
      ],
    },
    tools: ['Python (Pandas)', 'Excel (TCD, KPI)', 'R', 'SPSS'],
    projectIds: ['tmsa', 'ipo-cash-plus', 'diagnostic-ocp'],
    certIds: ['cert-ibm'],
  },
  {
    id: 'programming-automation',
    code: '06',
    orbit: 2,
    angleDeg: 138,
    accent: '#702343',
    shortLabel: { fr: 'Code & Autom.', en: 'Code & Autom.' },
    title: {
      fr: 'Programmation & Automatisation Financière',
      en: 'Programming & Financial Automation',
    },
    description: {
      fr: 'Développement de scripts d’analyse quantitative, automatisation de calculs financiers et création d’outils numériques interactifs pour fiabiliser les traitements répétitifs.',
      en: 'Quantitative scripting, automated financial calculation pipelines, and interactive digital tools that eliminate manual errors and speed up analysis.',
    },
    demonstrated: {
      fr: [
        'Programmation Python certifiée (IBM — Python for Data Science, AI & Development)',
        'Automatisation d’études statistiques et financières en Python (NumPy, Pandas) et R (notebooks Colab/RStudio)',
        'Conception et déploiement d’outils financiers interactifs testés unitairement (ce portfolio & son Financial Lab)',
      ],
      en: [
        'Certified Python programming (IBM — Python for Data Science, AI & Development)',
        'Automated statistical & financial workflows in Python (NumPy, Pandas) and R (Colab/RStudio)',
        'Design and deployment of unit-tested interactive financial tools (this portfolio & Financial Lab)',
      ],
    },
    developing: {
      fr: [
        'Requêtage SQL analytique, pipelines de données automatisés et industrialisation de notebooks Python',
      ],
      en: [
        'Analytical SQL querying, automated data pipelines, and production-grade Python notebooks',
      ],
    },
    goals: {
      fr: [
        'Développer des outils d’automatisation du reporting financier et du contrôle des risques en environnement bancaire/assurance',
      ],
      en: [
        'Build financial reporting and risk-control automation tools in banking/insurance environments',
      ],
    },
    tools: ['Python', 'R / RStudio', 'Git / GitHub', 'TypeScript (Web Lab)'],
    projectIds: ['ipo-cash-plus', 'tmsa'],
    certIds: ['cert-ibm'],
  },
  {
    id: 'statistics-econometrics',
    code: '07',
    orbit: 2,
    angleDeg: 222,
    accent: '#A7436B',
    shortLabel: { fr: 'Stats & Économ.', en: 'Stats & Econom.' },
    title: {
      fr: 'Statistiques & Économétrie',
      en: 'Statistics & Econometrics',
    },
    description: {
      fr: 'Inférence statistique, tests d’hypothèses, régressions linéaires et analyse de séries financières pour valider empiriquement les hypothèses économiques et boursières.',
      en: 'Statistical inference, hypothesis testing, regression modeling, and financial series analysis to empirically validate market and economic hypotheses.',
    },
    demonstrated: {
      fr: [
        'Travaux pratiques et modélisation statistique sous R (RStudio / Google Colab) et SPSS',
        'Estimation de paramètres bêta (CAPM) et tests de significativité sur rendements anormaux (IPO Cash Plus)',
        'Analyse descriptive, corrélations, distributions et intervalles de confiance',
      ],
      en: [
        'Statistical modeling and practical coursework in R (RStudio / Google Colab) and SPSS',
        'CAPM beta estimation and significance testing on abnormal returns (Cash Plus IPO)',
        'Descriptive statistics, correlation analysis, distributions, and confidence intervals',
      ],
    },
    developing: {
      fr: [
        'Séries temporelles financières (ARIMA, volatilité GARCH) et modèles linéaires généralisés (GLM actuariels)',
      ],
      en: [
        'Financial time series (ARIMA, GARCH volatility) and actuarial generalized linear models (GLMs)',
      ],
    },
    goals: {
      fr: [
        'Appliquer l’économétrie financière et les GLM à la tarification et au provisionnement actuariel',
      ],
      en: [
        'Apply financial econometrics and GLMs to actuarial pricing and reserving',
      ],
    },
    tools: ['R / RStudio', 'SPSS', 'Python (NumPy)', 'Statistiques inférentielles'],
    projectIds: ['ipo-cash-plus', 'tmsa'],
    certIds: ['cert-ibm'],
  },
  {
    id: 'ai-fintech',
    code: '08',
    orbit: 3,
    angleDeg: -105,
    accent: '#C25982',
    shortLabel: { fr: 'IA & FinTech', en: 'AI & FinTech' },
    title: {
      fr: 'Intelligence Artificielle & FinTech',
      en: 'Artificial Intelligence & FinTech',
    },
    description: {
      fr: 'Exploration appliquée des usages de la donnée, du machine learning et des outils numériques modernes pour rendre l’analyse financière plus rapide, transparente et prospective.',
      en: 'Applied exploration of data science, machine learning foundations, and modern digital platforms to make financial decision-making faster, transparent, and forward-looking.',
    },
    demonstrated: {
      fr: [
        'Fondamentaux Python pour la Data Science et l’IA certifiés par IBM (Coursera)',
        'Conception d’interfaces analytiques interactives (simulateurs financiers, assistant local ancré sur données vérifiées)',
        'Veille active sur la transformation digitale des services financiers et assurantiels au Maroc',
      ],
      en: [
        'Certified Python foundations for Data Science & AI from IBM (Coursera)',
        'Design of interactive analytical interfaces (financial simulators, grounded local portfolio assistant)',
        'Active watch on digital transformation in Moroccan financial and insurance services',
      ],
    },
    developing: {
      fr: [
        'Machine learning supervisé appliqué au scoring de risque et à la détection d’anomalies financières',
      ],
      en: [
        'Supervised machine learning applied to credit/risk scoring and financial anomaly detection',
      ],
    },
    goals: {
      fr: [
        'Relier rigueur actuarielle classique et méthodes d’IA explicable (Explainable AI) dans la finance',
      ],
      en: [
        'Bridge classical actuarial rigor with Explainable AI methods in regulated finance',
      ],
    },
    tools: ['Python (Data Science)', 'Outils FinTech & Web Analytique', 'Prototypage Data'],
    projectIds: ['ipo-cash-plus'],
    certIds: ['cert-ibm'],
  },
  {
    id: 'project-strategy',
    code: '09',
    orbit: 3,
    angleDeg: 14,
    accent: '#D9B78C',
    shortLabel: { fr: 'Stratégie & Projet', en: 'Strategy & PM' },
    title: {
      fr: 'Gestion de Projet & Stratégie',
      en: 'Project Management & Strategy',
    },
    description: {
      fr: 'Structuration stratégique, pilotage de projets transverses, suivi de marchés et cahiers des charges, business plan et coordination entre parties prenantes techniques et financières.',
      en: 'Strategic framing, cross-functional project execution, tender and budget follow-up, business planning, and coordination between technical and finance stakeholders.',
    },
    demonstrated: {
      fr: [
        'Fondements de la stratégie d’entreprise certifiés (University of Virginia Darden / Coursera)',
        'Élaboration complète d’un business plan, étude de marché et prévisionnel financier (Projet Entrepreneuriat)',
        'Coordination administrative, suivi de marchés publics et pilotage opérationnel rigoureux',
      ],
      en: [
        'Certified Foundations of Business Strategy (University of Virginia Darden / Coursera)',
        'End-to-end business plan, market study, and financial forecast (Entrepreneurship project)',
        'Structured administrative coordination, public tender follow-up, and operational tracking',
      ],
    },
    developing: {
      fr: [
        'Planification par chemin critique (PERT/CPM), gouvernance de portefeuille de projets et PMO financier',
      ],
      en: [
        'Critical path scheduling (PERT/CPM), project portfolio governance, and financial PMO',
      ],
    },
    goals: {
      fr: [
        'Piloter des projets de transformation financière mêlant métiers, risques et systèmes d’information',
      ],
      en: [
        'Lead financial transformation projects bridging business, risk, and information systems',
      ],
    },
    tools: ['Business Plan & SWOT', 'Suivi budgétaire & Marchés', 'Documentation exécutive'],
    projectIds: ['montage-financier', 'entrepreneuriat', 'tmsa'],
    certIds: ['cert-uva'],
  },
  {
    id: 'leadership-soft-skills',
    code: '10',
    orbit: 3,
    angleDeg: 132,
    accent: '#8E3559',
    shortLabel: { fr: 'Leadership', en: 'Leadership' },
    title: {
      fr: 'Leadership & Compétences Professionnelles',
      en: 'Leadership & Professional Skills',
    },
    description: {
      fr: 'Communication exécutive trilingue, prise de parole devant un auditoire, travail en équipe pluridisciplinaire, engagement associatif et participation à des forums internationaux.',
      en: 'Executive communication, public presentation, cross-functional teamwork, community leadership, and participation in international forums.',
    },
    demonstrated: {
      fr: [
        'Certification Leadership citoyen & Interculturalité (OFPPT) et participation au 18e Forum International MEDays (Tanger)',
        '3e place aux Olympiades du Forum Assur’Carrière 2026 en compétition face aux écoles d’ingénieurs',
        'Présentation publique de travaux et d’outils numériques devant des étudiants et jurys académiques',
      ],
      en: [
        'Certified Civic Leadership & Interculturality (OFPPT) and participant at the 18th MEDays International Forum (Tangier)',
        '3rd Place at the Forum Assur’Carrière 2026 Olympiad competing alongside engineering schools',
        'Public presentation of analytical work and digital tools to students and academic panels',
      ],
    },
    developing: {
      fr: [
        'Storytelling financier en français et en anglais pour comités de direction et recruteurs internationaux',
      ],
      en: [
        'Executive financial storytelling in French and English for leadership committees and international recruiters',
      ],
    },
    goals: {
      fr: [
        'Évoluer vers des responsabilités d’encadrement en ingénierie financière, actuariat ou conseil',
      ],
      en: [
        'Grow toward team leadership responsibilities in financial engineering, actuarial science, or advisory',
      ],
    },
    tools: ['Français (Courant)', 'Anglais (Professionnel)', 'Arabe (Natif)', 'Prise de parole & Synthèse'],
    projectIds: ['entrepreneuriat', 'tmsa'],
    certIds: ['cert-ofppt'],
  },
];
