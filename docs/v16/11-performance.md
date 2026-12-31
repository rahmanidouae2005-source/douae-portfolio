# 11 — Rapport de Performance (Mesures Lighthouse Réelles)

Toutes les mesures ci-dessous ont été exécutées via `lighthouse` CLI + Chrome headless sur l'URL publique `https://rahmanidouae2005-source.github.io/douae-portfolio/`.

| Indicateur | Desktop Avant (v15.1) | Desktop Après (v16.0) | Mobile Avant (v15.1) | Mobile Après (v16.0) |
|---|---:|---:|---:|---:|
| **Performance** | 98 | **100 (+2)** | 74 | **78 (+4)** |
| **Accessibilité** | 97 | **97** | 97 | **97** |
| **Bonnes pratiques** | 100 | **100** | 100 | **100** |
| **SEO** | 100 | **100** | 100 | **100** |
| **FCP** | 0,7 s | **0,5 s** | 1,6 s | **1,6 s** |
| **LCP** | 0,7 s | **0,5 s** | 4,3 s | **4,3 s** |
| **TBT** | 40 ms | **20 ms (-50 %)** | 410 ms | **290 ms (-29 %)** |
| **Speed Index** | 1,3 s | **1,0 s** | 3,1 s | **2,8 s** |
| **CLS** | 0 | **0** | 0 | **0** |

### Gains de poids de bundle
- `dist/assets` total : **2,2 Mo → 1,3 Mo (-41 %)**
- Chunk initial `index` JS : **539 Ko → 344 Ko (-36 %)**
- CSS principal : **111 Ko → 91 Ko (-18 %)**
- Suppression complète du chunk 3D `DigitalTwinOffice` (**-628 Ko**).
