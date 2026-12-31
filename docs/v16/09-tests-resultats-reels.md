# 09 — Tests & Résultats Réels Exécutés

## 1. Tests unitaires (`npm test`)
Commande exécutée : `node --test tests/finance.test.ts tests/v14.test.ts tests/marketEngine.test.ts tests/quantActuarial.test.ts`
- **Résultat mesuré : 35 / 35 réussis (0 échec, durée ~121 ms)** :
  - `tests/finance.test.ts` : 12/12 (IPO CAR, TMSA CAPEX, WACC/NPV/IRR, BFR, Markowitz, Monte Carlo VaR/CVaR, Risque résiduel, Trésorerie)
  - `tests/v14.test.ts` : 10/10 (Due Diligence recruteur, Terminal analyste)
  - `tests/marketEngine.test.ts` : 8/8 (PRNG déterministe, reproductibilité, rejet ordres invalides, conservation cash/frais/positions, carnet limité prix-temps, 7 scénarios, exécution partielle en crise de liquidité, pénalité anti-spéculation)
  - `tests/quantActuarial.test.ts` : 5/5 (garde-fou n < 20, corrélation de Pearson & métriques de risque, comparaison & stress testing, Risk Time Machine déterministe & déflation réelle, Actuarial Lab complet)

## 2. Tests E2E & Responsive sur le site en ligne (Playwright + Chrome)
URL testée : `https://rahmanidouae2005-source.github.io/douae-portfolio/`
- `1440×900` (normal & `reduced-motion`) : **0 erreur console/réseau, 0 débordement, CLS 0.0000, `#admin` → `#top`**
- `390×844` (normal & `reduced-motion`) : **0 erreur, 0 débordement, CLS 0.0000, `#admin` → `#top`**
- `360×800` (normal & `reduced-motion`) : **0 erreur, 0 débordement, CLS 0.0000, `#admin` → `#top`**
- Parcours interactif complet (Mode Recruteur, Cloche d'ouverture, achat DRBK, 12 séances + Rapport final, Salle d'enquête, Quant Lab + Data Inspector, Actuarial Lab, Risk Time Machine) : **0 erreur**.

## 3. Ce qui n'a PAS été testé (externe)
- **Synchronisation distante Supabase multi-appareils & RLS live** : non testable sans projet Supabase actif ni clés `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`.
