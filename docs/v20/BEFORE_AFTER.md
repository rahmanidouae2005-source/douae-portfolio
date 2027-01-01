# Measured Before / After — v19.0.0 vs v20.0.0

| Metric | v19.0.0 Baseline (f0af374) | v20.0.0 (v20-art-of-financial-intelligence) | Delta / Notes |
|---|---:|---:|---|
| Main Chapters / Sections | 5 | 5 | Preserved strict 5-chapter narrative |
| Top Nav Links | 5 | 5 | 01 Who I Am → 05 Let's Connect |
| Header Overflow @ 1024px | false | false | Zero overflow across 1440 / 1024 / 390 |
| Initial WebGL Canvases | 0 | 0 | 3D Living Sculpture strictly lazy-loaded |
| Automated Unit Tests | 42 / 42 | 45 / 45 | +3 suites (Time Machine, Market 90s, Passport) |
| npm audit Vulnerabilities | 0 | 0 | Clean |
| Console / Page / HTTP Errors | 0 / 0 / 0 | 0 / 0 / 0 | Verified at 1440, 1024, 390 & reduced motion |
| Lighthouse Performance (Desktop) | 98 | **99** | **+1** (FCP 0.7 s, LCP 0.7 s, TBT 0 ms, CLS 0) |
| Lighthouse Performance (Mobile) | 98 | **99** | **+1** (FCP 1.8 s, LCP 1.8 s, TBT 10 ms, CLS 0) |
| Lighthouse Accessibility | 100 | 96 | Minor contrast/aria audit item for v20.1 |
| Lighthouse Best Practices | 92 | 92 | Unchanged |
| Lighthouse SEO (Preview noindex) | 69 | 69 | Expected on protected preview deployment |
