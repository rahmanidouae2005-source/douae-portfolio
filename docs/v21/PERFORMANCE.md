# Performance Report — v21.0.0

## Live Vercel Preview Lighthouse (2027-01-01)
- **Desktop (--preset=desktop):** Performance **99**, Accessibility **100**, Best Practices **92**, SEO **69** (noindex preview), FCP **0.6 s**, LCP **0.6 s**, TBT **0 ms**, CLS **0**.
- **Mobile (default):** Performance **98**, Accessibility **100**, Best Practices **92**, SEO **69** (noindex preview), FCP **1.7 s**, LCP **1.7 s**, TBT **100 ms**, CLS **0**.

## Bundle & Lazy-Loading Architecture
- Initial load requires **0 WebGL** and **0 bytes of Three.js**.
- Shared three.module chunk (541.5 kB / 133.95 kB gzip) is dynamically imported only when the visitor opts into 3D inside Living Signature, Market City 3D, or Quant Lab.
- FinancialExperienceV21 (78.7 kB / 23.0 kB gzip) and LetterAndStoryV21 (8.8 kB / 3.17 kB gzip) are lazy-loaded below the fold.
