# Rapport de Tests & Sécurité — v19.0.0

## Tests unitaires (`npm test`)
- **42 / 42 tests passés** (0 échec, durée ~150 ms) :
  - `tests/finance.test.ts` (12 tests)
  - `tests/v14.test.ts` (10 tests)
  - `tests/marketEngine.test.ts` (8 tests)
  - `tests/quantActuarial.test.ts` (5 tests)
  - `tests/galaxyEngine.test.ts` (3 tests)
  - `tests/galaxyWorldMath.test.ts` (4 tests)

## QA Navigateur (Playwright Chromium)
- Desktop `1440×900`, Laptop `1024×768`, Mobile `390×844`, `prefers-reduced-motion: reduce` :
  - 0 erreur console, 0 erreur page, 0 requête HTTP en échec.
  - 0 débordement horizontal sur les 3 viewports (y compris header 1024px).
  - Chargement différé vérifié : `FinancialDataSculpture` (Three.js) = `0 octet` avant clic visiteur, `0 canvas` en mode `reduced-motion`.

## Revue défensive Sécurité & Synchronisation
- **Dépendances (`npm audit`)** : 0 vulnérabilité (critical/high/moderate/low = 0).
- **CSP & En-têtes (`vercel.json`)** : inchangés (`script-src 'self'`, aucun `'unsafe-eval'`, `X-Frame-Options: DENY`, HSTS, COOP/CORP).
- **Supabase & RLS (`supabase/002_rls_policies.sql`)** : RLS activé sur toutes les tables, lecture publique restreinte à `status = 'published'`, fonction `is_portfolio_admin()` `security definer`.
- **Honnêteté sur la synchronisation** : `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` ne sont pas configurés en production. La synchronisation temps réel fonctionne localement sur le même appareil/navigateur (`localStorage` + `BroadcastChannel`) ; la synchronisation distante multi-appareils nécessitera la configuration des variables Supabase.
