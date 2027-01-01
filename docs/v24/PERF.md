# Mesures de performance & Lighthouse (Preview Live Vercel)

URL auditée : `https://douae-portfolio-okumkx3at-rahmanidouae2005-8679.vercel.app/?_vercel_share=KDujT6ERa04dMYFCyUFxksqqOFWicpNe`

| Profil | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Desktop v23.0.1 (avant)** | 97 | 100 | 92 | 61 | — | — | — |
| **Mobile v23.0.1 (avant)** | 100 | 100 | 92 | 61 | — | — | — |
| **Desktop v24.0.0 (1re visite avec Intro)** | **97** | 96 | 92 | 69 | 0.4 s | 0 ms | 0.113 |
| **Mobile v24.0.0 (1re visite avec Intro)** | **100** | 96 | 92 | 69 | 1.7 s | 30 ms | 0.002 |
| **Mobile v24.0.0 (visite retour `skipIntro=1`)** | **100** | 96 | 92 | 69 | 1.3 s | 20 ms | 0.001 |

- **Impact de l'intro cinématique :** quasi nul sur mobile (**100/100** maintenu, +0.4s LCP seulement sur 1re visite, CLS 0.002).
- **Optimisations :** lazy-loading (`React.lazy` + `DeferredSection`) sur Ch03, Ch04, GuidedTour, DynamicCV, AdminStudio et `qrcode` (chargé uniquement dans l'onglet Soutenance), pause automatique des boucles via `IntersectionObserver` + `document.hidden`.
