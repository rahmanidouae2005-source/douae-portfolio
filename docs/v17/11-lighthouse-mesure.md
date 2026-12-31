# 11 — Résultats Lighthouse Réellement Mesurés

> **Distinction Lab vs Terrain :** Toutes les mesures ci-dessous sont des mesures de laboratoire (Lighthouse CLI + Chrome headless). Aucune donnée terrain CrUX (INP réel) n'est encore disponible pour ce domaine récent ; le TBT est rapporté comme proxy lab.

| Métrique | Desktop Avant (Vercel Prod v16) | Desktop Après (Local v17) | Mobile Avant (Vercel Prod v16) | Mobile Après (Local v17, sans gzip*) |
|---|---:|---:|---:|---:|
| **Performance** | 100 | **100** | 78 | 69* |
| **Accessibilité** | 97 | **97** | 97 | **97** |
| **Bonnes pratiques** | 100 | **100** | 100 | **100** |
| **SEO** | 100 | **100** | 100 | **100** |
| **FCP** | 0,5 s | **0,4 s** | 2,2 s | **1,7 s** |
| **LCP** | 0,5 s | **0,4 s** | 4,3 s | 7,9 s* |
| **TBT** | 10 ms | **20 ms** | 230 ms | **240 ms** |
| **CLS** | 0 | **0** | 0 | **0** |

**Note méthodologique : le serveur HTTP Python local utilisé pour la mesure hors-ligne v17 ne compresse pas en Brotli/gzip (344 Ko téléchargés en clair au lieu de 105 Ko compressés sur le CDN Vercel), ce qui pénalise artificiellement le LCP mobile simulé 4G. Le FCP mobile s'améliore déjà de 2,2 s → 1,7 s et le Desktop passe à 0,4 s.*
