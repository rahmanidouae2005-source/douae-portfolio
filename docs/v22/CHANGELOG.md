# Changelog — v22.1.0

## [22.1.0] — 2027-01-01 (Creative Craft Upgrade)
### Added
- `docs/v22/AMINE_CREATIVE_ANALYSIS.md` : audit créatif passif détaillé d'Amine (`medamineelkhattabi.me/fr`) et adaptations fidèles à l'identité DR Finance.
- `src/components/v22/CreativeMotionV22.tsx` : Lenis smooth scroll desktop + GSAP ScrollTrigger `[data-reveal]`, barre de progression 2 px, navbar morphing en pilule vitrée flottante au scroll, `SpotlightCard` à suivi curseur sans re-render, `MagneticButton`, `MarqueeBandV22` infini, `OrbitalProcessDialV22` 6 nœuds, `StickyTimelineV22` (colonne gauche sticky + anneau SVG synchronisé au scroll), et horloge temps réel de Tanger (`GMT+0`) avec anneau `live-ring`.
- Hero v22.1 : grille architecturale nacrée, orbes mesh doux, verbe italique rotatif (*insights. / models. / clarity.*), et révélation de grille au survol du grand portrait.
- Connecteurs SVG animés (`dr-wire-flow`) sur les pipelines de Selected Work.

## [22.0.0] — 2027-01-01
### Added
- Benchmark comparatif réel documenté (`docs/v22/BENCHMARK.md`) sur v21 prod, Amine, Fatima et Apple.
- Nouveau moteur `src/engines/v22Engines.ts` + 4 tests unitaires (`tests/v22Engines.test.ts`, suite totale 52/52).
- `HeroV22.tsx` : grand portrait authentique, courbe de marché subtile, distinction Forum Assur'Carrière 2026 (3e place).
- `ExpertiseV22.tsx` : Financial Expertise Map (6 familles, ordre outils canonique, zéro %), processus `UNDERSTAND → DECIDE`, timeline dynamique + dépôts publics GitHub.
- `SelectedWorkV22.tsx` : 3 projets phares style Keynote Apple, comparateur Avant/Après, modale d'étude de cas en 12 parties (`role="dialog"`), galerie secondaire.
- `FinancialExperienceV22.tsx` : DR Financial Terminal (6 modules) + The DR Financial Experience unifiés, lazy-loaded.
- Entrée brouillon admin `medays-2026-draft` (non publiée) dans `PortfolioStore.tsx`.
### Changed
- `vercel.json` : ajout strict de `https://api.github.com` dans `connect-src` de la CSP.
- `package.json`, `index.html`, `README.md` harmonisés sur la version `22.0.0`.
### Removed
- Captures parasites `qa-*.png` retirées du dépôt et ignorées dans `.gitignore`.
- Remplacement de l'ancien terminal développeur par le DR Financial Terminal.
