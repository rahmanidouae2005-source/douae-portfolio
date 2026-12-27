# DR — THE PINK INTELLIGENCE EMPIRE (v7.0.0)

**Portfolio interactif, Siège Social 3D & Univers Digital de Douae Rahmani**
*Feminine energy. Financial intelligence. Limitless ambition.*

- **Live URL** : https://rahmanidouae2005-source.github.io/douae-portfolio/
- **Accès directs** : `#digital-twin` (Tour Financière 3D), `#douae-quest` (Jeu 2D 60 FPS), `#admin` (DR Admin Studio), `#cv` (CV Dynamique ATS)

## Nouveautés V7 — DR — THE PINK INTELLIGENCE EMPIRE
1. **Refonte 360° Feminine Luxury** :
   - Palette centralisée par design tokens CSS & Tailwind sur 100 % des composants : Pearl Pink `#FFF0F5`, Ballet Rose `#F5C2D7`, Signature Pink `#E88DB2`, Deep Rose `#A7436B`, Burgundy `#702343`, Champagne Gold `#D9B78C`, Ivory `#FFFAF7`, Midnight Plum `#291827`.
   - 3 ambiances sélectionnables (`Ballet Rose`, `Burgundy Elegance`, `Midnight Muse`) mémorisées en local, tout en préservant les couleurs sémantiques financières (gains, alertes, risques).
2. **DR HEADQUARTERS — THE PINK FINANCIAL TOWER (3D Three.js)** :
   - 8 espaces architecturaux interconnectés (Grand Entrance Lobby, Financial Command Center, Innovation & Data Laboratory, Achievement Gallery, The Strategy Boardroom, The Secret Vault, The Executive Penthouse, The Vision Rooftop) avec ascenseur panoramique et mini-carte.
   - 3 ambiances temporelles (`Morning Elegance`, `Golden Hour`, `Midnight Executive`) qui mettent à jour le ciel, le brouillard, les lumières et la skyline.
   - 3 modes de navigation (`Free Exploration` WASD/tactile, `Cinematic Tour`, `Quick Navigation` recruteur).
   - Sélecteur de qualité graphique (`High` / `Balanced` / `2D Blueprint`) + repli interactif 2D accessible sans WebGL.
   - **The DR Experience** : 4 fragments DR à collecter dans la Tour pour déverrouiller **The Secret Vault** et révéler la surface actuarielle 3D (sans jamais bloquer les contenus professionnels).
   - *Transparence* : la Tour symbolise les ambitions professionnelles de Douae Rahmani (ce n'est pas une entreprise réelle). Tous les matériaux PBR (marbre rose/ivoire, champagne brossé) et écrans dynamiques sont générés procéduralement en Three.js / Canvas (0 modèle 3D externe sous licence tierce).
3. **DOUAE QUEST & DR Admin Studio synchronisé** :
   - Réintégration complète du jeu d'aventure 2D 60 FPS **DOUAE QUEST** (6 mondes, 6 pouvoirs, 6 boss) dans la charte Pink Intelligence Empire.
   - **Single Source of Truth** (`PortfolioStore` + Supabase SQL/RLS/Realtime) : les réglages de la Tour 3D (ambiance, salle par défaut, ticker des écrans) et tout ajout de projet/certification se propagent instantanément partout.

## Développement & Déploiement
```bash
npm install
npm run dev
npm run build
```
Compatible GitHub Pages (`base: '/douae-portfolio/'`). Voir `docs/supabase-setup.md` et `docs/admin-guide.md` pour activer la synchronisation Supabase multi-appareils.

## v8.0.0 — DR — MY WORLD, YOUR EXPERIENCE (Cinematic Digital Twin)
- Monumental Exterior DR Tower approach with animated sliding rose-gold glass doors & `START EXPERIENCE` / `Skip Intro`.
- **Mode 1 · Watch My World**: 10-scene real-time Three.js film (~73s) fed live from `PortfolioStore`, with full video player bar (Play/Pause, Prev/Next, progress scrubber, chapters, subtitles, optional Web Audio ambient sound, optional Web Speech narration, fullscreen, Finale identity card).
- **Mode 2 · Play My World**: 100% point-and-click exploration (zero mandatory keyboard/joystick) with rose-gold glowing hotspots, panoramic elevator floor picker, live KPI/Monte-Carlo terminal, live Project Dossiers, live Certifications, 3 Rose-Gold Keys, 4 DR Monogram Fragments, Skill Cards, and a non-technical Rose-Gold Lock-Ring Secret Vault Puzzle.
- **Mode 3 · Quick Explore**: Instant Catmull-Rom flights across all 8 interior spaces + Exterior and 1-click Recruiter shortcuts (Dynamic CV, Projects, Contact).
- Accessible **2D Panoramic Guided Mode** & Reduced-Motion support.
