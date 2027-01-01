# Rapport de Tests, QA & Performance — v22.0.0

## 1. Tests unitaires (`npm test`)
- **52 / 52 tests réussis** (0 échec, durée 257 ms), dont 4 nouveaux tests dédiés `tests/v22Engines.test.ts` (6 familles, ordre canonique des outils, zéro C#/VBA, 6 étapes `UNDERSTAND → DECIDE`, études de cas en 12 parties + notice `Non disponible publiquement`, cohérence du snapshot Terminal).

## 2. Build & Sécurité
- `tsc --noEmit && VERCEL=1 vite build` : **0 erreur TypeScript**, build complet en **3.80 s**.
- `npm audit` : **0 vulnérabilité** (info: 0, low: 0, moderate: 0, high: 0, critical: 0).

## 3. QA Playwright multi-viewports
| Viewport | Overflow horizontal | Portrait Hero (px) | Canvas initiaux | Console / Page / HTTP Errors | Admin public / C#-VBA / Téléphone |
| --- | --- | --- | --- | --- | --- |
| Desktop `1440×900` | `false` (1440/1440) | `358×385` | `0` | `0 / 0 / 0` | `false / false / false` |
| Tablet `1024×768` | `false` (1024/1024) | `357×384` | `0` | `0 / 0 / 0` | `false / false / false` |
| Mobile `390×844` | `false` (390/390) | `332×357` | `0` | `0 / 0 / 0` | `false / false / false` |
| Reduced Motion `1440×900` | `false` (1440/1440) | `358×385` | `0` | `0 / 0 / 0` | `false / false / false` |

## 4. Lighthouse sur la Preview Vercel réelle
- **Desktop** : **99 Performance / 100 Accessibility / 92 Best Practices / 69 SEO** (LCP `0.7 s`, CLS `0`, TBT `0 ms`).
- **Mobile** : **99 Performance / 100 Accessibility / 92 Best Practices / 69 SEO** (LCP `1.8 s`, CLS `0`, TBT `20 ms`).
*(Le score SEO de 69 est dû uniquement à l'en-tête automatique `X-Robots-Tag: noindex` que Vercel injecte sur les déploiements Preview pour éviter leur indexation Google.)*
