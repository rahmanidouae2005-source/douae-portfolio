# Audit & Measured Before/After — v20.0.0 → v21.0.0 ("DR — The Financial Muse")

## 1. Real Code Audit of v20.0.0 (77c79b7)
- **Hero Weak Spot (HeroV20.tsx):** The Living Sculpture sat inside a small card tucked underneath Douae's portrait instead of serving as a commanding visual signature.
- **Projects Weak Spot (ProjectsProblemSolutionV20.tsx):** The Before/After comparator slider only faded text strings instead of presenting a genuine visual chart comparison.
- **Skills Redundancy (ExpertiseBentoV19.tsx):** Listed skills statically without an interactive proof graph connecting each tool to authentic projects, methods, education, and certifications.
- **Accessibility Regression (v20 = 96/100):** 13 minor contrast failures on low-opacity chapter numbers plus 2 label-content-name mismatches (language button & contact envelope button).
- **Store & Docs Drift:** PortfolioStore.tsx still carried legacy v15 default strings in siteSettings, and README.md was stuck at v9.0.0.

## 2. Measured Before / After Table
| Metric | v20.0.0 (77c79b7) | v21.0.0 (v21-financial-muse) | Delta |
|---|---:|---:|---|
| Main Narrative Chapters | 5 | 5 | 01 Meet Douae → 05 Let's Connect |
| Top Nav Links / 1024px Overflow | 5 / false | 5 / false | Clean across 1440 / 1024 / 390 |
| Initial WebGL Canvases | 0 | 0 | Strictly lazy-loaded Three.js |
| Automated Unit Tests | 45 / 45 | **48 / 48** | +3 suites (Butterfly, Market City, Mystery) |
| npm audit Vulnerabilities | 0 | 0 | Clean |
| Console / Page / HTTP Errors | 0 / 0 / 0 | 0 / 0 / 0 | Verified at 1440, 1024, 390 & reduced motion |
| Lighthouse Performance (Desktop) | 99 | **99** | FCP 0.6 s, LCP 0.6 s, TBT 0 ms, CLS 0 |
| Lighthouse Performance (Mobile) | 99 | **98** | FCP 1.7 s, LCP 1.7 s, TBT 100 ms, CLS 0 |
| Lighthouse Accessibility (Desktop / Mobile) | 96 / 96 | **100 / 100** | **+4** (0 contrast & 0 button-name fails) |
| Lighthouse Best Practices / SEO (noindex) | 92 / 69 | 92 / 69 | Unchanged |
