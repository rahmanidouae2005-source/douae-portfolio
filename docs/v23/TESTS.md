# Résultats des tests & QA — v23.0.0

## 1. Tests unitaires & calculs financiers (`npm test`)
- **56 / 56 tests réussis (0 échec)** en 376 ms, incluant 4 nouveaux tests dédiés `tests/v23Engines.test.ts` :
  - Financial X-Ray : 8 couches ordonnées, mention honnête *Non documenté publiquement*, surcharges Admin.
  - One Decision Changes Everything : déterminisme, étiquette `isSimulated: true`, comparaison Baseline vs Stressé cohérente.
  - DR Financial Times : séparation stricte entre brèves publiées (1) et brouillons privés (2).
  - Taxonomie Compétences : 3 domaines, ordre canonique `Python, R, Excel, SPSS, Sage, SIMPL`, 0 C#, 0 VBA.

## 2. Compilation & Bundle (`VERCEL=1 npm run build`)
- `tsc --noEmit` : **0 erreur**.
- `vite build` : réussi en 3,13 s ; bundle principal `index` = **380,52 KB** (115,34 KB gzip), `three.module` = **0 KB** (supprimé).

## 3. QA Playwright multi-écrans & Accessibilité
- **Desktop 1440×900** : 5 liens nav exacts, 0 erreur console, 0 pageerror, 0 image cassée, 0 px d'overflow horizontal.
- **Tablette 1024×768** : 0 erreur, 0 px d'overflow.
- **Mobile 390×844** : 0 erreur, 0 px d'overflow.
- **`prefers-reduced-motion: reduce`** : 0 erreur, 0 px d'overflow.
- **Interactions vérifiées** : clic couche X-Ray, bascule scénario + Mode Expert sur *One Decision*, ouverture modale *The DR Financial Times*.

## 4. Lighthouse (build de production local)
- **Desktop** : Performance **99** · Accessibility **96** · Best Practices **100** · SEO **100**
- **Mobile** : Performance **85** · Accessibility **96** · Best Practices **100** · SEO **100**

## 5. Sécurité (`npm audit --omit=dev`)
- **0 vulnérabilité** (info: 0, low: 0, moderate: 0, high: 0, critical: 0).
