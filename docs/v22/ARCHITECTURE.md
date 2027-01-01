# Architecture Technique — v22.0.0

## Structure en 5 Chapitres (`src/App.tsx`)
1. **`01 — ABOUT ME` (`HeroV22.tsx`)** : Portrait grand format, signature DR animée allégée, distinction Forum Assur'Carrière 2026 (3e place), accès directs Projets, Terminal/Expérience, CV et Mode Recruteur 30 s.
2. **`02 — EXPERTISE` (`ExpertiseV22.tsx`)** : *Financial Expertise Map* (6 familles + filtre outils canonique), processus `UNDERSTAND → DECIDE` (6 étapes), et tiroir d'activité professionnelle + dépôts publics GitHub.
3. **`03 — SELECTED WORK` (`SelectedWorkV22.tsx`)** : 3 projets phares style Keynote + comparateur Avant/Après + modale d'étude de cas en 12 parties (`role="dialog"`) + galerie secondaire.
4. **`04 — FINANCIAL EXPERIENCE` (`FinancialExperienceV22.tsx`, lazy-loaded)** : Coque unifiée basculant entre **DR Financial Terminal (Pro)** et **The DR Financial Experience** (Butterfly Effect, Market City 3D/2D, Market 90s, Time Machine, Financial Mystery).
5. **`05 — CONTACT` (`LetterToTheFutureV21` + `FooterContact.tsx`, lazy-loaded)** : Lettre validée + enveloppe Web3Forms scellée.

## Moteurs purs & Source unique de vérité
- **`src/engines/v22Engines.ts`** : `EXPERTISE_FAMILIES_V22`, `CANONICAL_TOOL_ORDER`, `PROBLEM_SOLVING_STEPS_V22`, `buildTwelvePartCaseStudy`, `computeTerminalSnapshot`.
- **`src/store/PortfolioStore.tsx`** : Source centrale propagée vers toutes les vues (compétences, projets, certifications, expériences, timeline, CV dynamique, Ask Douae, études de cas, expériences). Inclut l'entrée `medays-2026-draft` en statut `draft` (non publiée publiquement).
- **Sécurité & CSP (`vercel.json`)** : CSP stricte sans `'unsafe-eval'`, `X-Frame-Options: DENY`, `HSTS`, `COOP/CORP same-origin`. Seul ajout au `connect-src` : `https://api.github.com` pour lire les dépôts publics de `rahmanidouae2005-source`.
