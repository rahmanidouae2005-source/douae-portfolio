# Comparatif Avant / Après — v22.2.1 vs v23.0.0

| Indicateur | v22.2.1 (Preview mesurée) | v23.0.0 (Finance Edition) | Évolution |
| --- | ---: | ---: | --- |
| Navigation principale | 5 liens | **5 liens exacts** | Stabilisée |
| Sections principales | 5 | **5** | Compositions distinctes |
| Mots visibles (accueil 1440px) | 1 369 | **1 093** | **-20,2 %** |
| Hauteur de page (1440px) | 7 251 px | **6 291 px** | **-960 px (-13,2 %)** |
| Modules Chapitre 04 | 12 (6 Terminal + 6 Exp.) | **1 unifié (+1 défi 1 clic)** | **-83 % de dispersion** |
| Bundle principal `index` | 440 KB | **380,52 KB** | **-59,5 KB (-13,5 %)** |
| Chunk `three.module` (WebGL) | 529 KB | **0 KB** | **-529 KB (-100 %)** |
| Tests unitaires | 52 / 52 | **56 / 56** | **+4 tests v23** |
| Lighthouse Desktop local (Perf / A11y / BP / SEO) | — | **99 / 96 / 100 / 100** | Mesuré localement |
| Lighthouse Mobile local (Perf / A11y / BP / SEO) | — | **85 / 96 / 100 / 100** | Serveur local sans compression |
| Erreurs console / Overflow (1440/1024/390) | 0 / 0 | **0 / 0** | Zéro régression |


## Mesures sur les Preview Vercel
Lighthouse : Performance / Accessibilité / Bonnes pratiques / SEO.

| Preview | Desktop | Mobile |
| --- | --- | --- |
| v23.0.0 | 99 / 96 / 92 / 61 | 91 / 96 / 92 / 61 |
| v23.0.1 | 97 / 100 / 92 / 61 | 100 / 100 / 92 / 61 |

- LCP mobile : 3,3 s (v23.0.0) → 1,4 s (v23.0.1).
- CLS desktop v23.0.1 : 0,106, lié au chargement des polices (v23.0.0 : 0).
- Bonnes pratiques : Lighthouse signale que la CSP stricte bloque le script de commentaires Vercel (`vercel.live`) injecté dans les Preview. La CSP est conservée.
- SEO : les Preview Vercel envoient `X-Robots-Tag: noindex` ; Lighthouse signale également robots.txt sur la Preview protégée.
- Contrôle Playwright de la Preview v23.0.1 : 1440×900, 1024×768, 390×844 et mouvement réduit ; 0 erreur relevée par Playwright, 0 image cassée, 0 débordement horizontal.
- v23.0.1 : 56/56 tests unitaires, compilation TypeScript et build Vite réussis. Contrôle local de la navigation vers les sections différées et des liens directs : réussi.

Bundle principal v23.0.1 : **367,37 KB** (112,47 KB gzip).
