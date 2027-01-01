# Verification & Test Report — v20.0.0

## 1. Automated Unit Tests (npm test)
- **Result:** **45 / 45 passing** (0 failed, 0 skipped, ~161 ms).
- **New v20 test suite (tests/v20Engines.test.ts):**
  1. Financial Time Machine: verifies 6 economic presets, inflation deflation (realMedian <= nominalMedian when inflation > 0), quantile ordering (P10 <= P50 <= P90), and crisis stress sensitivity.
  2. The Market in 90 Seconds: verifies Equal-Weight Buy & Hold benchmark return, alpha calculation, annualized volatility, max drawdown, Sharpe ratio, and balanced 0–100 risk-control score.
  3. My Financial Passport: verifies idempotent concept card collection, viewed project tracking, and playful summary/recommendation computation.
- **Existing suites preserved & passing:** finance.test.ts, v14.test.ts, marketEngine.test.ts, quantActuarial.test.ts, galaxyEngine.test.ts, galaxyWorldMath.test.ts.

## 2. TypeScript & Production Build
- tsc --noEmit && VERCEL=1 vite build: **0 errors**, built in 3.38 s.
- LivingSculpture3D (Three.js) isolated in lazy chunk (539.00 kB / 134.61 kB gzip) — **0 bytes downloaded on initial load**.

## 3. Headless Chromium QA (Playwright, /usr/bin/google-chrome)
| Viewport / Mode | Overflow X | Header Overflow | Nav Links | Main Sections | Initial WebGL Canvases | Console / Page / HTTP Errors |
|---|---:|---:|---:|---:|---:|---:|
| Desktop 1440×900 | false | false | 5 | 5 | 0 | 0 / 0 / 0 |
| Laptop 1024×768 | false | false | 5 | 5 | 0 | 0 / 0 / 0 |
| Mobile 390×844 | false | false | 5 | 5 | 0 | 0 / 0 / 0 |
| Reduced Motion 1440×900 | false | false | 5 | 5 | 0 | 0 / 0 / 0 |

- **Interactive checks verified:** Market in 90s launch & opening bell, Living Financial Sculpture 3D WebGL canvas mount (1 canvas on demand), Financial Time Machine Crise financière preset recalculation, My Financial Passport modal & card progress.
- **Standing rules verified:** 3rd place Forum Assur'Carrière 2026 (FMA · Atlantic Re) visible in Hero; no C# or VBA anywhere; no phone number or street address; skills ordered Python, R, Excel, SPSS, Sage, SIMPL; Web3Forms envelope preserved.

## 4. Security & Dependency Audit
- npm audit: **0 vulnerabilities** (info: 0, low: 0, moderate: 0, high: 0, critical: 0).
- vercel.json CSP verified: strict script-src 'self' (**no** 'unsafe-eval'), frame-ancestors 'none', X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, Permissions-Policy.
- No secrets committed in source; public admin buttons absent (#admin redirects cleanly to #chapter-01).

## 5. Live Vercel Preview Lighthouse (2027-01-01)
- **Desktop (--preset=desktop):** Performance **99**, Accessibility **96**, Best Practices **92**, SEO **69** (noindex preview), FCP **0.7 s**, LCP **0.7 s**, TBT **0 ms**, CLS **0**.
- **Mobile (default):** Performance **99**, Accessibility **96**, Best Practices **92**, SEO **69** (noindex preview), FCP **1.8 s**, LCP **1.8 s**, TBT **10 ms**, CLS **0**.
