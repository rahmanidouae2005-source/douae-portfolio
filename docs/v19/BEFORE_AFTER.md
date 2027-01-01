# Comparaison Avant / Après mesurée (v18.1.0 → v19.0.0)

Toutes les mesures ci-dessous ont été collectées par Playwright et Lighthouse sur les builds `VERCEL=1` déployés en Preview.

| Métrique | Avant (v18.1.0) | Après (v19.0.0) | Évolution |
|---|---|---|---|
| Sections principales (page d'accueil) | 11 | **5** | **-55 %** |
| Mots visibles sur la page d'accueil | 3 914 | **739** | **-81,1 %** |
| Liens de navigation principale | 6 (+ 8 boutons) | **5** (+ 6 contrôles compacts) | Conforme au brief |
| Débordement header à 1024px | **Oui** (`true`) | **Non** (`false`) | Corrigé |
| Débordement mobile 390px | Non | **Non** | Préservé |
| Chunks JS générés | 28 | **12** | **-57 %** |
| Chunk `motion` (gzip) | 35,32 kB | **0,00 kB** | Supprimé du chemin critique |
| Lighthouse Performance (Preview Vercel) | 76 | **98** | **+22 pts** |
| Lighthouse Accessibility (Preview Vercel) | 97 | **100** | **+3 pts (parfait)** |
| Lighthouse LCP | 4,8 s | **2,0 s** | **-58 %** |
| Lighthouse TBT | 240 ms | **10 ms** | **-96 %** |
| Lighthouse CLS | 0 | **0** | Stable |
| Erreurs console / page / HTTP | 0 / 0 / 0 | **0 / 0 / 0** | Zéro erreur |
