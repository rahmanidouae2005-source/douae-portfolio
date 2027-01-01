# Test & QA Report — v21.0.0

## 1. Automated Unit Tests (npm test)
- **48 / 48 passing** (0 failed, ~211 ms).
- **New v21 suite (tests/v21Engines.test.ts):**
  1. The Butterfly Effect: 7 shock variables, 8 connected nodes, damped 2nd-order propagation (damping 0.45), sign-reversal symmetry.
  2. Market City: scenario linkage to Butterfly Effect, sector filtering, fictional portfolio evaluation (weighted performance, avg beta, total cap, sector count).
  3. The Financial Mystery: true anomaly detection (3/3), false positive flagging (clean receipt), chronology verification, and score computation.
- **Preserved suites:** finance.test.ts, v14.test.ts, marketEngine.test.ts, quantActuarial.test.ts, galaxyEngine.test.ts, galaxyWorldMath.test.ts, v20Engines.test.ts.

## 2. TypeScript, Build & Security
- tsc --noEmit && VERCEL=1 vite build: 0 errors (3.71 s).
- npm audit: 0 vulnerabilities.
- Strict CSP in vercel.json (script-src 'self', no 'unsafe-eval', frame-ancestors 'none', X-Frame-Options: DENY, nosniff).

## 3. Browser QA (Playwright + /usr/bin/google-chrome)
- Verified at **1440×900**, **1024×768**, **390×844**, and **prefers-reduced-motion**:
  - Horizontal overflow: false on all 4 viewports.
  - Header overflow @ 1024px: false.
  - Console / Page / HTTP errors: 0 / 0 / 0.
  - Initial WebGL canvases: 0; Market City 3D canvas mounted on demand: 1.
  - Standing rules verified: 3rd place Forum Assur'Carrière 2026 visible, no C#/VBA, skills strictly ordered Python, R, Excel, SPSS, Sage, SIMPL, email + LinkedIn only.
