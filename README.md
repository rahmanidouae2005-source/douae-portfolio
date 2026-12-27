# Douae Rahmani — Portfolio V4 (DOUAE QUEST · Beyond the Portfolio)

**Live URL:** https://rahmanidouae2005-source.github.io/douae-portfolio/  
**Repository:** https://github.com/rahmanidouae2005-source/douae-portfolio

## V4 — DOUAE QUEST: The Rise of a Financial Engineer
*"Every skill is a power. Every challenge is a new level."*

- **Custom 60fps 2D Platformer Engine (`src/game/`)**: Fixed-timestep physics, gravity, coyote time, jump buffering, variable jump height, AABB collisions, moving/wave/one-way/bounce/golden/hidden platforms, working portals, checkpoints, NPC dialogues, and multi-layer parallax.
- **Stylized Playable Douae Avatar (`src/game/avatarRenderer.ts`)**: Animated `idle`, `run`, `jump`, `fall`, `collect`, `power`, `dialogue`, `hurt`, and `victory` states with FinTech power auras.
- **6 Distinct Playable Worlds (`src/game/worlds.ts`)**:
  1. **WORLD 1 — THE BEGINNING** (EMSI Tanger Campus & Library) · Crystal: **Finance Power [1]** · Boss: *The Knowledge Maze*
  2. **WORLD 2 — FINANCE CITY** (Futuristic FinTech Skyline) · Crystal: **Data Vision [2]** · Boss: *The Market Crash*
  3. **WORLD 3 — DATA UNIVERSE** (Digital Lab & Portals) · Crystal: **Risk Shield [3]** · Boss: *The Data Chaos*
  4. **WORLD 4 — RISK GUARDIAN** (Security Vaults & Control Center) · Crystal: **Audit Scanner [4]** · Boss: *The Risk Storm*
  5. **WORLD 5 — QUANTUM MARKET** (Shifting Curve Platforms) · Crystal: **Quantitative Dash [5]** · Boss: *The Quantum Gauntlet*
  6. **WORLD 6 — BEYOND LIMITS** (Financial Intelligence Tower Summit) · Crystal: **Strategic Mind [6]** · Boss: *The Final Uncertainty* → Grand Victory Screen (*"YOU HAVE DISCOVERED THE WORLD OF DOUAE RAHMANI."*)
- **100% Authentic CV Integration**: Skill Unlocked cards & 6 hidden CV Relics link directly to real projects and internships (EMSI 5AF, TMSA Tanger Med, 3e place Forum Assur'Carrière 2026, DRI Tanger, STM, IPO Cash Plus, Montage Financier & OCP).
- **Accessible & Non-Blocking**: Lazy-loaded (`React.lazy`), sound & music OFF by default, keyboard + responsive mobile touch controls, local save & local high-score leaderboard (zero fake players), and **Mode Jury (Unlock All Worlds)** in Settings.
- **100% of V1–V3 Preserved**: Recruiter Mode, Visitor Journey, Skills Constellation, Project Explorer & Sandboxes, Financial Lab, Financial Challenge, DR — Financial Arcade (4 games), 3D Secret Vault, Live Presentation Mode, Command Palette (`Ctrl+K`), Analyst Terminal (`Ctrl+Shift+T`), FR/EN & Dark/Light.

## Local Development & Deployment
```bash
npm install
npm run dev      # http://localhost:5173/douae-portfolio/
npm run build    # tsc --noEmit && vite build (output: dist/)
npm run preview  # local production preview
```

---

# DOUAE RAHMANI — BEYOND THE PORTFOLIO (V2)

> *« Don't just explore my profile. Experience my expertise. »*  
> *« N'explorez pas seulement mon profil. Expérimentez mon expertise. »*

Plateforme digitale interactive de **Douae Rahmani**, élève-ingénieure en 5e année de Génie Financier (option Actuariat & Finance, EMSI Tanger), disponible pour un **stage PFE de 4 mois dès le 1er février 2027**.

- **URL en ligne (GitHub Pages)** : https://rahmanidouae2005-source.github.io/douae-portfolio/
- **Dépôt GitHub** : https://github.com/rahmanidouae2005-source/douae-portfolio

## Fonctionnalités V2

### Priorité 1 — Expérience interactive centrale
- **Personalized Visitor Journey** : sélection du profil visiteur (*Recruiter*, *Finance Professional*, *Student*, *Curious Explorer*, ou *Ignorer*) mémorisée localement, réordonnant dynamiquement les sections, recommandations de projets et appels à l'action.
- **Think Like a Financial Analyst (4 défis mathématiques réels)** :
  1. *Build Your Portfolio (100 000 MAD)* — matrice de covariance 5×5, rendement espéré, volatilité, Sharpe, diversification HHI et projection 5 ans SVG.
  2. *Survive the Financial Crisis* — 5 scénarios de stress (taux, inflation, krach, liquidité, volatilité) avec modèle d'impact pédagogique transparent.
  3. *Detect the Risk* — cas d'entreprise interactif avec correction argumentée et cartographie dynamique 5×5.
  4. *Financial Intelligence Quiz* — 9 questions sur 3 niveaux avec explications et liens directs vers les études de cas de Douae.
- **Interactive Project Explorer + « Explore the Project Yourself »** : recherche, filtres multi-critères, favoris persistés, études de cas en 10 sections et sandboxes pédagogiques interactifs par projet.
- **Interactive Skills Universe** : constellation SVG interactive avec recherche, filtres par domaine et panneau de preuves CV (outils, projets cliquables, certifications).
- **Interactive Contact Experience + Digital Business Card** : parcours conversationnel en 3 étapes (`mailto:` pré-rempli + copie 1-clic), QR code SVG scannable et téléchargement **vCard (.vcf)** (uniquement coordonnées publiques vérifiées).

### Priorité 2 & 3 — Participation, Découverte & Easter Eggs
- **Ask Douae** : assistant local vérifié (données authentiques du CV, sans IA générative externe) avec boutons d'action intégrés.
- **Live Presentation Mode** : plein écran pour soutenance/présentation, QR code de session, contrôles présentateur (*Verrouiller*, *Révéler*, *Q&A anonyme*), prêt pour Firebase Realtime Database (voir `docs/live-backend-setup.md`) et fonctionnel immédiatement en *Mode démonstration local*.
- **Portfolio Passport** : suivi d'exploration exécutif sur 8 étapes symboliques (mémorisé localement).
- **Feedback & Favoris** : évaluation sur 4 dimensions + liste des projets favoris (0 faux témoignage, 0 faux compteur).
- **Analyst Terminal Mode (`Ctrl+Shift+T` ou via `Ctrl+K`)** : terminal financier CLI interactif interrogeant les données vérifiées du portfolio.

## Lancement local

```bash
npm install
npm run dev
```

## Build & Déploiement GitHub Pages

```bash
npm run build
```

Le fichier `vite.config.ts` est configuré avec `base: '/douae-portfolio/'`. Le bundle `dist/` est publié sur la branche `gh-pages` (GitHub Pages configuré sur `gh-pages /`).

---

## Upgrade V3 — DR · FINANCIAL ARCADE (*Play. Think. Decide. Discover.*)

La V3 enrichit le portfolio V2 (100 % préservé, sans jamais bloquer l'accès au CV ni au contenu professionnel) avec un centre de jeux financiers interactifs chargés à la demande (`React.lazy` + `Suspense`) :

- **Global XP & Gamification Engine** (`src/utils/gamification.ts`, `src/components/XpHud.tsx`) : 5 niveaux symboliques (*Curious Explorer* → *Junior Analyst* → *Risk Investigator* → *Financial Strategist* → *Financial Intelligence Master*), badges ludiques, persistance `localStorage` et bouton de réinitialisation.
- **Accessibilité & Paramètres Arcade** : 3 niveaux de difficulté (**Discovery**, **Analyst**, **Expert**), mode **Sans chrono / No Timer**, synthèse audio Web Audio API **désactivée par défaut**, retour haptique optionnel, navigation clavier et support `prefers-reduced-motion`.
- **MISSION: SURVIVAL — THE LAST 5 MINUTES** (`src/components/arcade/EscapeRoomGame.tsx`) : Financial Escape Room en 6 missions interactives et irréversibles (crise de liquidité BFR, anomalie comptable, priorisation contrôle interne COSO, choc de marché aléatoire, comparaison de montages WACC/DSCR, plan de redressement au Conseil) avec 4 KPIs couplés en temps réel, graphique de trajectoire SVG et 4 fins possibles.
- **THE FRAUD DETECTIVE** (`src/components/arcade/FraudDetectiveGame.tsx`) : enquête forensic fictive (*Atlas Négoce SARL*) sur 6 pièces, comparateur côte à côte, loupe interactive, chronologie, tableau d'enquête (drag-and-drop & clic), correction argumentée et cartographie des risques 5×5.
- **TRADING BATTLE (100 000 MAD)** (`src/components/arcade/TradingBattleGame.tsx`) : simulation multi-actifs en 5 tours face à 5 chocs économiques, comparée en temps réel à un benchmark équilibré (VaR 95 %, Max Drawdown, Diversification HHI, Ratio de Sharpe).
- **WHO WANTS TO BE A FINANCIAL GENIUS?** (`src/components/arcade/FinancialGeniusGame.tsx`) : arène de 24 questions (Discovery / Analyst / Expert), 3 jokers fonctionnels (`50:50`, `Indice analytique`, `Avis de l'actuaire`), échelle de 8 paliers et partage du résumé.
- **UNLOCK MY PORTFOLIO** (`src/components/SecretVault.tsx`) : 5 fragments discrets cachés dans les sections clés du portfolio (`Σ-01`, `β-02`, `λ-03`, `★-04`, `α-05`) déverrouillant le **Coffre Numérique** avec une **Surface de Risque Actuariel 3D interactive** sur Canvas + accès rapide recruteur.
- **Live Audience V3** (`src/components/LivePresentationMode.tsx`) : ajout des slides *Vote de Crise CFO* et *Collective Financial Genius* avec chronomètre synchronisé, pseudonyme optionnel et classement réel des participants (zéro participant ni vote simulé).

> Toutes les entreprises, dossiers, scénarios et données de marché utilisés dans l'Arcade sont explicitement fictifs et pédagogiques. Les titres XP sont des récompenses ludiques locales et non des certifications professionnelles.
