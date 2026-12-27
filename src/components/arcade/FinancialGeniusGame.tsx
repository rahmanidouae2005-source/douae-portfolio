import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  HelpCircle,
  Lightbulb,
  Percent,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { Lang } from '../../data/types';
import { ArcadeDifficulty, ArcadeSettings } from '../../utils/gamification';
import { playAlert, playClick, playSuccess, triggerHaptic } from '../../utils/soundFx';

interface FinancialGeniusGameProps {
  lang: Lang;
  settings: ArcadeSettings;
  onExit: () => void;
  onComplete: (result: { score: number; xp: number; won: boolean }) => void;
  onSelectProject: (projectId: string) => void;
}

interface QuizQuestion {
  id: string;
  difficulty: ArcadeDifficulty;
  topic: { fr: string; en: string };
  question: { fr: string; en: string };
  options: { fr: string; en: string }[];
  correctIndex: number;
  hint: { fr: string; en: string };
  explanation: { fr: string; en: string };
  projectId: string;
}

const QUESTION_BANK: QuizQuestion[] = [
  // Discovery (8)
  {
    id: 'd1',
    difficulty: 'discovery',
    topic: { fr: 'Finance', en: 'Finance' },
    question: { fr: 'À quoi sert principalement la diversification d’un portefeuille ?', en: 'What is the primary purpose of portfolio diversification?' },
    options: [
      { fr: 'Réduire le risque spécifique en répartissant les placements', en: 'Reduce specific risk by spreading investments' },
      { fr: 'Garantir un rendement sans jamais perdre de capital', en: 'Guarantee returns with zero risk of loss' },
      { fr: 'Éliminer tous les frais bancaires', en: 'Eliminate all banking fees' },
      { fr: 'Doubler automatiquement la liquidité', en: 'Automatically double liquidity' },
    ],
    correctIndex: 0,
    hint: { fr: 'Pensez à l’adage « ne pas mettre tous ses œufs dans le même panier ».', en: 'Think of "not putting all your eggs in one basket".' },
    explanation: { fr: 'La diversification réduit la volatilité spécifique grâce à des actifs imparfaitement corrélés.', en: 'Diversification lowers unsystematic risk by combining imperfectly correlated assets.' },
    projectId: 'ipo-cash-plus',
  },
  {
    id: 'd2',
    difficulty: 'discovery',
    topic: { fr: 'Économie', en: 'Economics' },
    question: { fr: 'Que mesure principalement l’inflation ?', en: 'What does inflation primarily measure?' },
    options: [
      { fr: 'La hausse générale et durable des prix', en: 'A sustained general rise in price levels' },
      { fr: 'Le nombre d’entreprises cotées en bourse', en: 'The number of listed companies' },
      { fr: 'Le taux de change entre deux devises', en: 'The exchange rate between two currencies' },
      { fr: 'Le chiffre d’affaires d’une banque centrale', en: 'A central bank’s revenue' },
    ],
    correctIndex: 0,
    hint: { fr: 'Elle érode le pouvoir d’achat de la monnaie au fil du temps.', en: 'It erodes purchasing power over time.' },
    explanation: { fr: 'L’inflation traduit la hausse généralisée des prix à la consommation, réduisant le pouvoir d’achat.', en: 'Inflation tracks broad consumer price increases, eroding purchasing power.' },
    projectId: 'diagnostic-ocp',
  },
  {
    id: 'd3',
    difficulty: 'discovery',
    topic: { fr: 'Comptabilité', en: 'Accounting' },
    question: { fr: 'Dans un bilan comptable, l’Actif est toujours égal à :', en: 'On a balance sheet, Assets always equal:' },
    options: [
      { fr: 'Capitaux propres + Dettes (Passif)', en: 'Equity + Liabilities' },
      { fr: 'Chiffre d’affaires − Salaires', en: 'Revenue − Payroll' },
      { fr: 'Trésorerie × 2', en: 'Cash × 2' },
      { fr: 'Résultat net + TVA', en: 'Net income + VAT' },
    ],
    correctIndex: 0,
    hint: { fr: 'C’est l’équation fondamentale de la comptabilité en partie double.', en: 'This is the fundamental double-entry accounting identity.' },
    explanation: { fr: 'Tout emploi (Actif) est financé par une ressource (Capitaux propres ou Dettes).', en: 'Every asset is funded by either equity or liabilities.' },
    projectId: 'stm',
  },
  {
    id: 'd4',
    difficulty: 'discovery',
    topic: { fr: 'Gestion des risques', en: 'Risk Management' },
    question: { fr: 'Quel principe clé du contrôle interne empêche une même personne de valider et payer une facture ?', en: 'Which core internal-control principle stops one person from both approving and paying an invoice?' },
    options: [
      { fr: 'La séparation des tâches', en: 'Segregation of duties' },
      { fr: 'L’effet de levier', en: 'Financial leverage' },
      { fr: 'L’actualisation', en: 'Discounting' },
      { fr: 'La capitalisation', en: 'Compounding' },
    ],
    correctIndex: 0,
    hint: { fr: 'On parle souvent de contrôle « 4 yeux ».', en: 'Often paired with the "four-eyes" principle.' },
    explanation: { fr: 'La séparation des tâches dissocie autorisation, comptabilisation et paiement pour prévenir la fraude.', en: 'Segregation of duties splits authorization, recording, and payment to prevent fraud.' },
    projectId: 'dri',
  },
  {
    id: 'd5',
    difficulty: 'discovery',
    topic: { fr: 'Statistiques', en: 'Statistics' },
    question: { fr: 'Quelle mesure est la moins sensible aux valeurs extrêmes (outliers) ?', en: 'Which measure is least sensitive to extreme outliers?' },
    options: [
      { fr: 'La médiane', en: 'The median' },
      { fr: 'La moyenne arithmétique', en: 'The arithmetic mean' },
      { fr: 'L’étendue (max − min)', en: 'The range (max − min)' },
      { fr: 'La variance', en: 'The variance' },
    ],
    correctIndex: 0,
    hint: { fr: 'Elle partage l’échantillon trié exactement en deux moitiés.', en: 'It splits the sorted sample right down the middle.' },
    explanation: { fr: 'La médiane dépend uniquement du rang central et résiste donc aux observations aberrantes.', en: 'The median depends only on the middle rank, making it robust to outliers.' },
    projectId: 'tmsa',
  },
  {
    id: 'd6',
    difficulty: 'discovery',
    topic: { fr: 'Culture éco', en: 'Econ Culture' },
    question: { fr: 'Quel est le principal indice boursier de la Bourse de Casablanca ?', en: 'What is the main benchmark index of the Casablanca Stock Exchange?' },
    options: [
      { fr: 'Le MASI', en: 'The MASI' },
      { fr: 'Le CAC 40', en: 'The CAC 40' },
      { fr: 'Le DAX', en: 'The DAX' },
      { fr: 'Le Nikkei 225', en: 'The Nikkei 225' },
    ],
    correctIndex: 0,
    hint: { fr: 'Moroccan All Shares Index.', en: 'Moroccan All Shares Index.' },
    explanation: { fr: 'Le MASI (Moroccan All Shares Index) suit l’ensemble des sociétés cotées à Casablanca.', en: 'MASI (Moroccan All Shares Index) tracks all equities listed in Casablanca.' },
    projectId: 'ipo-cash-plus',
  },
  {
    id: 'd7',
    difficulty: 'discovery',
    topic: { fr: 'Finance', en: 'Finance' },
    question: { fr: 'Que signifie une VAN (Valeur Actuelle Nette) strictement positive pour un projet ?', en: 'What does a strictly positive NPV (Net Present Value) mean for a project?' },
    options: [
      { fr: 'Le projet crée de la valeur au-delà du coût du capital', en: 'The project creates value above its cost of capital' },
      { fr: 'Le projet ne nécessite aucun investissement initial', en: 'The project requires zero initial capex' },
      { fr: 'Le projet est exempt de tout risque', en: 'The project is completely risk-free' },
      { fr: 'Les ventes doublent chaque année', en: 'Sales double every year' },
    ],
    correctIndex: 0,
    hint: { fr: 'Les flux futurs actualisés dépassent l’investissement initial.', en: 'Discounted future cash flows exceed the initial outlay.' },
    explanation: { fr: 'Une VAN > 0 indique un rendement supérieur au taux d’actualisation (WACC), créant de la valeur.', en: 'NPV > 0 means discounted cash inflows exceed costs at the hurdle rate (WACC).' },
    projectId: 'montage-financier',
  },
  {
    id: 'd8',
    difficulty: 'discovery',
    topic: { fr: 'Comptabilité', en: 'Accounting' },
    question: { fr: 'Qu’est-ce que le BFR (Besoin en Fonds de Roulement) ?', en: 'What is Working Capital Requirement (BFR / WCR)?' },
    options: [
      { fr: 'Le décalage de trésorerie entre stocks + créances clients et dettes fournisseurs', en: 'The cash gap between inventory + receivables and supplier payables' },
      { fr: 'Le montant total des dividendes distribués', en: 'Total dividends distributed' },
      { fr: 'La valeur des bâtiments industriels', en: 'The value of industrial buildings' },
      { fr: 'Le taux d’impôt sur les sociétés', en: 'The corporate tax rate' },
    ],
    correctIndex: 0,
    hint: { fr: 'Il relie le cycle d’exploitation à la trésorerie.', en: 'It links the operating cycle directly to cash.' },
    explanation: { fr: 'BFR = Stocks + Créances clients − Dettes fournisseurs : s’il augmente vite, il consomme du cash.', en: 'WCR = Inventory + Receivables − Payables: rapid growth absorbs cash.' },
    projectId: 'analyse-akdital',
  },

  // Analyst (8)
  {
    id: 'a1',
    difficulty: 'analyst',
    topic: { fr: 'Gestion des risques', en: 'Risk Management' },
    question: { fr: 'Pourquoi la CVaR (Expected Shortfall) est-elle préférée à la VaR pour les risques extrêmes ?', en: 'Why is CVaR (Expected Shortfall) preferred over VaR for tail risk?' },
    options: [
      { fr: 'Elle est cohérente (sous-additive) et mesure la perte moyenne au-delà du seuil', en: 'It is coherent (sub-additive) and measures average loss beyond the cutoff' },
      { fr: 'Elle est toujours inférieure à la VaR', en: 'It is always lower than VaR' },
      { fr: 'Elle ne dépend pas de la distribution des pertes', en: 'It does not depend on the loss distribution' },
      { fr: 'Elle remplace le calcul du WACC', en: 'It replaces WACC calculation' },
    ],
    correctIndex: 0,
    hint: { fr: 'La VaR indique un quantile, pas ce qui se passe au-delà dans la queue.', en: 'VaR gives a quantile cutoff, not how severe losses get beyond it.' },
    explanation: { fr: 'La CVaR quantifie l’espérance de perte dans les pires (1 − α)% cas et respecte la sous-additivité.', en: 'CVaR measures expected loss in the worst (1 − α)% tail and satisfies sub-additivity.' },
    projectId: 'tmsa',
  },
  {
    id: 'a2',
    difficulty: 'analyst',
    topic: { fr: 'Finance', en: 'Finance' },
    question: { fr: 'Dans le MEDAF (CAPM), quel risque est rémunéré par la prime de risque d’un titre ?', en: 'In CAPM, which risk is compensated by a stock’s risk premium?' },
    options: [
      { fr: 'Uniquement le risque systématique (mesuré par le Bêta β)', en: 'Only systematic market risk (measured by Beta β)' },
      { fr: 'Uniquement le risque spécifique de l’entreprise', en: 'Only idiosyncratic firm risk' },
      { fr: 'La somme de la variance et du PER', en: 'The sum of variance and P/E ratio' },
      { fr: 'Le taux d’endettement comptable', en: 'The book debt ratio' },
    ],
    correctIndex: 0,
    hint: { fr: 'Le risque spécifique peut être diversifié gratuitement.', en: 'Idiosyncratic risk can be diversified away.' },
    explanation: { fr: 'E(Ri) = Rf + βi [E(Rm) − Rf] : seul le risque non diversifiable (β) est rémunéré.', en: 'E(Ri) = Rf + βi [E(Rm) − Rf]: only non-diversifiable systematic risk earns a premium.' },
    projectId: 'ipo-cash-plus',
  },
  {
    id: 'a3',
    difficulty: 'analyst',
    topic: { fr: 'Finance d’entreprise', en: 'Corporate Finance' },
    question: { fr: 'Que mesure le ratio DSCR (Debt Service Coverage Ratio) dans un financement de projet ?', en: 'What does the DSCR (Debt Service Coverage Ratio) measure in project finance?' },
    options: [
      { fr: 'La capacité des cash-flows disponibles à couvrir intérêts + principal de la dette', en: 'How comfortably available cash flows cover debt interest + principal' },
      { fr: 'Le délai moyen de paiement des clients', en: 'Average client collection days' },
      { fr: 'La marge brute commerciale', en: 'Gross commercial margin' },
      { fr: 'Le rendement du dividende', en: 'Dividend yield' },
    ],
    correctIndex: 0,
    hint: { fr: 'Un DSCR < 1,0x signifie que le projet ne couvre pas son service de dette.', en: 'DSCR < 1.0x means cash flow cannot cover debt service.' },
    explanation: { fr: 'DSCR = CFADS / Service de la dette. Les prêteurs exigent souvent DSCR >= 1,25x–1,40x.', en: 'DSCR = CFADS / Total Debt Service; lenders typically require >= 1.25x–1.40x.' },
    projectId: 'tmsa',
  },
  {
    id: 'a4',
    difficulty: 'analyst',
    topic: { fr: 'Statistiques', en: 'Statistics' },
    question: { fr: 'En actuariat IARD, quel type de modèle linéaire généralisé (GLM) modélise classiquement la fréquence des sinistres ?', en: 'In P&C actuarial science, which GLM distribution classically models claim frequency?' },
    options: [
      { fr: 'Loi de Poisson (ou Binomiale Négative)', en: 'Poisson (or Negative Binomial) distribution' },
      { fr: 'Loi Uniforme continue', en: 'Continuous Uniform distribution' },
      { fr: 'Loi de Cauchy', en: 'Cauchy distribution' },
      { fr: 'Distribution de Dirac', en: 'Dirac delta distribution' },
    ],
    correctIndex: 0,
    hint: { fr: 'Les fréquences sont des données de comptage (0, 1, 2, ...).', en: 'Claim frequencies are non-negative count data (0, 1, 2, ...).' },
    explanation: { fr: 'La loi de Poisson (avec lien log) est le standard GLM pour la fréquence, et la loi Gamma pour la sévérité.', en: 'Log-link Poisson GLM is standard for claim counts, while Gamma GLM models severity.' },
    projectId: 'tmsa',
  },
  {
    id: 'a5',
    difficulty: 'analyst',
    topic: { fr: 'Économie', en: 'Economics' },
    question: { fr: 'Lorsque les taux d’intérêt augmentent, comment évolue le prix d’une obligation à taux fixe existante ?', en: 'When interest rates rise, how does the price of an existing fixed-rate bond move?' },
    options: [
      { fr: 'Il baisse (relation inverse pilotée par la duration)', en: 'It falls (inverse relationship driven by duration)' },
      { fr: 'Il augmente proportionnellement au coupon', en: 'It rises proportionally to its coupon' },
      { fr: 'Il reste strictement figé', en: 'It remains strictly unchanged' },
      { fr: 'Il devient égal à zéro', en: 'It drops to zero' },
    ],
    correctIndex: 0,
    hint: { fr: 'Ses coupons fixes deviennent moins attractifs que les nouvelles émissions.', en: 'Its fixed coupons look less attractive than newly issued higher-yield bonds.' },
    explanation: { fr: 'ΔP/P ≈ −Duration modifiée × Δy : la hausse des taux réduit la valeur actuelle des flux futurs.', en: 'ΔP/P ≈ −Modified Duration × Δy: higher discount rates lower present value.' },
    projectId: 'montage-financier',
  },
  {
    id: 'a6',
    difficulty: 'analyst',
    topic: { fr: 'Finance', en: 'Finance' },
    question: { fr: 'Que mesure le ratio de Sharpe d’un portefeuille ?', en: 'What does a portfolio’s Sharpe Ratio measure?' },
    options: [
      { fr: 'L’excès de rendement par unité de volatilité totale', en: 'Excess return per unit of total volatility' },
      { fr: 'Le taux de rotation des actions', en: 'Portfolio turnover rate' },
      { fr: 'Le poids des obligations souveraines', en: 'Sovereign bond weight' },
      { fr: 'La corrélation avec l’inflation', en: 'Correlation with inflation' },
    ],
    correctIndex: 0,
    hint: { fr: '(Rp − Rf) / σp.', en: '(Rp − Rf) / σp.' },
    explanation: { fr: 'Le ratio de Sharpe compare la performance ajustée du risque entre stratégies de volatilités différentes.', en: 'Sharpe compares risk-adjusted performance across portfolios with different volatilities.' },
    projectId: 'ipo-cash-plus',
  },
  {
    id: 'a7',
    difficulty: 'analyst',
    topic: { fr: 'Comptabilité', en: 'Accounting' },
    question: { fr: 'Quel est l’effet comptable immédiat d’une capitalisation abusive de charges d’exploitation ?', en: 'What is the immediate accounting effect of improperly capitalizing operating expenses?' },
    options: [
      { fr: 'Surestimation de l’EBITDA, du résultat net et de l’actif immobilisé', en: 'Overstatement of EBITDA, net income, and fixed assets' },
      { fr: 'Baisse immédiate du bénéfice', en: 'Immediate drop in net profit' },
      { fr: 'Augmentation réelle de la trésorerie bancaire', en: 'Actual increase in bank cash' },
      { fr: 'Réduction du capital social', en: 'Reduction in share capital' },
    ],
    correctIndex: 0,
    hint: { fr: 'La dépense sort du compte de résultat pour entrer au bilan.', en: 'The cost moves off the income statement onto the balance sheet.' },
    explanation: { fr: 'Activer des charges courantes gonfle artificiellement la rentabilité sans créer un seul dirham de cash.', en: 'Capitalizing routine expenses inflates earnings artificially without creating any real cash.' },
    projectId: 'diagnostic-ocp',
  },
  {
    id: 'a8',
    difficulty: 'analyst',
    topic: { fr: 'Gestion des risques', en: 'Risk Management' },
    question: { fr: 'Dans la méthode DCF, que représente le WACC (CMPC) ?', en: 'In DCF valuation, what does WACC represent?' },
    options: [
      { fr: 'Le coût moyen pondéré des fonds propres et de la dette nette d’impôt', en: 'Weighted average cost of equity and after-tax debt' },
      { fr: 'Le taux de croissance perpétuel du PIB', en: 'Perpetual GDP growth rate' },
      { fr: 'La marge opérationnelle moyenne du secteur', en: 'Industry average EBIT margin' },
      { fr: 'Le délai de récupération simple', en: 'Simple payback period' },
    ],
    correctIndex: 0,
    hint: { fr: 'Il pondère Ke et Kd(1 − T) selon les valeurs de marché.', en: 'It weights Ke and Kd(1 − T) by market capital structure.' },
    explanation: { fr: 'Le WACC sert de taux d’actualisation des Free Cash Flows to the Firm (FCFF).', en: 'WACC is the discount rate applied to Free Cash Flows to the Firm (FCFF).' },
    projectId: 'montage-financier',
  },

  // Expert (8)
  {
    id: 'e1',
    difficulty: 'expert',
    topic: { fr: 'Finance quantitative', en: 'Quant Finance' },
    question: { fr: 'Dans le modèle de Black-Scholes, que mesure le Gamma (Γ) d’une option ?', en: 'In the Black-Scholes model, what does an option’s Gamma (Γ) measure?' },
    options: [
      { fr: 'La sensibilité du Delta par rapport au prix du sous-jacent (convexité)', en: 'The sensitivity of Delta to the underlying price (convexity)' },
      { fr: 'La sensibilité au taux sans risque', en: 'Sensitivity to the risk-free rate' },
      { fr: 'La perte de valeur liée au temps seul', en: 'Time decay alone' },
      { fr: 'La volatilité réalisée historique', en: 'Historical realized volatility' },
    ],
    correctIndex: 0,
    hint: { fr: 'C’est la dérivée seconde du prix de l’option par rapport à S.', en: 'It is the second partial derivative of option price with respect to S.' },
    explanation: { fr: 'Un Gamma élevé (proche de la monnaie à l’approche de l’échéance) impose un rééquilibrage fréquent du Delta-hedging.', en: 'High Gamma (ATM near expiry) requires frequent Delta-hedging rebalancing.' },
    projectId: 'ipo-cash-plus',
  },
  {
    id: 'e2',
    difficulty: 'expert',
    topic: { fr: 'Statistiques', en: 'Statistics' },
    question: { fr: 'Pourquoi la transformation de Box-Muller est-elle utilisée dans les simulations Monte-Carlo ?', en: 'Why is the Box-Muller transform used in Monte-Carlo simulations?' },
    options: [
      { fr: 'Convertir des tirages uniformes U(0,1) en variables normales standard N(0,1)', en: 'Transform uniform U(0,1) draws into standard normal N(0,1) variates' },
      { fr: 'Inverser une matrice de covariance singulière', en: 'Invert a singular covariance matrix' },
      { fr: 'Estimer un taux d’actualisation sans risque', en: 'Estimate a risk-free discount rate' },
      { fr: 'Calculer la médiane d’une série temporelle', en: 'Compute the median of a time series' },
    ],
    correctIndex: 0,
    hint: { fr: 'Elle génère des innovations gaussiennes pour simuler un mouvement brownien géométrique.', en: 'It generates Gaussian shocks for Geometric Brownian Motion paths.' },
    explanation: { fr: 'Box-Muller transforme deux variables uniformes indépendantes en deux normales centrées réduites exactes.', en: 'Box-Muller maps two independent uniform variates into exact standard normal variates.' },
    projectId: 'tmsa',
  },
  {
    id: 'e3',
    difficulty: 'expert',
    topic: { fr: 'Gestion des risques', en: 'Risk Management' },
    question: { fr: 'Quel axiome de cohérence au sens d’Artzner et al. la VaR peut-elle violer ?', en: 'Which coherence axiom (Artzner et al.) can VaR violate?' },
    options: [
      { fr: 'La sous-additivité (un portefeuille diversifié peut afficher une VaR plus élevée)', en: 'Sub-additivity (a diversified portfolio can show a higher VaR)' },
      { fr: 'La monotonie', en: 'Monotonicity' },
      { fr: 'L’invariance par translation', en: 'Translation invariance' },
      { fr: 'L’homogénéité positive', en: 'Positive homogeneity' },
    ],
    correctIndex: 0,
    hint: { fr: 'C’est le défaut classique de la VaR sur des distributions asymétriques ou discrètes.', en: 'A classic flaw of VaR on skewed or discrete loss distributions.' },
    explanation: { fr: 'La VaR n’est pas toujours sous-additive (VaR(X+Y) > VaR(X)+VaR(Y) possible), contrairement à la CVaR.', en: 'VaR can fail sub-additivity (VaR(X+Y) > VaR(X)+VaR(Y)), unlike CVaR.' },
    projectId: 'tmsa',
  },
  {
    id: 'e4',
    difficulty: 'expert',
    topic: { fr: 'Finance d’entreprise', en: 'Corporate Finance' },
    question: { fr: 'Pourquoi la méthode de Newton-Raphson est-elle utilisée pour calculer le TRI (IRR) ?', en: 'Why is Newton-Raphson used to solve for IRR?' },
    options: [
      { fr: 'Trouver numériquement la racine r telle que VAN(r) = 0 lorsque l’équation est polynomiale', en: 'Numerically find the root r where NPV(r) = 0 for multi-period cash flows' },
      { fr: 'Calculer l’écart-type d’un échantillon', en: 'Compute sample standard deviation' },
      { fr: 'Estimer les coefficients d’un GLM Poisson', en: 'Estimate Poisson GLM coefficients' },
      { fr: 'Optimiser la taille d’un lot de stocks', en: 'Optimize inventory batch size' },
    ],
    correctIndex: 0,
    hint: { fr: 'Il n’existe pas de formule fermée générale au-delà du degré 4.', en: 'There is no general closed-form solution for high-degree polynomials.' },
    explanation: { fr: 'Newton-Raphson itère r_{k+1} = r_k − NPV(r_k)/NPV’(r_k) avec une convergence quadratique rapide.', en: 'Newton-Raphson iterates r_{k+1} = r_k − NPV(r_k)/NPV’(r_k) with fast quadratic convergence.' },
    projectId: 'montage-financier',
  },
  {
    id: 'e5',
    difficulty: 'expert',
    topic: { fr: 'Actuariat', en: 'Actuarial' },
    question: { fr: 'Dans la tarification d’assurance, que représente la « prime pure » ?', en: 'In insurance pricing, what does the "pure premium" represent?' },
    options: [
      { fr: 'L’espérance du coût annuel des sinistres (Fréquence × Sévérité moyenne)', en: 'Expected annual claim cost (Frequency × Average Severity)' },
      { fr: 'La prime TTC incluant taxes et frais commerciaux', en: 'Gross premium including taxes and commissions' },
      { fr: 'Le capital réglementaire Solvabilité II', en: 'Solvency II regulatory capital' },
      { fr: 'La franchise contractuelle', en: 'The contractual deductible' },
    ],
    correctIndex: 0,
    hint: { fr: 'E[N] × E[X] sous indépendance fréquence/sévérité.', en: 'E[N] × E[X] under frequency/severity independence.' },
    explanation: { fr: 'La prime pure couvre exactement l’espérance de sinistralité avant chargements de sécurité et de gestion.', en: 'Pure premium covers expected claims before risk loading and expense margins.' },
    projectId: 'tmsa',
  },
  {
    id: 'e6',
    difficulty: 'expert',
    topic: { fr: 'Économie', en: 'Economics' },
    question: { fr: 'Qu’est-ce que l’effet « convexité » sur une obligation à taux fixe ?', en: 'What is the "convexity" effect on a fixed-rate bond?' },
    options: [
      { fr: 'La courbure prix-taux qui amortit la baisse quand les taux montent et amplifie la hausse quand ils baissent', en: 'Price-yield curvature that cushions losses on rate hikes and boosts gains on rate cuts' },
      { fr: 'Le risque de défaut souverain uniquement', en: 'Sovereign default risk alone' },
      { fr: 'La différence entre coupon nominal et inflation', en: 'The spread between coupon and inflation' },
      { fr: 'La corrélation avec le marché actions', en: 'Correlation with equity markets' },
    ],
    correctIndex: 0,
    hint: { fr: 'C’est le terme de second ordre dans le développement de Taylor du prix obligataire.', en: 'It is the second-order Taylor expansion term of bond price.' },
    explanation: { fr: 'Une convexité positive est favorable à l’investisseur obligataire lors de mouvements de taux importants.', en: 'Positive convexity benefits bondholders during large interest-rate moves.' },
    projectId: 'montage-financier',
  },
  {
    id: 'e7',
    difficulty: 'expert',
    topic: { fr: 'Finance', en: 'Finance' },
    question: { fr: 'En finance d’entreprise, comment le Bêta désendetté (β_asset) est-il relié au Bêta des fonds propres (β_equity) selon Hamada ?', en: 'In corporate finance, how does unlevered Beta (β_asset) relate to levered Beta (β_equity) per Hamada?' },
    options: [
      { fr: 'β_equity = β_asset × [1 + (1 − T) × (D / E)]', en: 'β_equity = β_asset × [1 + (1 − T) × (D / E)]' },
      { fr: 'β_equity = β_asset − (D / E)', en: 'β_equity = β_asset − (D / E)' },
      { fr: 'β_equity = β_asset / (1 + T)', en: 'β_equity = β_asset / (1 + T)' },
      { fr: 'β_equity = β_asset × WACC', en: 'β_equity = β_asset × WACC' },
    ],
    correctIndex: 0,
    hint: { fr: 'Le levier financier amplifie le risque systématique des actionnaires, atténué par l’économie d’impôt.', en: 'Financial leverage amplifies equity systematic risk, moderated by the tax shield.' },
    explanation: { fr: 'La formule de Hamada ajuste le bêta opérationnel selon le ratio D/E et le taux d’imposition T.', en: 'Hamada’s equation scales asset beta by the after-tax debt-to-equity ratio.' },
    projectId: 'diagnostic-ocp',
  },
  {
    id: 'e8',
    difficulty: 'expert',
    topic: { fr: 'Contrôle interne', en: 'Internal Control' },
    question: { fr: 'Dans le référentiel COSO, combien de composantes interdépendantes structurent le contrôle interne ?', en: 'In the COSO framework, how many interrelated components structure internal control?' },
    options: [
      { fr: '5 composantes (Environnement, Risques, Activités, Information, Pilotage)', en: '5 components (Control Environment, Risk Assessment, Control Activities, Info & Comm, Monitoring)' },
      { fr: '2 composantes seulement', en: '2 components only' },
      { fr: '9 composantes fiscales', en: '9 tax components' },
      { fr: '12 ratios bancaires', en: '12 banking ratios' },
    ],
    correctIndex: 0,
    hint: { fr: 'C’est le célèbre cube COSO (5 composantes × 3 objectifs).', en: 'The famous COSO cube (5 components × 3 objectives).' },
    explanation: { fr: 'Le cube COSO articule 5 composantes et 17 principes pour fiabiliser opérations, reporting et conformité.', en: 'The COSO cube aligns 5 components and 17 principles across operations, reporting, and compliance.' },
    projectId: 'dri',
  },
];

const TIER_LABELS = ['1 000', '5 000', '15 000', '30 000', '60 000', '125 000', '250 000', '1 000 000 MAD'];

export const FinancialGeniusGame: React.FC<FinancialGeniusGameProps> = ({
  lang,
  settings,
  onExit,
  onComplete,
  onSelectProject,
}) => {
  const [seed, setSeed] = useState<number>(0);
  const questions = useMemo(() => {
    const pool = QUESTION_BANK.filter((q) => q.difficulty === settings.difficulty);
    const copy = [...pool];
    // deterministic-ish shuffle per run
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (Math.floor(Math.random() * (i + 1)) + seed) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 8);
  }, [settings.difficulty, seed]);

  const [index, setIndex] = useState<number>(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [finished, setFinished] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Jokers
  const [used5050, setUsed5050] = useState<boolean>(false);
  const [hiddenOpts, setHiddenOpts] = useState<number[]>([]);
  const [usedHint, setUsedHint] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [usedActuary, setUsedActuary] = useState<boolean>(false);
  const [actuaryPoll, setActuaryPoll] = useState<number[] | null>(null);

  const q = questions[index];

  useEffect(() => {
    if (finished || selected !== null || settings.noTimer) return;
    if (timeLeft <= 0) {
      setSelected(-1);
      playAlert(settings.soundEnabled);
      return;
    }
    const id = window.setInterval(() => setTimeLeft((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => window.clearInterval(id);
  }, [finished, selected, settings.noTimer, settings.soundEnabled, timeLeft]);

  const handleSelect = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    const isRight = optIdx === q.correctIndex;
    if (isRight) {
      setCorrectCount((c) => c + 1);
      playSuccess(settings.soundEnabled);
      triggerHaptic(settings.hapticEnabled, 18);
    } else {
      playAlert(settings.soundEnabled);
      triggerHaptic(settings.hapticEnabled, [25, 25]);
    }
  };

  const handleNext = () => {
    playClick(settings.soundEnabled);
    if (index + 1 >= questions.length) {
      setFinished(true);
      const score = Math.round((correctCount / questions.length) * 100);
      const xp = Math.max(30, correctCount * 20);
      onComplete({ score, xp, won: correctCount >= 5 });
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setHiddenOpts([]);
      setShowHint(false);
      setActuaryPoll(null);
      setTimeLeft(30);
    }
  };

  const use5050 = () => {
    if (used5050 || selected !== null) return;
    playClick(settings.soundEnabled);
    const wrongs = [0, 1, 2, 3].filter((i) => i !== q.correctIndex);
    setHiddenOpts(wrongs.slice(0, 2));
    setUsed5050(true);
  };

  const useAnalyticalHint = () => {
    if (usedHint || selected !== null) return;
    playClick(settings.soundEnabled);
    setShowHint(true);
    setUsedHint(true);
  };

  const useActuaryOpinion = () => {
    if (usedActuary || selected !== null) return;
    playClick(settings.soundEnabled);
    const poll = [10, 10, 10, 10];
    poll[q.correctIndex] = 70;
    setActuaryPoll(poll);
    setUsedActuary(true);
  };

  const restart = () => {
    setSeed((s) => s + 1);
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setTimeLeft(30);
    setFinished(false);
    setUsed5050(false);
    setHiddenOpts([]);
    setUsedHint(false);
    setShowHint(false);
    setUsedActuary(false);
    setActuaryPoll(null);
    setCopied(false);
  };

  const copySummary = () => {
    const txt =
      lang === 'fr'
        ? `J’ai obtenu ${correctCount}/${questions.length} (Palier ${TIER_LABELS[Math.max(0, correctCount - 1)]}) dans "Who Wants to Be a Financial Genius?" (Mode ${settings.difficulty.toUpperCase()}) sur le portfolio de Douae Rahmani !`
        : `I scored ${correctCount}/${questions.length} (Tier ${TIER_LABELS[Math.max(0, correctCount - 1)]}) in "Who Wants to Be a Financial Genius?" (${settings.difficulty.toUpperCase()} mode) on Douae Rahmani's portfolio!`;
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (finished) {
    const tierReached = correctCount > 0 ? TIER_LABELS[correctCount - 1] : '0 MAD';
    return (
      <div className="rounded-3xl border border-violet-500/35 bg-slate-950 text-white p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full text-xs font-mono border border-violet-500/40 bg-violet-500/15 text-violet-300">
            WHO WANTS TO BE A FINANCIAL GENIUS?
          </span>
          <button type="button" onClick={onExit} className="text-xs font-mono text-slate-400 hover:text-white">
            {lang === 'fr' ? 'Retour à l’Arcade' : 'Back to Arcade'}
          </button>
        </div>

        <div className="text-center max-w-xl mx-auto space-y-3">
          <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
          <h3 className="text-3xl font-display font-bold">
            {correctCount}/{questions.length} · {tierReached}
          </h3>
          <p className="text-sm text-slate-300">
            {lang === 'fr'
              ? 'Score ludique & pédagogique (capital fictif). Découvrez les projets réels de Douae qui mobilisent ces concepts :'
              : 'Playful pedagogical score (fictional prize ladder). Explore Douae’s real projects applying these concepts:'}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={copySummary}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 text-slate-950 font-semibold text-xs transition"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (lang === 'fr' ? 'Résumé copié !' : 'Summary Copied!') : lang === 'fr' ? 'Partager mon résultat' : 'Share My Result'}</span>
            </button>
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold hover:border-violet-400"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'fr' ? 'Nouvelle partie' : 'Play Again'}</span>
            </button>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-3">
            {[
              { id: 'tmsa', label: 'TMSA Tanger Med' },
              { id: 'ipo-cash-plus', label: 'IPO Cash Plus' },
              { id: 'montage-financier', label: 'Montage Financier' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProject(p.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-cyan-300 hover:border-cyan-400"
              >
                <Sparkles className="w-3 h-3" />
                <span>{p.label}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-violet-500/30 bg-slate-950 text-white p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onExit} className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-violet-400">
              FINANCIAL GENIUS · {settings.difficulty.toUpperCase()} · Q{index + 1}/{questions.length}
            </div>
            <div className="text-sm font-semibold">{q.topic[lang]}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="genius-joker-5050"
            disabled={used5050 || selected !== null}
            onClick={use5050}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-violet-500/40 bg-violet-500/10 text-violet-200 text-xs font-mono disabled:opacity-35 hover:bg-violet-500/20"
          >
            <Percent className="w-3 h-3" />
            <span>50:50</span>
          </button>
          <button
            type="button"
            data-testid="genius-joker-hint"
            disabled={usedHint || selected !== null}
            onClick={useAnalyticalHint}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-200 text-xs font-mono disabled:opacity-35 hover:bg-amber-500/20"
          >
            <Lightbulb className="w-3 h-3" />
            <span>{lang === 'fr' ? 'Indice' : 'Hint'}</span>
          </button>
          <button
            type="button"
            data-testid="genius-joker-actuary"
            disabled={usedActuary || selected !== null}
            onClick={useActuaryOpinion}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-200 text-xs font-mono disabled:opacity-35 hover:bg-cyan-500/20"
          >
            <Users className="w-3 h-3" />
            <span>{lang === 'fr' ? 'Actuaire' : 'Actuary'}</span>
          </button>
          <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 font-mono text-xs text-cyan-300">
            <Clock className="w-3.5 h-3.5" />
            <span>{settings.noTimer ? '∞' : `${timeLeft}s`}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-9 space-y-4">
          <div className="p-5 rounded-2xl border border-violet-500/25 bg-slate-900/70">
            <h3 className="text-lg sm:text-xl font-display font-bold leading-snug">{q.question[lang]}</h3>
          </div>

          {showHint && (
            <div className="px-4 py-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-200 text-xs flex items-center gap-2">
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>{q.hint[lang]}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, idx) => {
              if (hiddenOpts.includes(idx)) {
                return (
                  <div key={idx} className="p-4 rounded-xl border border-slate-800/60 bg-slate-900/25 text-xs text-slate-600 line-through">
                    {String.fromCharCode(65 + idx)}. —
                  </div>
                );
              }
              const isChosen = selected === idx;
              const isCorrect = idx === q.correctIndex;
              let cls = 'border-slate-800 bg-slate-900/70 hover:border-violet-400 text-slate-200';
              if (selected !== null) {
                if (isCorrect) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                else if (isChosen) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                else cls = 'border-slate-800 bg-slate-900/40 text-slate-500';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`genius-opt-${idx}`}
                  disabled={selected !== null}
                  onClick={() => handleSelect(idx)}
                  className={`p-4 rounded-xl border text-left text-xs sm:text-sm transition space-y-1.5 ${cls}`}
                >
                  <div className="flex items-start gap-2">
                    <span className="font-mono font-bold text-violet-400">{String.fromCharCode(65 + idx)}.</span>
                    <span>{opt[lang]}</span>
                  </div>
                  {actuaryPoll && (
                    <div className="flex items-center gap-2 pt-1">
                      <div className="h-1.5 flex-1 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-cyan-400" style={{ width: `${actuaryPoll[idx]}%` }} />
                      </div>
                      <span className="text-[10px] font-mono text-cyan-300">{actuaryPoll[idx]}%</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div
              data-testid="genius-explanation"
              className="p-4 rounded-2xl border border-cyan-500/35 bg-cyan-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="text-xs text-slate-200 leading-relaxed">
                <strong className="text-cyan-300 block mb-0.5">
                  {selected === q.correctIndex
                    ? lang === 'fr'
                      ? 'Excellente réponse !'
                      : 'Spot on!'
                    : lang === 'fr'
                    ? 'Explication pédagogique :'
                    : 'Pedagogical Explanation:'}
                </strong>
                {q.explanation[lang]}
              </div>
              <button
                type="button"
                data-testid="genius-next-btn"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 text-slate-950 font-semibold text-xs shrink-0 transition"
              >
                <span>{index + 1 >= questions.length ? (lang === 'fr' ? 'Voir mon résultat' : 'See Result') : lang === 'fr' ? 'Question suivante' : 'Next Question'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Prize Ladder */}
        <div className="lg:col-span-3 p-3.5 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-1.5">
          <div className="text-[10px] font-mono uppercase text-violet-300 mb-2">
            {lang === 'fr' ? 'Échelle pédagogique' : 'Pedagogical Ladder'}
          </div>
          {[...TIER_LABELS].reverse().map((tier, revIdx) => {
            const stepIdx = TIER_LABELS.length - 1 - revIdx;
            const active = stepIdx === index;
            const done = stepIdx < correctCount;
            return (
              <div
                key={tier}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono flex items-center justify-between ${
                  active
                    ? 'bg-violet-500/25 border border-violet-400 text-white font-bold'
                    : done
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'text-slate-500'
                }`}
              >
                <span>#{stepIdx + 1}</span>
                <span>{tier}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FinancialGeniusGame;
