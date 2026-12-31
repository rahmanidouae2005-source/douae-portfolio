# CHANGELOG — v16.0.0 (DR Financial Intelligence Platform)

**Date :** 31 décembre 2026
**Sauvegarde préalable :** tag `v15.1.0-pre-v16` (commit `02027c7`)

### Ajouté
- **DR Financial Exchange — The Pink Stock Exchange** (`src/components/FinancialExchange.tsx`) : parquet interactif point-and-click, cloche d'ouverture, modes WATCH / PLAY / EXPLORE, 4 desks, écrans synchronisés sur `PortfolioStore`.
- **Moteur de marché pédagogique** (`src/engines/marketEngine.ts`) : PRNG déterministe Mulberry32, 6 actifs fictifs, 7 scénarios économiques, carnet d'ordres prix-temps, ordres market/limit, exécutions partielles, frais 15 bps, conservation stricte cash/positions.
- **The Trading Day** : capital virtuel 100 000 MAD, 12 séances, scoring équilibré anti-spéculation et rapport de clôture pédagogique.
- **Financial Investigation Room** : dossier d'audit interne interactif (anomalies, preuves, contrôles préventifs/détectifs/correctifs, correction pédagogique).
- **Quant & Risk Lab** (`src/components/QuantRiskLab.tsx`, `src/engines/quantMath.ts`, `src/engines/actuarialMath.ts`) : Quant Lab (corrélation avec garde-fou n ≥ 20, comparaison portefeuilles, stress tests), Actuarial Lab (mutualisation, primes, Chain-Ladder, survie, pertes agrégées), Risk Time Machine (chocs macro, projection vs simulation) et Data Inspector.
- **Sécurité & config :** `vercel.json` (en-têtes HTTP + CSP), cooldown anti-spam 30 s sur l'enveloppe Web3Forms, alignement `package.json` en `16.0.0`.
- **Tests & livrables :** 13 nouveaux tests unitaires (total **35/35**), documentation complète `docs/v16/`.

### Supprimé (Phase 4)
- Tour de bâtiment 3D (`DigitalTwinOffice`, `towerScene`, `three`, `@types/three` — -628 Ko).
- Jeux hors identité & gamification redondante (`DouaeQuest`, `FinancialArcade`, `FinancialChallenge`, `ADayWithDouae`, `SecretVault`, `XpHud`, `PortfolioPassport`, `VisitorJourney`, `FeedbackPanel`, `LivePresentationMode`).

### Reporté (Roadmap P3)
- **Market Universe 3D (Phase 12)** : volontairement différé en P3 afin de garantir des performances optimales et une qualité irréprochable sur P0–P2.
