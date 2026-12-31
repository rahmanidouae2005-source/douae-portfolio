# 10 — Résultats des Tests Réellement Exécutés (v17.0.0)

- **Tests unitaires (`npm test`) :** **35 / 35 réussis** (12 finance, 10 v14, 8 moteur de marché, 5 quant/actuariat) en 136 ms.
- **Compilation (`VERCEL=1 npm run build`) :** 0 erreur TypeScript, build Vite en 2,97 s.
- **QA Playwright (build `dist/` servi à la racine `/`) :**
  - `1440×900`, `390×844`, `360×800` × `reduced-motion=False/True` (6 combinaisons) : **0 erreur console/page/HTTP, 0 débordement horizontal, CLS = 0.0000, `#admin` → `#top`**.
  - E2E interactif : Cloche d'ouverture, chandeliers OHLC + heatmap sectorielle (`heatmap=True`), panneau Politique de confidentialité (`privacy=True`), synchronisation locale inter-onglets (`crossTabStorage=en`).
- **Non vérifié :** RLS et synchronisation distante Supabase (instance non connectée), déploiement Vercel Preview (carte d'approbation expirée pendant que l'ordinateur de Douae était hors ligne — à déclencher après validation).
