# Changelog — v23.0.0 (DOUAE RAHMANI — THE FINANCE EDITION)

Date : 1er janvier 2027 · Branche : `v23-finance-edition` · Tag : `v23.0.0`

### Ajouté
- **Innovation 1 — The Financial X-Ray** (`FinancialXRayV23.tsx`) : pile spatiale 8 couches en perspective CSS 3D + fallback 2D/mobile accordéon + démonstrations interactives CAR (Cash Plus) et WACC (Montage Financier).
- **Innovation 2 — One Decision Changes Everything** (`OneDecisionV23.tsx`) : expérience macro-portefeuille unifiée (onde de propagation 4 étages, Baseline vs Stressé, Mode Expert, Défi Audit 1 clic).
- **Innovation 3 — The DR Financial Times** (`FinancialTimesModalV23.tsx` + onglet Admin Studio + `supabase/004_journal_and_xray.sql`) : journal factuel optionnel alimenté depuis le store central (1 brève factuelle publiée, 2 brouillons en attente de validation).
- Monogramme **DR** animé se transformant subtilement en courbe de prix dans le Hero.
- 4 nouveaux tests unitaires dans `tests/v23Engines.test.ts` (total **56/56**).

### Simplifié & Supprimé
- Chapitre 04 réduit de 12 sous-modules redondants à 1 expérience unifiée (+ 1 défi Audit optionnel).
- Suppression complète du chunk WebGL `three.module` (-529 KB) et réduction du bundle principal (-60 KB).
- Compétences réorganisées en 3 domaines (Financier, Statistique, Technologique) sans pourcentages.
