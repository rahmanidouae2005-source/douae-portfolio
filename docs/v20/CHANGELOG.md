# Changelog — v20.0.0 ("DR — The Art of Financial Intelligence")

**Branch:** `v20-art-of-financial-intelligence` (branched from `v19-less-noise` / `f0af374`)
**Tag:** `v20.0.0`
**Date:** 2027-01-01

## Priority 1 — Simplification, Navigation & Design Coherence
- Full creative & code audit documented in `docs/v20/CREATIVE_AUDIT.md`.
- New 5-chapter architecture & navigation (`NavbarV20`): CHAPTER 01 — WHO I AM, 02 — HOW I THINK, 03 — WHAT I CREATE, 04 — EXPERIENCE MY WORLD, 05 — LET'S CONNECT.
- Unified v20 luxury editorial palette applied everywhere: Pearl White #FCF7FA, Ballet Rose #F5DCE7, Sakura Pink #E9B5CF, Signature Rose #B76E91, Burgundy #702D4B, Champagne Gold #C9A87C, Midnight Plum #241A25.
- Optional non-blocking visitor persona switch (RECRUITER / EXPLORER / ANALYST) in Hero while preserving one-click CV and Recruiter mode access.
- Full prefers-reduced-motion compliance (0 WebGL canvases auto-mounted, 2D SVG fallback default).

## Priority 2 — Living Hero Sculpture & Problem-to-Solution Projects
- **Hero "A Living Masterpiece"** (`HeroV20.tsx`): "Where numbers become art." & "I don't just analyze numbers. I explore what they can become.", authentic portrait, 3rd place Forum Assur'Carrière 2026 (FMA · Atlantic Re) badge, instant 2D SVG volatility wave poster with interactive σ slider, and opt-in lazy-loaded 3D sculpture.
- **The Living Financial Sculpture** (`LivingSculpture3D.tsx`): pure Three.js code-split chunk (539 kB / 134 kB gzip, never loaded on initial page load), 5 mathematical variable sets (Volatility Surface, Monte Carlo Paths, Efficient Frontier, Correlation Network, Return Distribution), pointer parallax, rose-gold/champagne materials, legend, methodology panel, and 2D SVG toggle.
- **From Problem to Solution** (`ProjectsProblemSolutionV20.tsx`): 3 flagship projects (IPO Cash Plus, Montage Financier, Diagnostic OCP) each presented in 4 sequences (THE PROBLEM, MY THINKING, THE SOLUTION, THE IMPACT) with interactive Before/After comparator slider, full case study modal, and collapsible searchable Secondary Gallery.

## Priority 3 — The Financial Universe, Market in 90s, Financial Time Machine & Interactive Story
- **The Financial Universe** (`FinancialUniverseV20.tsx`): single unified spatial hub with 5 one-click destinations (Market Intelligence, Quantitative Intelligence, Risk Intelligence, Actuarial Intelligence, My Projects).
- **The Market in 90 Seconds** (`Market90sPanel.tsx` + `evaluateMarket90sReport`): 100,000 MAD fictional capital, interactive opening bell, Buy/Sell, macro events, live candlesticks, and cinematic closing report comparing user performance against an Equal-Weight Buy & Hold benchmark (return, alpha, volatility, max drawdown, Sharpe, balanced risk-control score).
- **Financial Time Machine** (`FinancialTimeMachinePanel.tsx` + `runFinancialTimeMachine`): GBM model (mu = growth + 0.35*(rate - 3%), sigma_eff = vol*(1 + 0.18*max(0, corr)), inflation deflator (1 + inflation)^t), 6 economic presets, 6 sliders, Nominal vs Real P10/P50/P90 curves, purchasing power loss, Real VaR/ES 95%, explicit pedagogical non-forecast disclaimer.
- **Interactive Financial Story** (`StoryAndPassportModals.tsx`): ~90-second 5-act guided tour dynamically synced to PortfolioStore, subtitles, optional off-by-default Web Speech API narration, pause/skip/exit anytime.

## Priority 4 — My Financial Passport (Implemented) & The Douae Journal (Deferred Roadmap)
- **My Financial Passport**: collectible concept cards stored locally (localStorage, no account required) + downloadable rose-gold client-side Canvas PNG explicitly labeled as a pedagogical souvenir and NOT a professional certification.
- **The Douae Journal**: intentionally deferred to roadmap (documented in docs/v20/LIMITATIONS.md) to prioritize P1–P3 craft and because production Supabase env vars are not yet provisioned.
