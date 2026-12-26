(function () {
  "use strict";
  var I18N = {
  "fr": {
    "nav.lab": "Lab Quantitatif",
    "nav.experience": "Parcours",
    "nav.projects": "Projets",
    "nav.distinctions": "Distinctions",
    "nav.skills": "Compétences",
    "nav.contact": "Contact",
    "nav.cta": "PFE · Fév. 2027",
    "hero.status": "Ouverte au stage PFE · Février 2027 (4 mois)",
    "hero.headlinePrefix": "Je conçois des modèles financiers et actuariels qui",
    "hero.bio": "Élève-ingénieure en 5e année de Génie Financier (option Actuariat & Finance) à l’EMSI Tanger. Formée aux mathématiques actuarielles, à l’assurance vie & non-vie, à la gestion des risques et au diagnostic financier, j’allie rigueur quantitative (Python, R, Excel, SPSS) et vision métier pour éclairer la décision.",
    "hero.ctaLab": "Explorer le Lab Quantitatif ↓",
    "hero.ctaEmail": "Me contacter",
    "strip.todayLabel": "Aujourd’hui",
    "strip.todayValue": "5e année Génie Financier · Recherche PFE (Fév. 2027)",
    "strip.beforeLabel": "Avant",
    "strip.beforeValue": "Tanger Med (TMSA) · DRI Tanger · STM",
    "strip.eduLabel": "Formation",
    "strip.eduValue": "Cycle Ingénieur Actuariat & Finance, EMSI ’27",
    "strip.specLabel": "Spécialités",
    "strip.specValue": "Actuariat · Risques · Valorisation · Python / R",
    "lab.eyebrow": "01 · LABORATOIRE INTERACTIF",
    "lab.title": "Finance & Actuariat en direct",
    "lab.subtitle": "Quatre modèles exécutés en temps réel dans votre navigateur — tarification GLM, pricing d’options, risque de queue et financement d’infrastructure.",
    "lab.badge": "SIMULATION",
    "lab.disclaimer": "Données simulées à titre illustratif — ces simulateurs démontrent des méthodologies actuarielles et financières et ne reflètent aucune donnée confidentielle d’entreprise.",
    "lab.simTag": "Données simulées · illustratif",
    "lab.tabs.glm": "Tarification GLM Non-Vie",
    "lab.tabs.bs": "Black-Scholes & Monte Carlo",
    "lab.tabs.var": "Risque · VaR & CVaR",
    "lab.tabs.infra": "Infrastructure · VAN / TRI / DSCR",
    "glm.title": "Tarification Auto · Modèle GLM (Fréquence × Coût)",
    "glm.desc": "Modèle multiplicatif Poisson (fréquence) × Gamma (sévérité). Ajustez le profil de risque pour observer l’impact immédiat sur la prime pure.",
    "glm.bm": "Coefficient Bonus-Malus (CRM)",
    "glm.age": "Âge du conducteur",
    "glm.power": "Puissance fiscale",
    "glm.kpiFreq": "Fréquence (λ)",
    "glm.kpiSev": "Coût moyen (μ)",
    "glm.kpiPure": "Prime pure",
    "glm.kpiComm": "Prime commerciale (+22%)",
    "glm.chartTitle": "Courbe de prime pure par tranche d’âge (MAD)",
    "bs.title": "Pricing d’Options · Black-Scholes & Monte Carlo",
    "bs.desc": "Valorisation analytique Call/Put européen (r = 3,5 %), calcul des Grecs et trajectoires simulées par mouvement brownien géométrique (GBM).",
    "bs.spot": "Cours Spot (S₀)",
    "bs.strike": "Prix d’exercice Strike (K)",
    "bs.vol": "Volatilité (σ)",
    "bs.mat": "Maturité (T)",
    "bs.chartTitle": "Trajectoires GBM simulées (24 chemins + Strike K)",
    "bs.resim": "Resimuler",
    "var.title": "Gestion des Risques · VaR & CVaR (Expected Shortfall)",
    "var.desc": "Quantification du risque de perte extrême sur un portefeuille financier selon le niveau de confiance (95 % ou 99 %) et la volatilité annuelle.",
    "var.conf": "Niveau de confiance",
    "var.vol": "Volatilité annuelle du portefeuille",
    "var.port": "Valeur du portefeuille",
    "var.kpiVar1d": "VaR 1 jour",
    "var.kpiCvar1d": "CVaR / ES 1 jour",
    "var.kpiVar10d": "VaR 10 jours (Bâle)",
    "var.kpiRatio": "Ratio CVaR / VaR",
    "var.chartTitle": "Distribution des rendements journaliers & queue de risque",
    "infra.title": "Financement d’Infrastructures · Sensibilité VAN / TRI & DSCR",
    "infra.desc": "Modèle illustratif de financement de projet sur 10 ans (CAPEX 100 MMAD) : testez le levier dette/fonds propres et le WACC sur la rentabilité et la couverture de dette.",
    "infra.debt": "Part de dette (Levier)",
    "infra.wacc": "Taux d’actualisation (WACC)",
    "infra.growth": "Croissance annuelle EBITDA",
    "infra.kpiNpv": "VAN Projet (NPV)",
    "infra.kpiIrr": "TRI Projet (IRR)",
    "infra.kpiDscr": "DSCR Minimum",
    "infra.kpiStatus": "Couverture dette",
    "infra.chartTitle": "Cash-Flow disponible (CFADS) vs Service de la dette (10 ans)",
    "exp.eyebrow": "02 · PARCOURS",
    "exp.title": "Expériences & Formation",
    "exp.subtitle": "Trois stages complémentaires en analyse financière & actuarielle, fiscalité et comptabilité, adossés à un cycle ingénieur en Génie Financier.",
    "exp.stagesTitle": "Stages professionnels",
    "exp.tmsaDate": "Juillet – Août 2026",
    "exp.tmsaRole": "Analyse Financière et Actuarielle",
    "exp.tmsa1": "Analysé les états financiers et les ratios de performance ; assuré le suivi budgétaire et l’analyse des écarts.",
    "exp.tmsa2": "Développé des modèles quantitatifs et actuariels sous Python (projections, évaluation des risques financiers).",
    "exp.tmsa3": "Conçu des tableaux de bord et des reportings sous Excel (TCD, indicateurs clés de performance).",
    "exp.driDate": "Juillet 2025",
    "exp.driRole": "Fiscalité",
    "exp.driOrg": "Direction Régionale des Impôts (DRI)",
    "exp.dri1": "Analysé et contrôlé les données fiscales à l’aide des applications SIMPL et SIT.",
    "exp.dri2": "Vérifié les déclarations d’IS, de TVA et d’IR et détecté les incohérences.",
    "exp.dri3": "Contribué au contrôle sur pièces : examen des justificatifs, préparation des dossiers et mise à jour des données contribuables.",
    "exp.stmDate": "Septembre 2024",
    "exp.stmRole": "Comptabilité Générale",
    "exp.stm1": "Saisi et traité les opérations de comptabilité générale sous Sage.",
    "exp.stm2": "Préparé les déclarations fiscales mensuelles et édité les états fiscaux.",
    "exp.eduTitle": "Formation académique",
    "exp.edu1Role": "Cycle Ingénieur en Génie Financier · Option Actuariat & Finance",
    "exp.edu1Desc": "5e année (5AF). Spécialisation en mathématiques actuarielles, assurance vie & non-vie, modèles linéaires généralisés (GLM), pricing d’options, finance internationale et gestion des risques financiers.",
    "exp.edu2Role": "Cycle Préparatoire Intégré",
    "exp.edu2Desc": "Fondamentaux en mathématiques appliquées, probabilités, statistiques, algorithmique et bases de l’économie & de la gestion.",
    "exp.edu3Role": "Baccalauréat Sciences Physiques",
    "proj.eyebrow": "03 · PROJETS ACADÉMIQUES",
    "proj.title": "Études de cas & Modélisation",
    "proj.subtitle": "Travaux menés à l’EMSI Tanger en ingénierie financière, économétrie de marché et diagnostic d’entreprises cotées marocaines.",
    "proj.p1Tag": "Ingénierie Financière",
    "proj.p1Date": "Depuis sept. 2026",
    "proj.p1Title": "Montage financier d’un projet d’investissement",
    "proj.p1Desc": "Évaluation des besoins de financement, comparaison et structuration des sources (fonds propres, dette bancaire, crédit-bail), élaboration du plan de financement, tableaux d’amortissement et analyse VAN / TRI et capacité de remboursement.",
    "proj.p2Tag": "Finance de Marché",
    "proj.p2Date": "Nov. 2025 – Janv. 2026",
    "proj.p2Title": "Étude d’événement : impact de l’IPO de Cash Plus",
    "proj.p2Desc": "Analyse de l’impact de l’introduction en bourse de Cash Plus sur 12 institutions financières cotées : estimation des rendements anormaux (AR, CAR, CAAR) via le CAPM et tests de significativité (Patell, Kolari-Pynnönen) ; réaction modérée à court terme, sans impact significatif à moyen terme.",
    "proj.p3Tag": "Diagnostic Financier",
    "proj.p3Date": "Fév. – Juin 2025",
    "proj.p3Title": "Diagnostic financier complet du groupe OCP",
    "proj.p3Desc": "Analyse approfondie de la structure financière, de la rentabilité, de la trésorerie et du besoin en fonds de roulement (BFR) ; élaboration d’un plan de financement et d’un budget prévisionnel.",
    "proj.p4Tag": "Stratégie & Business Plan",
    "proj.p4Date": "Fév. – Juin 2026",
    "proj.p4Title": "Entrepreneuriat — Création d’entreprise",
    "proj.p4Desc": "Structuration complète d’un projet de création d’entreprise : étude de marché, business model, business plan et prévisions financières pluriannuelles.",
    "proj.p5Tag": "Analyse Financière",
    "proj.p5Date": "Fév. – Juin 2024",
    "proj.p5Title": "Analyse financière du groupe Akdital",
    "proj.p5Desc": "Étude des états financiers, calcul et interprétation des ratios clés, évaluation de la performance opérationnelle et du positionnement concurrentiel dans le secteur privé de la santé au Maroc.",
    "dist.eyebrow": "04 · DISTINCTIONS & CERTIFICATIONS",
    "dist.title": "Reconnaissance, Formations & Engagements",
    "dist.a1Badge": "DISTINCTION · NOV. 2026",
    "dist.a1Title": "3e place — Olympiades du Forum Assur’Carrière 2026",
    "dist.a1Desc": "Classée parmi les lauréats des Olympiades organisées par la Fédération Marocaine de l’Assurance (FMA) à Casablanca, prix remis par Atlantic Re.",
    "dist.a2Badge": "EXPOSITION INTERNATIONALE · NOV. 2026",
    "dist.a2Title": "18e Forum International MEDays — Tanger",
    "dist.a2Desc": "Participation à la 18e édition du Forum International MEDays à Tanger (25–28 novembre 2026), espace de dialogue économique, géopolitique et financier international.",
    "dist.certsTitle": "Certifications vérifiées",
    "dist.certOfppt": "Certificat de formation qualifiante : Accueil professionnel, Interculturalité et Leadership citoyen",
    "dist.engTitle": "Leadership & Engagements",
    "dist.e1": "<strong>Ambassadrice</strong> — Centre de Carrière EMSI Tanger (depuis oct. 2024)",
    "dist.e2": "<strong>Responsable financière</strong> — Bureau des Étudiants (BDE) EMSI Tanger (depuis oct. 2023)",
    "dist.e3": "<strong>Bénévole Impact social</strong> — Lions Club Tanger EMSI (depuis oct. 2024)",
    "dist.e4": "<strong>Superviseure des opérations les jours de match</strong> — Ittihad Riadi de Tanger (IRT) (depuis fév. 2026)",
    "dist.e5": "<strong>Bénévole Cérémonies officielles</strong> — Confédération Africaine de Football (CAF), CAN 2025 (déc. 2025 – janv. 2026)",
    "skills.eyebrow": "05 · COMPÉTENCES",
    "skills.title": "Matrice Technique & Langues",
    "skills.s1Title": "Finance d’entreprise",
    "skills.s2Title": "Actuariat & Gestion des risques",
    "skills.s3Title": "Contrôle, Comptabilité & Fiscalité",
    "skills.s4Title": "Data & Outils",
    "skills.c1": "Diagnostic financier",
    "skills.c2": "Modélisation financière",
    "skills.c3": "Montage & Ingénierie financière",
    "skills.c4": "Finance internationale",
    "skills.c5": "Mathématiques actuarielles",
    "skills.c6": "Assurance Vie & Non-Vie",
    "skills.c7": "Analyse des données discrètes",
    "skills.c8": "Gestion des risques financiers",
    "skills.c9": "Réglementation banques & assurances",
    "skills.c10": "Budgets & Analyse des écarts",
    "skills.c11": "Comptabilité analytique",
    "skills.c12": "Tableaux de bord & Audit processus",
    "skills.c13": "Fiscalité marocaine (IS, TVA, IR)",
    "skills.c14": "Excel avancé (TCD, modélisation)",
    "skills.ar": "Arabe",
    "skills.arLevel": "Langue maternelle",
    "skills.fr": "Français",
    "skills.frLevel": "Avancé · C1",
    "skills.en": "Anglais",
    "skills.enLevel": "Avancé · C1",
    "contact.eyebrow": "06 · CONTACT",
    "contact.title": "Échangeons autour d’un stage PFE",
    "contact.desc": "Disponible à partir du 1er février 2027 pour un stage de fin d’études de 4 mois en actuariat, finance d’entreprise, analyse quantitative ou gestion des risques.",
    "contact.copy": "Copier",
    "contact.copied": "Copié ✓",
    "contact.phoneLabel": "Téléphone",
    "contact.locLabel": "Localisation",
    "contact.locVal": "Tanger, Maroc",
    "contact.linksLabel": "Profils",
    "footer.note": "Génie Financier · Actuariat & Finance · EMSI Tanger"
  },
  "en": {
    "nav.lab": "Quant Lab",
    "nav.experience": "Experience",
    "nav.projects": "Projects",
    "nav.distinctions": "Awards",
    "nav.skills": "Skills",
    "nav.contact": "Contact",
    "nav.cta": "PFE · Feb 2027",
    "hero.status": "Open to 4-month PFE Internship · February 2027",
    "hero.headlinePrefix": "I build financial & actuarial models that",
    "hero.bio": "5th-year Financial Engineering student (Actuarial Science & Finance track) at EMSI Tangier. Trained in actuarial mathematics, life & non-life insurance, risk management, and corporate financial analysis, I combine quantitative rigor (Python, R, Excel, SPSS) with business judgment to turn data into clear decisions.",
    "hero.ctaLab": "Explore the Quant Lab ↓",
    "hero.ctaEmail": "Get in touch",
    "strip.todayLabel": "Today",
    "strip.todayValue": "5th-year Financial Engineering · Seeking PFE (Feb 2027)",
    "strip.beforeLabel": "Previously",
    "strip.beforeValue": "Tanger Med (TMSA) · DRI Tangier · STM",
    "strip.eduLabel": "Education",
    "strip.eduValue": "Engineering Degree, Actuarial & Finance, EMSI ’27",
    "strip.specLabel": "Specialties",
    "strip.specValue": "Actuarial · Risk · Valuation · Python / R",
    "lab.eyebrow": "01 · INTERACTIVE LAB",
    "lab.title": "Live Finance & Actuarial Models",
    "lab.subtitle": "Four real-time browser-computed simulators — non-life GLM pricing, Black-Scholes & Monte Carlo options, tail risk (VaR/CVaR), and infrastructure project finance.",
    "lab.badge": "SIMULATION",
    "lab.disclaimer": "Simulated illustrative data — these interactive models demonstrate actuarial and financial methodologies and do not represent confidential company figures.",
    "lab.simTag": "Simulated · illustrative data",
    "lab.tabs.glm": "Non-Life GLM Pricing",
    "lab.tabs.bs": "Black-Scholes & Monte Carlo",
    "lab.tabs.var": "Risk · VaR & CVaR",
    "lab.tabs.infra": "Infrastructure · NPV / IRR / DSCR",
    "glm.title": "Motor Pricing · GLM Model (Frequency × Severity)",
    "glm.desc": "Multiplicative Poisson (frequency) × Gamma (severity) structure. Adjust the risk profile to see the real-time pure premium impact.",
    "glm.bm": "Bonus-Malus Coefficient (CRM)",
    "glm.age": "Driver Age",
    "glm.power": "Fiscal Horsepower",
    "glm.kpiFreq": "Frequency (λ)",
    "glm.kpiSev": "Avg Severity (μ)",
    "glm.kpiPure": "Pure Premium",
    "glm.kpiComm": "Commercial Premium (+22%)",
    "glm.chartTitle": "Pure premium curve by driver age band (MAD)",
    "bs.title": "Option Pricing · Black-Scholes & Monte Carlo",
    "bs.desc": "Analytical European Call/Put pricing (r = 3.5%), live Greeks, and simulated Geometric Brownian Motion (GBM) sample paths.",
    "bs.spot": "Spot Price (S₀)",
    "bs.strike": "Strike Price (K)",
    "bs.vol": "Volatility (σ)",
    "bs.mat": "Maturity (T)",
    "bs.chartTitle": "Simulated GBM paths (24 trajectories + Strike K)",
    "bs.resim": "Resimulate",
    "var.title": "Risk Management · VaR & CVaR (Expected Shortfall)",
    "var.desc": "Parametric tail-loss estimation for a financial portfolio across 95% or 99% confidence levels and annualized volatility.",
    "var.conf": "Confidence Level",
    "var.vol": "Annual Portfolio Volatility",
    "var.port": "Portfolio Value",
    "var.kpiVar1d": "1-Day VaR",
    "var.kpiCvar1d": "1-Day CVaR / ES",
    "var.kpiVar10d": "10-Day VaR (Basel)",
    "var.kpiRatio": "CVaR / VaR Ratio",
    "var.chartTitle": "Daily return distribution & shaded tail risk",
    "infra.title": "Infrastructure Finance · NPV / IRR & DSCR Sensitivity",
    "infra.desc": "Illustrative 10-year project finance model (100 MMAD CAPEX): stress-test Debt/Equity leverage and WACC against returns and debt coverage.",
    "infra.debt": "Debt Share (Leverage)",
    "infra.wacc": "Discount Rate (WACC)",
    "infra.growth": "Annual EBITDA Growth",
    "infra.kpiNpv": "Project NPV",
    "infra.kpiIrr": "Project IRR",
    "infra.kpiDscr": "Minimum DSCR",
    "infra.kpiStatus": "Debt Coverage",
    "infra.chartTitle": "Cash Flow Available for Debt Service (CFADS) vs Debt Service (10Y)",
    "exp.eyebrow": "02 · EXPERIENCE & EDUCATION",
    "exp.title": "Track Record & Academics",
    "exp.subtitle": "Three complementary internships across financial & actuarial analysis, taxation, and accounting, grounded in a Financial Engineering degree.",
    "exp.stagesTitle": "Internships",
    "exp.tmsaDate": "July – August 2026",
    "exp.tmsaRole": "Financial & Actuarial Analysis",
    "exp.tmsa1": "Analyzed financial statements and performance ratios; handled budget tracking and variance analysis.",
    "exp.tmsa2": "Built quantitative and actuarial models in Python (financial projections and risk evaluation).",
    "exp.tmsa3": "Designed KPI dashboards and executive reporting templates in Excel (Pivot Tables, KPIs).",
    "exp.driDate": "July 2025",
    "exp.driRole": "Taxation",
    "exp.driOrg": "Regional Tax Directorate (DRI)",
    "exp.dri1": "Analyzed and audited tax data using the SIMPL and SIT platforms.",
    "exp.dri2": "Reviewed corporate tax (IS), VAT (TVA), and income tax (IR) filings to detect discrepancies.",
    "exp.dri3": "Supported desk audits: verified supporting documents, prepared files, and updated taxpayer records.",
    "exp.stmDate": "September 2024",
    "exp.stmRole": "General Accounting",
    "exp.stm1": "Recorded and processed general accounting entries in Sage.",
    "exp.stm2": "Prepared monthly tax filings and generated statutory fiscal statements.",
    "exp.eduTitle": "Education",
    "exp.edu1Role": "Engineering Degree in Financial Engineering · Actuarial & Finance Track",
    "exp.edu1Desc": "5th year (5AF). Focus on actuarial mathematics, life & non-life insurance, Generalized Linear Models (GLM), option pricing, international finance, and financial risk management.",
    "exp.edu2Role": "Integrated Preparatory Cycle",
    "exp.edu2Desc": "Core training in applied mathematics, probability, statistics, algorithms, and foundations of economics & management.",
    "exp.edu3Role": "Baccalaureate in Physical Sciences",
    "proj.eyebrow": "03 · ACADEMIC PROJECTS",
    "proj.title": "Case Studies & Financial Modeling",
    "proj.subtitle": "Applied research and modeling at EMSI Tangier covering corporate finance, market econometrics, and listed Moroccan corporates.",
    "proj.p1Tag": "Financial Structuring",
    "proj.p1Date": "Since Sept 2026",
    "proj.p1Title": "Investment Project Financial Structuring",
    "proj.p1Desc": "Assessed funding needs, compared and structured capital sources (equity, bank debt, leasing), built financing plans and amortization schedules, and evaluated NPV/IRR and repayment capacity.",
    "proj.p2Tag": "Capital Markets",
    "proj.p2Date": "Nov 2025 – Jan 2026",
    "proj.p2Title": "Event Study: Impact of the Cash Plus IPO",
    "proj.p2Desc": "Analyzed the impact of the Cash Plus IPO across 12 listed financial institutions: estimated abnormal returns (AR, CAR, CAAR) via CAPM and tested significance (Patell, Kolari-Pynnönen); modest short-term reaction with no significant medium-term effect.",
    "proj.p3Tag": "Financial Diagnosis",
    "proj.p3Date": "Feb – June 2025",
    "proj.p3Title": "Comprehensive Financial Diagnosis of OCP Group",
    "proj.p3Desc": "Analyzed capital structure, profitability, cash position, and working capital (BFR); developed a financing plan and forecast budget.",
    "proj.p4Tag": "Strategy & Business Plan",
    "proj.p4Date": "Feb – June 2026",
    "proj.p4Title": "Entrepreneurship — Venture Creation",
    "proj.p4Desc": "Structured a new business venture from scratch: market research, business model, business plan, and multi-year financial projections.",
    "proj.p5Tag": "Financial Analysis",
    "proj.p5Date": "Feb – June 2024",
    "proj.p5Title": "Financial Analysis of Akdital Group",
    "proj.p5Desc": "Reviewed financial statements, computed and interpreted key ratios, and evaluated operational performance and competitive positioning.",
    "dist.eyebrow": "04 · AWARDS & CERTIFICATIONS",
    "dist.title": "Distinctions, Credentials & Leadership",
    "dist.a1Badge": "AWARD · NOV 2026",
    "dist.a1Title": "3rd Place — Forum Assur’Carrière 2026 Olympiads",
    "dist.a1Desc": "Ranked among top winners at the Olympiads organized by the Moroccan Insurance Federation (FMA) in Casablanca, award presented by Atlantic Re.",
    "dist.a2Badge": "INTERNATIONAL FORUM · NOV 2026",
    "dist.a2Title": "18th MEDays International Forum — Tangier",
    "dist.a2Desc": "Participated in the 18th edition of the MEDays International Forum in Tangier (Nov 25–28, 2026), engaging with international economic and financial discussions.",
    "dist.certsTitle": "Verified Certifications",
    "dist.certOfppt": "Qualifying Certificate: Professional Hospitality, Interculturality & Civic Leadership",
    "dist.engTitle": "Leadership & Community",
    "dist.e1": "<strong>Ambassador</strong> — EMSI Tangier Career Center (since Oct 2024)",
    "dist.e2": "<strong>Finance Officer</strong> — EMSI Tangier Student Union (BDE) (since Oct 2023)",
    "dist.e3": "<strong>Social Impact Volunteer</strong> — Lions Club Tangier EMSI (since Oct 2024)",
    "dist.e4": "<strong>Match-Day Operations Supervisor</strong> — Ittihad Riadi de Tanger (IRT) (since Feb 2026)",
    "dist.e5": "<strong>Official Ceremonies Volunteer</strong> — Confederation of African Football (CAF), AFCON 2025 (Dec 2025 – Jan 2026)",
    "skills.eyebrow": "05 · SKILLS",
    "skills.title": "Technical Matrix & Languages",
    "skills.s1Title": "Corporate Finance",
    "skills.s2Title": "Actuarial Science & Risk Management",
    "skills.s3Title": "Controlling, Accounting & Tax",
    "skills.s4Title": "Data & Tools",
    "skills.c1": "Financial diagnosis",
    "skills.c2": "Financial modeling",
    "skills.c3": "Financial structuring & engineering",
    "skills.c4": "International finance",
    "skills.c5": "Actuarial mathematics",
    "skills.c6": "Life & Non-Life insurance",
    "skills.c7": "Discrete data analysis",
    "skills.c8": "Financial risk management",
    "skills.c9": "Banking & insurance regulation",
    "skills.c10": "Budgeting & variance analysis",
    "skills.c11": "Cost accounting",
    "skills.c12": "Dashboards & process audit",
    "skills.c13": "Moroccan tax (IS, TVA, IR)",
    "skills.c14": "Advanced Excel (Pivot Tables, modeling)",
    "skills.ar": "Arabic",
    "skills.arLevel": "Native",
    "skills.fr": "French",
    "skills.frLevel": "Advanced · C1",
    "skills.en": "English",
    "skills.enLevel": "Advanced · C1",
    "contact.eyebrow": "06 · CONTACT",
    "contact.title": "Let’s discuss a 2027 PFE Internship",
    "contact.desc": "Available from February 1, 2027 for a 4-month final-year internship in actuarial science, corporate finance, quantitative analysis, or risk management.",
    "contact.copy": "Copy",
    "contact.copied": "Copied ✓",
    "contact.phoneLabel": "Phone",
    "contact.locLabel": "Location",
    "contact.locVal": "Tangier, Morocco",
    "contact.linksLabel": "Profiles",
    "footer.note": "Financial Engineering · Actuarial & Finance · EMSI Tangier"
  }
};
  var PHRASES = { fr: ["quantifient le risque.", "tarifient l’incertitude.", "éclairent la décision.", "structurent la valeur."], en: ["quantify risk.", "price uncertainty.", "clarify decisions.", "structure value."] };
  var currentLang = "fr";
  var phraseIdx = 0;
  var bsSeed = 42;
  var varConf = 95;

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    var dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) {
        if (dict[key].indexOf("<strong>") !== -1) el.innerHTML = dict[key];
        else el.textContent = dict[key];
      }
    });
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      var active = btn.dataset.lang === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    var rot = document.getElementById("rotating-phrase");
    if (rot) rot.textContent = PHRASES[currentLang][phraseIdx % PHRASES[currentLang].length];
    updateGLM();
    updateBS();
    updateVaR();
    updateInfra();
  }

  setInterval(function () {
    phraseIdx = (phraseIdx + 1) % PHRASES[currentLang].length;
    var rot = document.getElementById("rotating-phrase");
    if (rot) {
      rot.style.opacity = "0";
      setTimeout(function () {
        rot.textContent = PHRASES[currentLang][phraseIdx];
        rot.style.opacity = "1";
      }, 180);
    }
  }, 3000);

  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { applyLanguage(btn.dataset.lang); });
  });

  document.querySelectorAll(".lab-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.dataset.tab;
      document.querySelectorAll(".lab-tab").forEach(function (t) {
        var isAct = t === tab;
        t.classList.toggle("active", isAct);
        t.setAttribute("aria-selected", String(isAct));
      });
      document.querySelectorAll(".lab-panel").forEach(function (p) {
        p.classList.toggle("active", p.id === "panel-" + target);
      });
    });
  });

  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText("rahmanidouae2005@gmail.com").catch(function () {});
      }
      copyBtn.textContent = I18N[currentLang]["contact.copied"];
      setTimeout(function () {
        copyBtn.textContent = I18N[currentLang]["contact.copy"];
      }, 1800);
    });
  }

  function normCdf(x) {
    var t = 1 / (1 + 0.2316419 * Math.abs(x));
    var d = 0.3989422804 * Math.exp((-x * x) / 2);
    var p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x > 0 ? 1 - p : p;
  }

  function normPdf(x) {
    return 0.3989422804 * Math.exp(-0.5 * x * x);
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function fmtInt(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function glmMetrics(bm, age, power) {
    var ageRel = age < 25 ? 1.55 - (age - 19) * 0.06 : age <= 55 ? 1.0 - (age - 35) * 0.004 : 0.92 + (age - 55) * 0.015;
    var freq = Math.min(0.28, 0.065 * bm * ageRel * (1 + (power - 6) * 0.035));
    var sev = 11500 * (1 + (power - 5) * 0.075) * (age < 24 ? 1.12 : 1.0);
    var pure = freq * sev;
    return { freq: freq, sev: sev, pure: pure, comm: pure * 1.22 };
  }

  function updateGLM() {
    var bm = parseFloat(document.getElementById("glm-bm").value);
    var age = parseInt(document.getElementById("glm-age").value, 10);
    var power = parseInt(document.getElementById("glm-power").value, 10);
    document.getElementById("glm-bm-val").textContent = bm.toFixed(2);
    document.getElementById("glm-age-val").textContent = age + (currentLang === "fr" ? " ans" : " yrs");
    document.getElementById("glm-power-val").textContent = power + " CV";
    var m = glmMetrics(bm, age, power);
    document.getElementById("glm-out-freq").textContent = (m.freq * 100).toFixed(1) + "%";
    document.getElementById("glm-out-sev").textContent = fmtInt(m.sev) + " MAD";
    document.getElementById("glm-out-pure").textContent = fmtInt(m.pure) + " MAD";
    document.getElementById("glm-out-comm").textContent = fmtInt(m.comm) + " MAD";
    var ages = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70];
    var vals = ages.map(function (a) { return glmMetrics(bm, a, power).pure; });
    var maxV = Math.max.apply(null, vals.concat([m.pure])) * 1.15;
    var svg = document.getElementById("svg-glm");
    var padL = 58, padR = 24, padT = 26, padB = 42, W = 600, H = 320;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var out = "";
    for (var i = 0; i <= 4; i++) {
      var y = padT + (plotH * i) / 4;
      var v = Math.round(maxV * (1 - i / 4));
      out += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="rgba(255,255,255,0.07)" />';
      out += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" fill="#8b96ab" font-family="JetBrains Mono" font-size="10">' + fmtInt(v) + "</text>";
    }
    var barW = plotW / ages.length - 10;
    var pts = [];
    ages.forEach(function (a, idx) {
      var xCenter = padL + (idx + 0.5) * (plotW / ages.length);
      var h = (vals[idx] / maxV) * plotH;
      var y = padT + plotH - h;
      var isNear = Math.abs(a - age) <= 2.5;
      var fill = isNear ? "#d4b475" : "rgba(212,180,117,0.28)";
      out += '<rect x="' + (xCenter - barW / 2) + '" y="' + y + '" width="' + barW + '" height="' + h + '" rx="4" fill="' + fill + '" />';
      out += '<text x="' + xCenter + '" y="' + (H - 16) + '" text-anchor="middle" fill="#8b96ab" font-family="JetBrains Mono" font-size="10">' + a + "</text>";
      pts.push(xCenter.toFixed(1) + "," + y.toFixed(1));
    });
    out += '<polyline fill="none" stroke="#34d399" stroke-width="2.2" points="' + pts.join(" ") + '" />';
    var selX = Math.max(padL, Math.min(W - padR, padL + ((age - 20) / 50) * (plotW - plotW / ages.length) + plotW / ages.length / 2));
    var selY = padT + plotH - (m.pure / maxV) * plotH;
    out += '<circle cx="' + selX + '" cy="' + selY + '" r="6" fill="#d4b475" stroke="#0b0d12" stroke-width="2" />';
    svg.innerHTML = out;
  }

  ["glm-bm", "glm-age", "glm-power"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", updateGLM);
  });

  function updateBS() {
    var S = parseFloat(document.getElementById("bs-spot").value);
    var K = parseFloat(document.getElementById("bs-strike").value);
    var sigma = parseFloat(document.getElementById("bs-vol").value) / 100;
    var T = parseFloat(document.getElementById("bs-mat").value);
    var r = 0.035;
    document.getElementById("bs-spot-val").textContent = S.toFixed(0);
    document.getElementById("bs-strike-val").textContent = K.toFixed(0);
    document.getElementById("bs-vol-val").textContent = Math.round(sigma * 100) + "%";
    document.getElementById("bs-mat-val").textContent = T.toFixed(2) + (currentLang === "fr" ? " an" : " yr");
    var sqrtT = Math.sqrt(T);
    var d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
    var d2 = d1 - sigma * sqrtT;
    var call = S * normCdf(d1) - K * Math.exp(-r * T) * normCdf(d2);
    var put = K * Math.exp(-r * T) * normCdf(-d2) - S * normCdf(-d1);
    var delta = normCdf(d1);
    var gamma = normPdf(d1) / (S * sigma * sqrtT);
    var vega = (S * normPdf(d1) * sqrtT) / 100;
    document.getElementById("bs-out-call").textContent = call.toFixed(2);
    document.getElementById("bs-out-put").textContent = put.toFixed(2);
    document.getElementById("bs-out-dg").textContent = delta.toFixed(2) + " / " + gamma.toFixed(3);
    document.getElementById("bs-out-vega").textContent = vega.toFixed(2);
    var rand = mulberry32(bsSeed);
    var steps = 36, dt = T / steps, paths = [];
    var minP = Math.min(S, K) * 0.85, maxP = Math.max(S, K) * 1.15;
    for (var p = 0; p < 24; p++) {
      var arr = [S], cur = S;
      for (var t = 1; t <= steps; t++) {
        var u1 = Math.max(1e-6, rand()), u2 = rand();
        var z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
        cur = cur * Math.exp((r - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z);
        arr.push(cur);
        if (cur < minP) minP = cur;
        if (cur > maxP) maxP = cur;
      }
      paths.push(arr);
    }
    var svg = document.getElementById("svg-bs");
    var padL = 52, padR = 24, padT = 22, padB = 36, W = 600, H = 320;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    function mapX(i) { return padL + (i / steps) * plotW; }
    function mapY(v) { return padT + plotH - ((v - minP) / (maxP - minP || 1)) * plotH; }
    var out = "";
    for (var i = 0; i <= 4; i++) {
      var y = padT + (plotH * i) / 4;
      var v = maxP - ((maxP - minP) * i) / 4;
      out += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="rgba(255,255,255,0.06)" />';
      out += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" fill="#8b96ab" font-family="JetBrains Mono" font-size="10">' + v.toFixed(0) + "</text>";
    }
    paths.forEach(function (arr) {
      var itm = arr[arr.length - 1] >= K;
      var pts = arr.map(function (v, idx) { return mapX(idx).toFixed(1) + "," + mapY(v).toFixed(1); }).join(" ");
      var stroke = itm ? "rgba(52,211,153,0.45)" : "rgba(248,113,113,0.35)";
      out += '<polyline fill="none" stroke="' + stroke + '" stroke-width="1.35" points="' + pts + '" />';
    });
    var yK = mapY(K);
    out += '<line x1="' + padL + '" y1="' + yK + '" x2="' + (W - padR) + '" y2="' + yK + '" stroke="#d4b475" stroke-width="1.8" stroke-dasharray="6 4" />';
    out += '<text x="' + (W - padR - 4) + '" y="' + (yK - 6) + '" text-anchor="end" fill="#d4b475" font-family="JetBrains Mono" font-size="11">Strike K = ' + K + "</text>";
    out += '<text x="' + padL + '" y="' + (H - 12) + '" fill="#8b96ab" font-family="JetBrains Mono" font-size="10">t = 0</text>';
    out += '<text x="' + (W - padR) + '" y="' + (H - 12) + '" text-anchor="end" fill="#8b96ab" font-family="JetBrains Mono" font-size="10">T = ' + T.toFixed(2) + "</text>";
    svg.innerHTML = out;
  }

  ["bs-spot", "bs-strike", "bs-vol", "bs-mat"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", updateBS);
  });
  document.getElementById("bs-resim").addEventListener("click", function () { bsSeed += 17; updateBS(); });

  function updateVaR() {
    var volAnn = parseFloat(document.getElementById("var-vol").value) / 100;
    var portM = parseFloat(document.getElementById("var-port").value);
    var portVal = portM * 1000000;
    document.getElementById("var-vol-val").textContent = Math.round(volAnn * 100) + "%";
    document.getElementById("var-port-val").textContent = portM.toFixed(1) + " M MAD";
    var alpha = varConf === 99 ? 0.01 : 0.05;
    var z = varConf === 99 ? 2.3263 : 1.6449;
    var sigmaD = volAnn / Math.sqrt(252);
    var var1d = portVal * z * sigmaD;
    var esMult = normPdf(z) / alpha;
    var cvar1d = portVal * esMult * sigmaD;
    var var10d = var1d * Math.sqrt(10);
    document.getElementById("var-out-1d").textContent = "-" + Math.round(var1d / 1000) + " k MAD";
    document.getElementById("var-out-cvar").textContent = "-" + Math.round(cvar1d / 1000) + " k MAD";
    document.getElementById("var-out-10d").textContent = "-" + Math.round(var10d / 1000) + " k MAD";
    document.getElementById("var-out-ratio").textContent = (esMult / z).toFixed(2) + "×";
    var svg = document.getElementById("svg-var");
    var padL = 44, padR = 24, padT = 26, padB = 40, W = 600, H = 320;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var minZ = -4, maxZ = 4;
    function mapX(zv) { return padL + ((zv - minZ) / (maxZ - minZ)) * plotW; }
    function mapY(d) { return padT + plotH - (d / 0.42) * plotH; }
    var allPts = [], tailPts = [], steps = 120;
    for (var i = 0; i <= steps; i++) {
      var zv = minZ + (i / steps) * (maxZ - minZ);
      var x = mapX(zv), y = mapY(normPdf(zv));
      allPts.push(x.toFixed(1) + "," + y.toFixed(1));
      if (zv <= -z) tailPts.push(x.toFixed(1) + "," + y.toFixed(1));
    }
    var baseY = padT + plotH, xVar = mapX(-z), xCvar = mapX(-esMult);
    var tailPoly = mapX(minZ).toFixed(1) + "," + baseY + " " + tailPts.join(" ") + " " + xVar.toFixed(1) + "," + mapY(normPdf(-z)).toFixed(1) + " " + xVar.toFixed(1) + "," + baseY;
    var out = '<line x1="' + padL + '" y1="' + baseY + '" x2="' + (W - padR) + '" y2="' + baseY + '" stroke="rgba(255,255,255,0.16)" />';
    out += '<polygon points="' + tailPoly + '" fill="rgba(248,113,113,0.38)" />';
    out += '<polyline fill="none" stroke="#d4b475" stroke-width="2.4" points="' + allPts.join(" ") + '" />';
    out += '<line x1="' + xVar + '" y1="' + padT + '" x2="' + xVar + '" y2="' + baseY + '" stroke="#f87171" stroke-width="1.8" stroke-dasharray="5 4" />';
    out += '<text x="' + (xVar - 5) + '" y="' + (padT + 14) + '" text-anchor="end" fill="#f87171" font-family="JetBrains Mono" font-size="10">VaR ' + varConf + "%</text>";
    out += '<line x1="' + xCvar + '" y1="' + (padT + 24) + '" x2="' + xCvar + '" y2="' + baseY + '" stroke="#fb923c" stroke-width="1.6" />';
    out += '<text x="' + (xCvar - 4) + '" y="' + (padT + 36) + '" text-anchor="end" fill="#fb923c" font-family="JetBrains Mono" font-size="10">CVaR</text>';
    [-3, -2, -1, 0, 1, 2, 3].forEach(function (zv) {
      var pct = (zv * sigmaD * 100).toFixed(1) + "%";
      out += '<text x="' + mapX(zv) + '" y="' + (H - 14) + '" text-anchor="middle" fill="#8b96ab" font-family="JetBrains Mono" font-size="10">' + pct + "</text>";
    });
    svg.innerHTML = out;
  }

  document.querySelectorAll(".seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      varConf = parseInt(btn.dataset.conf, 10);
      document.querySelectorAll(".seg-btn").forEach(function (b) { b.classList.toggle("active", b === btn); });
      updateVaR();
    });
  });
  ["var-vol", "var-port"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", updateVaR);
  });

  function updateInfra() {
    var debtPct = parseFloat(document.getElementById("infra-debt").value) / 100;
    var wacc = parseFloat(document.getElementById("infra-wacc").value) / 100;
    var growth = parseFloat(document.getElementById("infra-growth").value) / 100;
    document.getElementById("infra-debt-val").textContent = Math.round(debtPct * 100) + "%";
    document.getElementById("infra-wacc-val").textContent = (wacc * 100).toFixed(1) + "%";
    document.getElementById("infra-growth-val").textContent = (growth >= 0 ? "+" : "") + (growth * 100).toFixed(1) + "%";
    var capex = 100, debt = capex * debtPct, kd = 0.055;
    var annuity = (debt * kd) / (1 - Math.pow(1 + kd, -10));
    var cfads = [], npv = -capex, minDscr = Infinity;
    for (var y = 1; y <= 10; y++) {
      var cf = 15.8 * Math.pow(1 + growth, y - 1);
      cfads.push(cf);
      npv += cf / Math.pow(1 + wacc, y);
      var dscr = cf / annuity;
      if (dscr < minDscr) minDscr = dscr;
    }
    var lo = -0.2, hi = 0.5;
    for (var k = 0; k < 35; k++) {
      var mid = (lo + hi) / 2, val = -capex;
      for (var yr = 1; yr <= 10; yr++) val += cfads[yr - 1] / Math.pow(1 + mid, yr);
      if (val > 0) lo = mid; else hi = mid;
    }
    var irr = (lo + hi) / 2;
    document.getElementById("infra-out-npv").textContent = (npv >= 0 ? "+" : "") + npv.toFixed(1) + " MMAD";
    document.getElementById("infra-out-irr").textContent = (irr * 100).toFixed(1) + "%";
    document.getElementById("infra-out-dscr").textContent = minDscr.toFixed(2) + "×";
    var statusFr = minDscr >= 1.3 ? "Robuste (≥ 1.30×)" : minDscr >= 1.1 ? "Vigilance" : "Tension (< 1.10×)";
    var statusEn = minDscr >= 1.3 ? "Robust (≥ 1.30×)" : minDscr >= 1.1 ? "Watchlist" : "Stressed (< 1.10×)";
    document.getElementById("infra-out-status").textContent = currentLang === "fr" ? statusFr : statusEn;
    var svg = document.getElementById("svg-infra");
    var padL = 50, padR = 24, padT = 26, padB = 40, W = 600, H = 320;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var maxV = Math.max.apply(null, cfads.concat([annuity])) * 1.2;
    var out = "";
    for (var i = 0; i <= 4; i++) {
      var yPos = padT + (plotH * i) / 4;
      var vLabel = maxV * (1 - i / 4);
      out += '<line x1="' + padL + '" y1="' + yPos + '" x2="' + (W - padR) + '" y2="' + yPos + '" stroke="rgba(255,255,255,0.07)" />';
      out += '<text x="' + (padL - 8) + '" y="' + (yPos + 4) + '" text-anchor="end" fill="#8b96ab" font-family="JetBrains Mono" font-size="10">' + vLabel.toFixed(0) + "</text>";
    }
    var stepW = plotW / 10, barW = stepW * 0.52;
    cfads.forEach(function (cf, idx) {
      var x = padL + idx * stepW + (stepW - barW) / 2;
      var h = (cf / maxV) * plotH;
      var yBar = padT + plotH - h;
      var fill = cf / annuity >= 1.3 ? "rgba(52,211,153,0.65)" : "rgba(248,113,113,0.65)";
      out += '<rect x="' + x + '" y="' + yBar + '" width="' + barW + '" height="' + h + '" rx="4" fill="' + fill + '" />';
      out += '<text x="' + (x + barW / 2) + '" y="' + (H - 14) + '" text-anchor="middle" fill="#8b96ab" font-family="JetBrains Mono" font-size="10">Y' + (idx + 1) + "</text>";
    });
    var yDs = padT + plotH - (annuity / maxV) * plotH;
    out += '<line x1="' + padL + '" y1="' + yDs + '" x2="' + (W - padR) + '" y2="' + yDs + '" stroke="#d4b475" stroke-width="2" stroke-dasharray="6 4" />';
    var dsLabel = (currentLang === "fr" ? "Service dette" : "Debt service") + ": " + annuity.toFixed(1) + " MMAD";
    out += '<text x="' + (W - padR - 4) + '" y="' + (yDs - 6) + '" text-anchor="end" fill="#d4b475" font-family="JetBrains Mono" font-size="10">' + dsLabel + "</text>";
    svg.innerHTML = out;
  }

  ["infra-debt", "infra-wacc", "infra-growth"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", updateInfra);
  });

  applyLanguage("fr");
})();