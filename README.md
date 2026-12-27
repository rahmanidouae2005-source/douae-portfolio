# DOUAE DIGITAL TWIN — Inside My World (V5)

Plateforme digitale professionnelle, réaliste, immersive et administrable en temps réel de **Douae Rahmani** (*Élève-ingénieure en Génie Financier — Option Actuariat & Finance, EMSI Tanger*).

- **Site en ligne** : https://rahmanidouae2005-source.github.io/douae-portfolio/
- **Architecture** : React 19 + TypeScript + Vite + Tailwind CSS + Three.js (chargé à la demande) + Supabase (PostgreSQL, Auth, Realtime, Storage, RLS).

## Modules principaux
- **Single Source of Truth (`src/store/PortfolioStore.tsx`)** : source unique de données synchronisée en temps réel via Supabase Realtime (ou `BroadcastChannel + localStorage` en mode local).
- **DOUAE DIGITAL TWIN — Virtual Professional Office (`src/components/DigitalTwinOffice.tsx`)** : scène 3D Three.js interactive à 10 stations cliquables + plan architectural 2D de secours.
- **A Day With Douae (`src/components/ADayWithDouae.tsx`)** : 5 missions professionnelles spatiales et analytiques reliées en direct aux projets publiés.
- **DR Admin Studio (`src/components/AdminStudio.tsx`)** : gestion complète (Profil, Projets, Certifications, Compétences, Missions ↔ Projets, Analytics réels, Historique & Sauvegarde JSON).
- **CV Dynamique ATS (`src/components/DynamicCvModal.tsx`)** : génération FR/EN imprimable en PDF, distincte du CV PDF statique d'origine.
- **Ask Douae Synchronisé (`src/components/LocalAssistant.tsx`)** : assistant conversationnel relié en direct à la base centrale.

## Scripts & Documentation
- Schéma SQL, RLS & Seed : `supabase/001_schema.sql`, `supabase/002_rls_policies.sql`, `supabase/003_seed_douae.sql`
- Guide Supabase : `docs/supabase-setup.md`
- Guide d'administration : `docs/admin-guide.md`
- Exemple d'environnement : `.env.example`

## Développement & Déploiement GitHub Pages
```bash
npm install
npm run dev
npm run build
```
Le build respecte `base: '/douae-portfolio/'` dans `vite.config.ts` pour un déploiement direct sur `gh-pages`.
