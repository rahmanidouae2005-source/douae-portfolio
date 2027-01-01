# Limitations, Honesty Notes & Roadmap — v20.0.0

## 1. Supabase Remote Sync (Not Active in Preview)
- VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are **not configured** in the Vercel environment.
- Therefore, Admin Studio edits synchronize immediately across all views and browser tabs via localStorage + BroadcastChannel, but **remote cross-device Supabase sync is not active yet**. Once those env vars are set and the SQL schema/RLS policies in docs/supabase/ are applied, remote sync activates automatically.

## 2. Deferred P4 Item — THE DOUAE JOURNAL
- Per the strict P1 → P4 priority rule ("only do P4 if valuable and time allows, otherwise document as roadmap"), **The Douae Journal** (secondary editorial magazine + Supabase journal_entries table with RLS) was deferred so P1–P3 + My Financial Passport could be delivered at 99/100 Lighthouse quality without risking bloat or unverified draft content.
- **Roadmap specification:** Add journalEntries to PortfolioStore, a journal_entries Supabase table with public-read-published / admin-write RLS, and render the secondary editorial drawer only when published entries exist (never inventing news).

## 3. 3D Assets, Narration & Simulated Data
- **3D Sculpture:** Procedurally generated in pure Three.js (zero external .glb/.hdr asset dependencies, keeping bundle size fast and CSP strict). Custom artist-sculpted .glb / environment maps can optionally be added later via public/models/.
- **Interactive Financial Story Narration:** Uses browser-native Web Speech API (**off by default**). Voice quality depends on the visitor's OS/browser voices; subtitles are always rendered cleanly regardless of audio support.
- **Financial Models:** All figures in The Market in 90 Seconds (100,000 MAD virtual capital) and Financial Time Machine (GBM + inflation deflator) are **pedagogical simulations**, never forecasts, investment advice, or live brokerage connections.
- **My Financial Passport:** Client-side Canvas PNG souvenir stored in localStorage without an account; explicitly labeled as **not** a professional certification.
