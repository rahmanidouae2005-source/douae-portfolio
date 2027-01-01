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


## v23.0.1 — Optimisation des performances
- Portrait affiché en AVIF (16 864 octets) avec repli WebP (30 510 octets) et PNG d’origine ; l’image WebP précédente pesait 201 844 octets.
- Polices DM Sans et JetBrains Mono auto-hébergées ; suppression de la feuille Google Fonts bloquante.
- Chargement de Financial X-Ray, One Decision, de la lettre et du contact à l’approche de ces sections ou via la navigation.
- Suppression du rideau d’introduction redondant ; l’animation du monogramme du Hero est conservée.
- Correction du contraste des numéros de rubriques et des noms accessibles de la navigation.
