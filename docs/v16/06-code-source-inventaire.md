# 06 — Code Source Intégral Corrigé (Inventaire v16.0.0)

Le code source complet et compilé sans erreur (`tsc --noEmit && vite build`) est versionné sur la branche `main` (tag `v16.0.0`) et inclus dans l'archive `/workspace/douae-portfolio-v16.zip`.

### Nouveaux modules majeurs v16.0.0
- `src/engines/marketEngine.ts` — Moteur de marché pédagogique & Trading Day
- `src/engines/quantMath.ts` — Moteur quantitatif & Risk Time Machine
- `src/engines/actuarialMath.ts` — Moteur actuariel pédagogique
- `src/components/FinancialExchange.tsx` — DR Financial Exchange, Trading Day & Financial Investigation Room
- `src/components/QuantRiskLab.tsx` — Quant Lab, Actuarial Lab, Risk Time Machine & Data Inspector
- `tests/marketEngine.test.ts` & `tests/quantActuarial.test.ts` — Suites de tests unitaires
- `vercel.json` — En-têtes HTTP de sécurité (CSP, HSTS, X-Frame-Options, Permissions-Policy)
