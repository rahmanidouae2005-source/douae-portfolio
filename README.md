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
