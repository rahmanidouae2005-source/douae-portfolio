import { PassportMilestone, VisitorProfileConfig } from './types';

export const VISITOR_PROFILES: VisitorProfileConfig[] = [
  {
    id: 'recruiter',
    label: { fr: 'Recruteur / RH', en: 'Recruiter' },
    shortLabel: { fr: 'Recruteur', en: 'Recruiter' },
    tagline: {
      fr: 'Synthèse exécutive, preuves de stages, compétences vérifiées et contact direct PFE.',
      en: 'Executive summary, internship evidence, verified skills, and direct PFE contact.',
    },
    sectionOrder: ['dashboard', 'projects', 'skills', 'timeline', 'arcade', 'challenge', 'lab', 'feedback', 'contact'],
    recommendedProjects: ['tmsa', 'ipo-cash-plus', 'dri'],
    recommendedDomains: ['actuariat-risques', 'finance-quantitative', 'controle-interne'],
    recommendedChallenge: 'risk',
    bannerTitle: {
      fr: 'Parcours Recruteur activé — Focus PFE 4 mois dès le 1er février 2027',
      en: 'Recruiter Path active — Focus: 4-Month PFE from Feb 1, 2027',
    },
    bannerSubtitle: {
      fr: 'Les preuves de stages (TMSA, DRI, STM), projets clés et compétences vérifiées sont remontés en priorité.',
      en: 'Internship evidence (TMSA, DRI, STM), flagship projects, and verified skills are prioritized first.',
    },
    primaryCta: {
      label: { fr: 'Ouvrir les études de cas', en: 'Open Case Studies' },
      target: 'projects',
    },
  },
  {
    id: 'finance-pro',
    label: { fr: 'Professionnel Finance', en: 'Finance Professional' },
    shortLabel: { fr: 'Finance Pro', en: 'Finance Pro' },
    tagline: {
      fr: 'Modèles quantitatifs, simulations actuarielles, gestion des risques et défis analyste.',
      en: 'Quantitative models, actuarial simulations, risk management, and analyst challenges.',
    },
    sectionOrder: ['arcade', 'challenge', 'lab', 'projects', 'skills', 'dashboard', 'timeline', 'feedback', 'contact'],
    recommendedProjects: ['ipo-cash-plus', 'tmsa', 'montage-financier', 'diagnostic-ocp'],
    recommendedDomains: ['actuariat-risques', 'finance-quantitative', 'ingenierie-financiere'],
    recommendedChallenge: 'portfolio',
    bannerTitle: {
      fr: 'Parcours Professionnel Finance — Défis Analyste & Financial Lab en tête',
      en: 'Finance Professional Path — Analyst Challenges & Financial Lab First',
    },
    bannerSubtitle: {
      fr: 'Testez directement les moteurs quantitatifs (Markowitz, VaR/Monte-Carlo, VAN/TRI, Stress-tests) puis explorez les projets.',
      en: 'Test the quantitative engines directly (Markowitz, VaR/Monte-Carlo, NPV/IRR, Stress Tests) then explore case studies.',
    },
    primaryCta: {
      label: { fr: 'Lancer Think Like a Financial Analyst', en: 'Launch Financial Challenge' },
      target: 'challenge',
    },
  },
  {
    id: 'student',
    label: { fr: 'Étudiant / Académique', en: 'Student' },
    shortLabel: { fr: 'Étudiant', en: 'Student' },
    tagline: {
      fr: 'Quiz financiers interactifs, sandboxes pédagogiques, méthodologies et parcours EMSI.',
      en: 'Interactive finance quizzes, educational sandboxes, methodologies, and EMSI track.',
    },
    sectionOrder: ['arcade', 'challenge', 'skills', 'projects', 'lab', 'timeline', 'dashboard', 'feedback', 'contact'],
    recommendedProjects: ['ipo-cash-plus', 'montage-financier', 'analyse-akdital', 'entrepreneuriat'],
    recommendedDomains: ['data-analytics', 'finance-quantitative', 'finance-entreprise'],
    recommendedChallenge: 'quiz',
    bannerTitle: {
      fr: 'Parcours Étudiant & Académique — Quiz, Constellation de compétences & Sandboxes',
      en: 'Student & Academic Path — Quizzes, Skills Constellation & Sandboxes',
    },
    bannerSubtitle: {
      fr: 'Expérimentez les concepts de finance quantitative, d’actuariat et de contrôle interne de manière interactive.',
      en: 'Experiment interactively with quantitative finance, actuarial science, and internal control concepts.',
    },
    primaryCta: {
      label: { fr: 'Tester le Quiz Financial Intelligence', en: 'Take the Financial Quiz' },
      target: 'challenge',
    },
  },
  {
    id: 'explorer',
    label: { fr: 'Explorateur Curieux', en: 'Curious Explorer' },
    shortLabel: { fr: 'Explorateur', en: 'Explorer' },
    tagline: {
      fr: 'Découverte guidée de l’univers complet, défis ludiques et interactions avancées.',
      en: 'Guided discovery of the complete universe, interactive challenges, and advanced UI.',
    },
    sectionOrder: ['dashboard', 'arcade', 'challenge', 'projects', 'skills', 'lab', 'timeline', 'feedback', 'contact'],
    recommendedProjects: ['tmsa', 'ipo-cash-plus', 'diagnostic-ocp'],
    recommendedDomains: ['actuariat-risques', 'data-analytics', 'ingenierie-financiere'],
    recommendedChallenge: 'crisis',
    bannerTitle: {
      fr: 'Parcours Explorateur — Découvrez le Portfolio Passport & les expériences interactives',
      en: 'Explorer Path — Discover the Portfolio Passport & Interactive Experiences',
    },
    bannerSubtitle: {
      fr: 'Explorez chaque module pour débloquer votre Portfolio Passport (et essayez Ctrl+Shift+T pour l’Analyst Terminal).',
      en: 'Explore each module to unlock your Portfolio Passport (and try Ctrl+Shift+T for the Analyst Terminal).',
    },
    primaryCta: {
      label: { fr: 'Relever un défi de crise financière', en: 'Try the Financial Crisis Challenge' },
      target: 'challenge',
    },
  },
];

export const PASSPORT_MILESTONES: PassportMilestone[] = [
  {
    id: 'profile',
    title: { fr: 'Parcours personnalisé', en: 'Personalized Journey' },
    description: { fr: 'Choisir votre profil visiteur pour adapter l’expérience.', en: 'Select your visitor profile to tailor the experience.' },
    targetSection: 'top',
    actionLabel: { fr: 'Choisir un profil', en: 'Select profile' },
  },
  {
    id: 'project',
    title: { fr: 'Étude de cas analysée', en: 'Case Study Explored' },
    description: { fr: 'Consulter la fiche analytique en 10 sections d’un projet ou stage.', en: 'Inspect a 10-section project or internship case study.' },
    targetSection: 'projects',
    actionLabel: { fr: 'Explorer les projets', en: 'Explore projects' },
  },
  {
    id: 'sandbox',
    title: { fr: 'Expérimentation Projet', en: 'Project Sandbox Tested' },
    description: { fr: 'Manipuler un simulateur « Explore the Project Yourself ».', en: 'Run an "Explore the Project Yourself" interactive sandbox.' },
    targetSection: 'projects',
    actionLabel: { fr: 'Tester un sandbox', en: 'Test a sandbox' },
  },
  {
    id: 'skill',
    title: { fr: 'Constellation décryptée', en: 'Skills Constellation' },
    description: { fr: 'Explorer un nœud de la carte des compétences et ses preuves.', en: 'Inspect a skill node and its linked CV evidence.' },
    targetSection: 'skills',
    actionLabel: { fr: 'Ouvrir l’univers', en: 'Open universe' },
  },
  {
    id: 'challenge',
    title: { fr: 'Défi Analyste relevé', en: 'Analyst Challenge Completed' },
    description: { fr: 'Compléter un défi de « Think Like a Financial Analyst ».', en: 'Complete a "Think Like a Financial Analyst" challenge.' },
    targetSection: 'challenge',
    actionLabel: { fr: 'Relever un défi', en: 'Take a challenge' },
  },
  {
    id: 'quiz',
    title: { fr: 'Quiz Financial Intelligence', en: 'Financial Intelligence Quiz' },
    description: { fr: 'Terminer une session du quiz quantitatif et actuariel.', en: 'Finish a quantitative & actuarial quiz session.' },
    targetSection: 'challenge',
    actionLabel: { fr: 'Lancer le quiz', en: 'Start quiz' },
  },
  {
    id: 'lab',
    title: { fr: 'Financial Lab simulé', en: 'Financial Lab Simulated' },
    description: { fr: 'Exécuter une simulation dans le laboratoire quantitatif.', en: 'Run a simulation inside the quantitative Financial Lab.' },
    targetSection: 'lab',
    actionLabel: { fr: 'Ouvrir le Lab', en: 'Open Lab' },
  },
  {
    id: 'assistant',
    title: { fr: 'Ask Douae / Terminal', en: 'Ask Douae / Terminal' },
    description: { fr: 'Interroger l’assistant local Ask Douae ou l’Analyst Terminal.', en: 'Query the local Ask Douae assistant or Analyst Terminal.' },
    targetSection: 'top',
    actionLabel: { fr: 'Ouvrir Ask Douae', en: 'Open Ask Douae' },
  },
];

export interface CrisisDecision {
  id: string;
  label: { fr: string; en: string };
  strategy: { fr: string; en: string };
  drawdownPct: number; // negative e.g. -6.5
  liquidityScore: number; // 0-100
  recoveryQuarters: number;
  overallScore: number; // 0-100
  debrief: { fr: string; en: string };
}

export interface CrisisScenario {
  id: 'rates' | 'inflation' | 'market-crash' | 'liquidity' | 'volatility';
  title: { fr: string; en: string };
  shockBadge: { fr: string; en: string };
  context: { fr: string; en: string };
  decisions: CrisisDecision[];
}

export const CRISIS_SCENARIOS: CrisisScenario[] = [
  {
    id: 'rates',
    title: { fr: 'Hausse brutale des taux (+250 bps)', en: 'Sharp Rate Hike (+250 bps)' },
    shockBadge: { fr: 'Choc Taux · Duration', en: 'Rate Shock · Duration' },
    context: {
      fr: 'La banque centrale relève son taux directeur de 250 points de base en deux trimestres. Votre portefeuille obligataire affiche une duration modifiée de 6,5 ans.',
      en: 'The central bank hikes policy rates by 250 bps over two quarters. Your fixed-income portfolio carries a modified duration of 6.5 years.',
    },
    decisions: [
      {
        id: 'rates-short-duration',
        label: { fr: 'Réduire la duration & basculer vers du taux variable / monétaire', en: 'Shorten duration & rotate into floating-rate / money market' },
        strategy: { fr: 'Couverture de duration active', en: 'Active duration hedging' },
        drawdownPct: -4.2,
        liquidityScore: 92,
        recoveryQuarters: 2,
        overallScore: 91,
        debrief: {
          fr: 'Excellente gestion ALM : raccourcir la duration limite la perte en capital (~ -D × Δy) et permet de réinvestir les flux à des taux plus élevés.',
          en: 'Strong ALM discipline: shortening duration caps mark-to-market loss (~ -D × Δy) and lets cash flows reinvest at higher yields.',
        },
      },
      {
        id: 'rates-hold-long',
        label: { fr: 'Conserver les obligations longues sans couverture', en: 'Hold long-duration bonds unhedged' },
        strategy: { fr: 'Inaction / Buy & Hold', en: 'Unhedged Buy & Hold' },
        drawdownPct: -15.8,
        liquidityScore: 54,
        recoveryQuarters: 7,
        overallScore: 46,
        debrief: {
          fr: 'Avec une duration de 6,5 ans et +2,5 % de taux, la baisse théorique approche -16 %. Le portefeuille reste bloqué sous le pair.',
          en: 'With 6.5y duration and +2.5% rates, theoretical valuation drops ~16%, locking capital below par.',
        },
      },
      {
        id: 'rates-leveraged-equity',
        label: { fr: 'Vendre toutes les obligations et acheter des actions à effet de levier', en: 'Sell all bonds and buy leveraged growth equities' },
        strategy: { fr: 'Prise de risque pro-cyclique', en: 'Pro-cyclical leverage' },
        drawdownPct: -24.5,
        liquidityScore: 38,
        recoveryQuarters: 10,
        overallScore: 28,
        debrief: {
          fr: 'Les taux élevés compressent les multiples de valorisation (WACC en hausse) et augmentent le coût du levier.',
          en: 'Higher rates compress valuation multiples (higher WACC) while raising financing costs.',
        },
      },
    ],
  },
  {
    id: 'inflation',
    title: { fr: 'Poussée inflationniste persistante (6,8 %)', en: 'Persistent Inflation Surge (6.8%)' },
    shockBadge: { fr: 'Choc Pouvoir d’Achat', en: 'Purchasing Power Shock' },
    context: {
      fr: 'L’inflation dépasse durablement 6,8 %, érodant les rendements réels des actifs monétaires et augmentant les coûts des sinistres en assurance non-vie.',
      en: 'Inflation stays above 6.8%, eroding real money-market yields and increasing non-life insurance claims severity.',
    },
    decisions: [
      {
        id: 'inf-real-assets',
        label: { fr: 'Réallouer vers actifs réels (OPCI), titres indexés & actions à pricing power', en: 'Reallocate to real assets, inflation-linked bonds & pricing-power equities' },
        strategy: { fr: 'Protection du rendement réel', en: 'Real-yield protection' },
        drawdownPct: -3.1,
        liquidityScore: 78,
        recoveryQuarters: 2,
        overallScore: 89,
        debrief: {
          fr: 'Cohérent en gestion d’actifs et en actuariat : protéger la valeur réelle des actifs face à la dérive des coûts.',
          en: 'Sound asset-management & actuarial response: protects real value against cost drift.',
        },
      },
      {
        id: 'inf-100-cash',
        label: { fr: 'Tout placer en liquidités non rémunérées', en: 'Move 100% into non-yielding cash' },
        strategy: { fr: 'Aversion extrême', en: 'Extreme cash hoarding' },
        drawdownPct: -6.8,
        liquidityScore: 100,
        recoveryQuarters: 6,
        overallScore: 52,
        debrief: {
          fr: 'La liquidité nominale est intacte, mais la perte de pouvoir d’achat réelle est certaine (-6,8 %/an).',
          en: 'Nominal liquidity is intact, but real purchasing-power erosion is locked in (-6.8%/yr).',
        },
      },
      {
        id: 'inf-fixed-long',
        label: { fr: 'Acheter des obligations longues à taux fixe faible', en: 'Lock into low fixed-coupon long bonds' },
        strategy: { fr: 'Exposition double inflation/taux', en: 'Double inflation/rate exposure' },
        drawdownPct: -14.0,
        liquidityScore: 58,
        recoveryQuarters: 8,
        overallScore: 36,
        debrief: {
          fr: 'Les coupons fixes perdent en valeur réelle et les prix obligataires chutent dès que les anticipations d’inflation montent.',
          en: 'Fixed coupons lose real value while bond prices fall as inflation expectations reprice.',
        },
      },
    ],
  },
  {
    id: 'market-crash',
    title: { fr: 'Chute des marchés actions (-28 % en 6 semaines)', en: 'Equity Market Drawdown (-28% in 6 Weeks)' },
    shockBadge: { fr: 'Choc Marché · Corrélation', en: 'Market Crash · Tail Risk' },
    context: {
      fr: 'Un choc macroéconomique déclenche une correction rapide de -28 % sur les indices actions et un pic de corrélation entre actifs risqués.',
      en: 'A macro shock triggers a rapid -28% equity sell-off with risk-asset correlations spiking toward 1.',
    },
    decisions: [
      {
        id: 'crash-rebalance',
        label: { fr: 'Maintenir la diversification, activer la poche défensive & rééquilibrer par paliers', en: 'Keep diversification, rely on defensive sleeve & rebalance in tranches' },
        strategy: { fr: 'Discipline de gestion des risques', en: 'Disciplined risk rebalancing' },
        drawdownPct: -9.4,
        liquidityScore: 84,
        recoveryQuarters: 3,
        overallScore: 93,
        debrief: {
          fr: 'Réponse optimale : la poche souveraine/monétaire absorbe le choc et le rééquilibrage progressif évite de vendre au plus bas.',
          en: 'Optimal response: sovereign/money-market sleeve cushions the drawdown while staged rebalancing avoids selling at the bottom.',
        },
      },
      {
        id: 'crash-panic-sell',
        label: { fr: 'Liquider 100 % des actions après -25 % de baisse', en: 'Panic-sell 100% of equities after -25% drop' },
        strategy: { fr: 'Cristallisation de la perte', en: 'Loss crystallization' },
        drawdownPct: -22.0,
        liquidityScore: 95,
        recoveryQuarters: 11,
        overallScore: 34,
        debrief: {
          fr: 'Vendre après le choc transforme une moins-value latente en perte réalisée et prive le portefeuille du rebond.',
          en: 'Selling after the drop crystallizes permanent loss and misses the recovery phase.',
        },
      },
      {
        id: 'crash-concentrate',
        label: { fr: 'Concentrer tout le capital sur un seul titre cyclique', en: 'Concentrate 100% into one cyclical stock' },
        strategy: { fr: 'Risque idiosyncratique extrême', en: 'Extreme idiosyncratic risk' },
        drawdownPct: -34.0,
        liquidityScore: 45,
        recoveryQuarters: 12,
        overallScore: 22,
        debrief: {
          fr: 'Supprimer la diversification en pleine crise expose le portefeuille au risque de défaut ou de baisse prolongée.',
          en: 'Eliminating diversification during stress exposes capital to severe idiosyncratic loss.',
        },
      },
    ],
  },
  {
    id: 'liquidity',
    title: { fr: 'Crise de liquidité & tension sur le BFR', en: 'Liquidity Crunch & Working-Capital Stress' },
    shockBadge: { fr: 'Choc Liquidité · Trésorerie', en: 'Liquidity & Cash Stress' },
    context: {
      fr: 'Les délais clients s’allongent de +35 jours, les spreads de crédit s’écartent et une échéance de dette court terme approche.',
      en: 'Customer receivables stretch by +35 days, credit spreads widen, and a short-term debt maturity approaches.',
    },
    decisions: [
      {
        id: 'liq-buffer-bfr',
        label: { fr: 'Sécuriser les lignes confirmées, réduire le BFR & étaler la dette', en: 'Secure committed facilities, tighten working capital & term out debt' },
        strategy: { fr: 'Pilotage proactif trésorerie & BFR', en: 'Proactive Treasury & WC control' },
        drawdownPct: -2.8,
        liquidityScore: 91,
        recoveryQuarters: 2,
        overallScore: 94,
        debrief: {
          fr: 'Démarche corporate rigoureuse : protéger le cash disponible, accélérer l’encaissement et supprimer le mur de refinancement.',
          en: 'Rigorous corporate finance execution: protect cash buffer, accelerate collections, and remove refinancing cliff.',
        },
      },
      {
        id: 'liq-capex-agg',
        label: { fr: 'Lancer un CAPEX lourd financé par découvert court terme', en: 'Launch heavy CAPEX funded by short-term overdraft' },
        strategy: { fr: 'Déséquilibre Emplois / Ressources', en: 'Asset-Liability mismatch' },
        drawdownPct: -19.5,
        liquidityScore: 24,
        recoveryQuarters: 9,
        overallScore: 25,
        debrief: {
          fr: 'Financer un actif long par une ressource court terme viole l’équilibre financier fondamental et aggrave le risque d’illiquidité.',
          en: 'Funding long-term assets with short-term overdraft breaks financial equilibrium and spikes insolvency risk.',
        },
      },
      {
        id: 'liq-wait',
        label: { fr: 'Attendre la fin du trimestre sans renégocier les échéances', en: 'Wait until quarter-end without renegotiating maturities' },
        strategy: { fr: 'Gestion réactive tardive', en: 'Delayed reactive management' },
        drawdownPct: -11.2,
        liquidityScore: 48,
        recoveryQuarters: 6,
        overallScore: 49,
        debrief: {
          fr: 'En crise de liquidité, attendre réduit le pouvoir de négociation bancaire et renchérit les spreads.',
          en: 'In a liquidity squeeze, waiting weakens bank negotiation leverage and widens credit spreads.',
        },
      },
    ],
  },
  {
    id: 'volatility',
    title: { fr: 'Choc de volatilité extrême (VIX ×2,8)', en: 'Extreme Volatility Spike (VIX ×2.8)' },
    shockBadge: { fr: 'Choc Volatilité · VaR/CVaR', en: 'Volatility Regime Shift' },
    context: {
      fr: 'La volatilité implicite est multipliée par 2,8. La VaR historique à 95 % sous-estime brutalement les pertes extrêmes (queues épaisses).',
      en: 'Implied volatility jumps 2.8x. Historical 95% VaR abruptly underestimates fat-tail losses.',
    },
    decisions: [
      {
        id: 'vol-cvar-limits',
        label: { fr: 'Piloter par la CVaR (Expected Shortfall), stress-tester & plafonner le levier', en: 'Manage via CVaR (Expected Shortfall), run stress tests & cap leverage' },
        strategy: { fr: 'Gestion des risques de queue', en: 'Tail-risk governance' },
        drawdownPct: -5.5,
        liquidityScore: 86,
        recoveryQuarters: 2,
        overallScore: 92,
        debrief: {
          fr: 'Approche actuarielle/quant exemplaire : la CVaR mesure la moyenne des pertes au-delà de la VaR et complète les stress-tests.',
          en: 'Exemplary actuarial/quant governance: CVaR captures average tail losses beyond VaR alongside stress testing.',
        },
      },
      {
        id: 'vol-sell-naked-vol',
        label: { fr: 'Vendre de la volatilité non couverte pour encaisser des primes', en: 'Sell unhedged volatility to collect option premiums' },
        strategy: { fr: 'Exposition asymétrique négative', en: 'Negative convexity bet' },
        drawdownPct: -29.0,
        liquidityScore: 30,
        recoveryQuarters: 12,
        overallScore: 20,
        debrief: {
          fr: 'Stratégie dangereuse en régime de queues épaisses : gains plafonnés, pertes potentiellement explosives sur appel de marge.',
          en: 'Dangerous in fat-tail regimes: capped upside with potentially explosive margin-call losses.',
        },
      },
      {
        id: 'vol-ignore-var',
        label: { fr: 'Conserver une VaR normale paramétrique sans stress-test', en: 'Rely solely on Gaussian parametric VaR' },
        strategy: { fr: 'Hypothèse de normalité dépassée', en: 'Outdated normality assumption' },
        drawdownPct: -14.8,
        liquidityScore: 60,
        recoveryQuarters: 6,
        overallScore: 44,
        debrief: {
          fr: 'En période de stress, les rendements ne suivent pas une loi normale : ignorer la CVaR expose à des dépassements répétés.',
          en: 'Under stress, returns exhibit fat tails: relying only on Gaussian VaR leads to repeated risk-limit breaches.',
        },
      },
    ],
  },
];

export interface RiskItem {
  id: string;
  category: 'operational' | 'financial' | 'control' | 'remediation';
  label: { fr: string; en: string };
  isTrueRisk: boolean;
  likelihood: number; // 1..5
  impact: number; // 1..5
  explanation: { fr: string; en: string };
}

export const RISK_CASE_ITEMS: RiskItem[] = [
  {
    id: 'r-op-1',
    category: 'operational',
    label: { fr: 'Saisie manuelle sans double contrôle sur les engagements fournisseurs', en: 'Manual supplier-commitment entry without four-eyes review' },
    isTrueRisk: true,
    likelihood: 4,
    impact: 4,
    explanation: { fr: 'Risque opérationnel élevé : erreurs de montant, doublons de paiement et dérive budgétaire.', en: 'High operational risk: amount errors, duplicate payments, and budget drift.' },
  },
  {
    id: 'r-op-2',
    category: 'operational',
    label: { fr: 'Absence de plan de continuité sur l’ERP comptable et fiscal', en: 'No continuity/backup plan for accounting & tax ERP' },
    isTrueRisk: true,
    likelihood: 3,
    impact: 5,
    explanation: { fr: 'Risque opérationnel critique pouvant bloquer les déclarations fiscales et la clôture.', en: 'Critical operational risk threatening tax filings and financial close.' },
  },
  {
    id: 'r-op-3',
    category: 'operational',
    label: { fr: 'Publication trimestrielle d’un tableau de bord KPI commenté', en: 'Quarterly publication of an annotated KPI dashboard' },
    isTrueRisk: false,
    likelihood: 1,
    impact: 1,
    explanation: { fr: 'Ce n’est pas un risque mais une bonne pratique de pilotage.', en: 'Not a risk — this is a sound governance practice.' },
  },
  {
    id: 'r-fin-1',
    category: 'financial',
    label: { fr: 'Concentration de 62 % du chiffre d’affaires sur deux clients à 90 jours', en: '62% revenue concentration on two clients with 90-day terms' },
    isTrueRisk: true,
    likelihood: 4,
    impact: 5,
    explanation: { fr: 'Risque de crédit et de liquidité majeur (tension directe sur le BFR et la trésorerie).', en: 'Major credit & liquidity risk directly straining working capital and cash.' },
  },
  {
    id: 'r-fin-2',
    category: 'financial',
    label: { fr: 'Dette à taux variable non couverte représentant 70 % du passif financier', en: 'Unhedged floating-rate debt at 70% of financial liabilities' },
    isTrueRisk: true,
    likelihood: 4,
    impact: 4,
    explanation: { fr: 'Forte sensibilité des frais financiers et de la CAF en cas de hausse des taux.', en: 'High sensitivity of interest expense and cash flow to rate hikes.' },
  },
  {
    id: 'r-fin-3',
    category: 'financial',
    label: { fr: 'Maintien d’une réserve de trésorerie couvrant 4 mois de charges fixes', en: 'Maintaining a cash buffer covering 4 months of fixed costs' },
    isTrueRisk: false,
    likelihood: 1,
    impact: 1,
    explanation: { fr: 'C’est un amortisseur financier sain, pas une vulnérabilité.', en: 'This is a healthy liquidity buffer, not a vulnerability.' },
  },
  {
    id: 'r-ctl-1',
    category: 'control',
    label: { fr: 'Même collaborateur autorisé à créer un fournisseur et valider le virement', en: 'Same employee can create a vendor and approve the wire transfer' },
    isTrueRisk: true,
    likelihood: 4,
    impact: 5,
    explanation: { fr: 'Défaillance grave de séparation des tâches (SoD) exposant à la fraude interne.', en: 'Severe Segregation of Duties (SoD) failure creating internal fraud exposure.' },
  },
  {
    id: 'r-ctl-2',
    category: 'control',
    label: { fr: 'Rapprochements bancaires réalisés uniquement en fin d’exercice annuel', en: 'Bank reconciliations performed only at annual year-end' },
    isTrueRisk: true,
    likelihood: 5,
    impact: 3,
    explanation: { fr: 'Détection trop tardive des anomalies de trésorerie et écarts comptables.', en: 'Far too late to catch cash anomalies and accounting discrepancies.' },
  },
  {
    id: 'r-rem-1',
    category: 'remediation',
    label: { fr: 'Instaurer une séparation stricte des tâches + seuil de double signature', en: 'Enforce strict Segregation of Duties + dual-approval thresholds' },
    isTrueRisk: true,
    likelihood: 2,
    impact: 2,
    explanation: { fr: 'Mesure corrective prioritaire réduisant immédiatement le risque résiduel de fraude et d’erreur.', en: 'Priority remediation directly cutting residual fraud and error risk.' },
  },
  {
    id: 'r-rem-2',
    category: 'remediation',
    label: { fr: 'Mettre en place un rapprochement mensuel + plafond de crédit client & suivi BFR', en: 'Deploy monthly reconciliations + client credit limits & WC tracking' },
    isTrueRisk: true,
    likelihood: 2,
    impact: 2,
    explanation: { fr: 'Mesure corrective efficace combinant contrôle interne et pilotage du risque de crédit.', en: 'Effective remediation combining internal control with credit-risk governance.' },
  },
];

export interface QuizQuestion {
  id: string;
  difficulty: 'fondamentaux' | 'intermediaire' | 'avance';
  topic: { fr: string; en: string };
  question: { fr: string; en: string };
  options: { fr: string[]; en: string[] };
  correctIndex: number;
  explanation: { fr: string; en: string };
  recommendedProjectId: string;
}

export const FINANCIAL_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    difficulty: 'fondamentaux',
    topic: { fr: 'Ingénierie Financière', en: 'Financial Engineering' },
    question: {
      fr: 'Un projet d’investissement présente une VAN strictement positive au taux d’actualisation WACC. Que cela implique-t-il pour son TRI (cas classique) ?',
      en: 'An investment project has a strictly positive NPV at the WACC discount rate. What does this imply for its IRR (standard cash-flow profile)?',
    },
    options: {
      fr: ['TRI < WACC', 'TRI > WACC', 'TRI = 0 %', 'Le délai de récupération est inférieur à 1 an'],
      en: ['IRR < WACC', 'IRR > WACC', 'IRR = 0%', 'Payback period is under 1 year'],
    },
    correctIndex: 1,
    explanation: {
      fr: 'Pour un projet classique, la VAN est une fonction décroissante du taux d’actualisation : si VAN(WACC) > 0, le taux qui annule la VAN (le TRI) est nécessairement supérieur au WACC.',
      en: 'For standard cash flows, NPV decreases with the discount rate: if NPV(WACC) > 0, the rate setting NPV = 0 (IRR) must exceed WACC.',
    },
    recommendedProjectId: 'montage-financier',
  },
  {
    id: 'q2',
    difficulty: 'fondamentaux',
    topic: { fr: 'Finance d’Entreprise', en: 'Corporate Finance' },
    question: {
      fr: 'Quelle relation fondamentale relie le Fonds de Roulement (FR), le Besoin en Fonds de Roulement (BFR) et la Trésorerie Nette (TN) ?',
      en: 'Which fundamental identity links Working Capital Fund (FR), Working Capital Requirement (BFR), and Net Cash (TN)?',
    },
    options: {
      fr: ['TN = FR + BFR', 'TN = FR − BFR', 'TN = BFR − FR', 'TN = EBE − BFR'],
      en: ['TN = FR + BFR', 'TN = FR − BFR', 'TN = BFR − FR', 'TN = EBITDA − BFR'],
    },
    correctIndex: 1,
    explanation: {
      fr: 'La Trésorerie Nette vaut FR − BFR. Si le BFR augmente plus vite que le FR (allongement des délais clients ou stocks), la trésorerie nette se dégrade.',
      en: 'Net Cash equals FR − BFR. When BFR grows faster than FR (longer receivables or inventory), net cash deteriorates.',
    },
    recommendedProjectId: 'diagnostic-ocp',
  },
  {
    id: 'q3',
    difficulty: 'fondamentaux',
    topic: { fr: 'Contrôle Interne', en: 'Internal Control' },
    question: {
      fr: 'Dans un dispositif de contrôle interne, quel principe empêche qu’une même personne initie, valide et comptabilise un paiement ?',
      en: 'In internal control governance, which principle prevents one individual from initiating, approving, and recording a payment?',
    },
    options: {
      fr: ['La séparation des tâches (Segregation of Duties)', 'L’effet de levier opérationnel', 'La parité des taux d’intérêt', 'La neutralité fiscale'],
      en: ['Segregation of Duties (SoD)', 'Operating leverage', 'Interest rate parity', 'Tax neutrality'],
    },
    correctIndex: 0,
    explanation: {
      fr: 'La séparation des tâches dissocie les fonctions d’autorisation, d’exécution, de détention et d’enregistrement pour prévenir erreurs et fraudes.',
      en: 'Segregation of Duties separates authorization, execution, custody, and recording to prevent errors and fraud.',
    },
    recommendedProjectId: 'dri',
  },
  {
    id: 'q4',
    difficulty: 'intermediaire',
    topic: { fr: 'Actuariat & Risques', en: 'Actuarial & Risk' },
    question: {
      fr: 'Pourquoi la CVaR (Expected Shortfall) à 95 % est-elle souvent préférée à la VaR à 95 % pour mesurer les risques extrêmes ?',
      en: 'Why is 95% CVaR (Expected Shortfall) often preferred over 95% VaR for tail-risk measurement?',
    },
    options: {
      fr: [
        'Parce qu’elle ignore les pertes au-delà du quantile 95 %',
        'Parce qu’elle mesure la moyenne des pertes dans la queue au-delà de la VaR et est sous-additive',
        'Parce qu’elle est toujours inférieure à la VaR',
        'Parce qu’elle ne nécessite aucune hypothèse de distribution',
      ],
      en: [
        'Because it ignores losses beyond the 95th percentile',
        'Because it averages tail losses beyond VaR and satisfies sub-additivity',
        'Because it is always lower than VaR',
        'Because it requires zero distribution assumptions',
      ],
    },
    correctIndex: 1,
    explanation: {
      fr: 'La VaR indique uniquement un seuil de perte, pas son ampleur au-delà. La CVaR est une mesure cohérente (sous-additive) qui capture l’espérance de perte dans les 5 % pires cas.',
      en: 'VaR only marks a threshold, not tail severity. CVaR is a coherent (sub-additive) risk measure capturing average loss in the worst 5% scenarios.',
    },
    recommendedProjectId: 'tmsa',
  },
  {
    id: 'q5',
    difficulty: 'intermediaire',
    topic: { fr: 'Finance Quantitative', en: 'Quantitative Finance' },
    question: {
      fr: 'Dans une étude d’événement (ex. annonce d’IPO), que représente le rendement anormal cumulé (CAR) sur une fenêtre [t₁, t₂] ?',
      en: 'In an event study (e.g., IPO announcement), what does Cumulative Abnormal Return (CAR) over window [t₁, t₂] measure?',
    },
    options: {
      fr: [
        'La somme des rendements bruts du marché',
        'La somme des écarts entre rendements observés et rendements attendus (modèle de marché / CAPM)',
        'Le taux sans risque annualisé',
        'La variance des résidus sur la fenêtre d’estimation',
      ],
      en: [
        'The sum of raw market index returns',
        'The sum of differences between observed returns and expected returns (market model / CAPM)',
        'The annualized risk-free rate',
        'The residual variance over the estimation window',
      ],
    },
    correctIndex: 1,
    explanation: {
      fr: 'AR_t = R_t − E[R_t | CAPM]. Le CAR somme ces rendements anormaux sur la fenêtre d’événement pour quantifier l’impact informationnel net.',
      en: 'AR_t = R_t − E[R_t | CAPM]. CAR sums abnormal returns across the event window to quantify net informational impact.',
    },
    recommendedProjectId: 'ipo-cash-plus',
  },
  {
    id: 'q6',
    difficulty: 'intermediaire',
    topic: { fr: 'Gestion de Portefeuille', en: 'Portfolio Management' },
    question: {
      fr: 'Selon la théorie moderne du portefeuille (Markowitz), quand la diversification réduit-elle le plus efficacement la volatilité d’un portefeuille à deux actifs ?',
      en: 'Under Modern Portfolio Theory (Markowitz), when does diversification reduce two-asset portfolio volatility most effectively?',
    },
    options: {
      fr: ['Lorsque la corrélation ρ = +1', 'Lorsque la corrélation ρ est faible ou négative (ρ < 1)', 'Uniquement si les deux actifs ont le même rendement', 'Lorsque le levier est maximal'],
      en: ['When correlation ρ = +1', 'When correlation ρ is low or negative (ρ < 1)', 'Only when both assets have equal returns', 'When leverage is maximized'],
    },
    correctIndex: 1,
    explanation: {
      fr: 'σ²_p = w₁²σ₁² + w₂²σ₂² + 2w₁w₂ρσ₁σ₂. Plus ρ est faible (ou négatif), plus le terme de covariance diminue la variance totale.',
      en: 'σ²_p = w₁²σ₁² + w₂²σ₂² + 2w₁w₂ρσ₁σ₂. Lower or negative ρ reduces the covariance term and total portfolio variance.',
    },
    recommendedProjectId: 'tmsa',
  },
  {
    id: 'q7',
    difficulty: 'avance',
    topic: { fr: 'Économétrie & Event Study', en: 'Econometrics & Event Study' },
    question: {
      fr: 'Pourquoi utilise-t-on le test de Kolari-Pynnönen (2010) en complément du test de Patell dans une étude d’événement multi-titres ?',
      en: 'Why is the Kolari-Pynnönen (2010) test used alongside Patell’s test in a multi-security event study?',
    },
    options: {
      fr: [
        'Pour corriger la corrélation transversale (cross-sectional correlation) lorsque les événements se chevauchent dans le temps',
        'Pour remplacer le calcul de la VAN',
        'Pour éliminer le taux sans risque du CAPM',
        'Pour calculer le ratio d’endettement bancaire',
      ],
      en: [
        'To adjust for cross-sectional correlation when event dates overlap across securities',
        'To replace NPV computation',
        'To remove the risk-free rate from CAPM',
        'To compute bank leverage ratios',
      ],
    },
    correctIndex: 0,
    explanation: {
      fr: 'Lors d’un événement commun (ex. IPO Cash Plus et impact sectoriel), les résidus des titres sont corrélés en coupe transversale : Kolari-Pynnönen corrige le biais de sur-rejet de H₀.',
      en: 'During a shared event (like an IPO sector spillover), residuals are cross-sectionally correlated; Kolari-Pynnönen corrects H₀ over-rejection bias.',
    },
    recommendedProjectId: 'ipo-cash-plus',
  },
  {
    id: 'q8',
    difficulty: 'avance',
    topic: { fr: 'Actuariat & Tarification', en: 'Actuarial Pricing' },
    question: {
      fr: 'En tarification assurance non-vie par GLM (Modèles Linéaires Généralisés), quel couple de lois est classiquement utilisé pour modéliser respectivement la fréquence et la sévérité des sinistres ?',
      en: 'In non-life insurance GLM pricing, which distribution pair is classically used to model claim frequency and claim severity respectively?',
    },
    options: {
      fr: ['Poisson (fréquence) et Gamma (sévérité)', 'Uniforme (fréquence) et Bernoulli (sévérité)', 'Normale (fréquence) et Binomiale (sévérité)', 'Student (fréquence) et Cauchy (sévérité)'],
      en: ['Poisson (frequency) and Gamma (severity)', 'Uniform (frequency) and Bernoulli (severity)', 'Normal (frequency) and Binomial (severity)', 'Student-t (frequency) and Cauchy (severity)'],
    },
    correctIndex: 0,
    explanation: {
      fr: 'La loi de Poisson (ou Binomiale Négative) modélise le comptage discret des sinistres, tandis que la loi Gamma (ou Inverse Gaussienne) capture les montants strictement positifs et asymétriques à droite.',
      en: 'Poisson (or Negative Binomial) models discrete claim counts, while Gamma (or Inverse Gaussian) captures strictly positive, right-skewed claim amounts.',
    },
    recommendedProjectId: 'tmsa',
  },
  {
    id: 'q9',
    difficulty: 'avance',
    topic: { fr: 'Structuration & Risque', en: 'Structuring & Risk' },
    question: {
      fr: 'Dans un montage financier combinant fonds propres, dette bancaire et crédit-bail, quel est l’effet principal de l’endettement lorsque la rentabilité économique (ROCE) dépasse le coût de la dette après impôt ?',
      en: 'In a financing structure combining equity, bank debt, and leasing, what is the main effect of debt when return on capital employed (ROCE) exceeds after-tax cost of debt?',
    },
    options: {
      fr: [
        'Un effet de levier positif augmentant la rentabilité des fonds propres (ROE), au prix d’un risque financier accru',
        'Une réduction mécanique de la volatilité du résultat net',
        'La suppression du besoin en fonds de roulement',
        'L’annulation du WACC',
      ],
      en: [
        'Positive financial leverage lifting ROE, at the cost of higher financial risk',
        'A mechanical reduction in net income volatility',
        'Elimination of working capital requirements',
        'Cancellation of WACC',
      ],
    },
    correctIndex: 0,
    explanation: {
      fr: 'ROE ≈ ROCE + (ROCE − i_net) × (D/E). Le levier amplifie la rentabilité pour l’actionnaire quand ROCE > i_net, mais amplifie symétriquement les pertes en cas de retournement.',
      en: 'ROE ≈ ROCE + (ROCE − i_net) × (D/E). Leverage boosts ROE when ROCE > i_net, but symmetrically magnifies downside risk.',
    },
    recommendedProjectId: 'montage-financier',
  },
];
