# 05 — Nouvelle Architecture Technique

- **Front-end :** React 19, TypeScript 5.7, Vite 6.4, Tailwind CSS 3.4, GSAP, Lenis, Lucide React, QRCode.
- **Dépendances retirées :** `three` et `@types/three` (suppression de 628 Ko de bundle WebGL inutile).
- **Moteurs de calcul isolés (TypeScript pur, sans dépendance UI) :**
  - `src/engines/marketEngine.ts` (PRNG Mulberry32, carnet d'ordres prix-temps, 7 scénarios, comptabilité cash/positions/frais, scoring Trading Day)
  - `src/engines/quantMath.ts` (corrélation, VaR/ES/Sharpe/Drawdown avec garde-fou n ≥ 20, comparaison portefeuilles, stress testing, Risk Time Machine)
  - `src/engines/actuarialMath.ts` (mutualisation, primes, Chain-Ladder 4×4, survie Gompertz-Makeham, simulation pertes agrégées Poisson–LogNormale)
  - `src/utils/financeMath.ts` & `src/utils/projectSandboxMath.ts` (conservés et toujours testés)
- **Source de vérité centrale :** `PortfolioStoreProvider` (`src/store/PortfolioStore.tsx`) alimente simultanément le portfolio public, le dashboard, le CV dynamique, Ask Douae et les écrans professionnels de `FinancialExchange`.
- **Code splitting :** chargement différé (`React.lazy`) pour toutes les destinations sous la ligne de flottaison et toutes les modales.
