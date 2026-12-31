# 08 — Configurations de Déploiement

- **`vite.config.ts` :** détection automatique de l'hôte (`base: '/'` lorsque `VERCEL=1`, `base: '/douae-portfolio/'` sur GitHub Pages, surcharge possible via `VITE_BASE`).
- **`vercel.json` :** en-têtes HTTP défensifs complets (CSP stricte sans `unsafe-inline` script, HSTS 2 ans preload, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`) et cache immuable 1 an sur `/assets/` et `/fonts/`.
- **`public/intro.js` :** script d'initialisation externalisé pour respecter `script-src 'self'`.
