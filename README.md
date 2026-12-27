# Douae Rahmani — Elegance Meets Intelligence (V6 · Soft Feminine Luxury)

> *Soft elegance. Sharp intelligence.* · *A feminine touch. An analytical mind. A limitless ambition.*

**Live URL:** https://rahmanidouae2005-source.github.io/douae-portfolio/

## Nouveautés V6 — Soft Feminine Luxury Identity
- **3 Ambiances Visuelles sélectionnables** avec variables CSS centralisées et persistance `localStorage` :
  - **Ballet Rose** *(défaut)* — Ivoire nacré (`#FFF8F5`), Rose Poudré (`#F4DCE3`), Rose Gold (`#B76E79`), Champagne (`#C9A87C`), Bordeaux (`#79394D`)
  - **Burgundy Elegance** — Crème éditorial (`#FCF7F2`), Bordeaux profond (`#79394D`), Champagne & Rose Gold
  - **Midnight Muse** — Mode sombre féminin Prune profond (`#140D12`), Bordeaux & Rose Gold lumineux
- **Typographie Éditoriale Premium** : *Cormorant Garamond* (titres & italiques éditoriaux), *DM Sans* (contenus), *JetBrains Mono* (indicateurs financiers).
- **Monogramme DR & Signature Manuscrite animés en SVG** + Favicon personnalisé `DR`.
- **Hero Éditorial Quiet Luxury** : Canvas soie nacrée & particules champagne adaptatif au thème + portrait réel authentique dans un cadre architectural rose-gold.
- **Bureau Professionnel Virtuel 3D Quiet Luxury (Three.js)** : bureau travertin ivoire/chêne clair, métal champagne, fauteuil rose poudré, vase floral minimaliste, mur de certifications temps réel + 10 objets interactifs & repli 2D.
- **The Douae Experience** : 5 missions interactives avec récompenses *Clé Rose Gold*, *Carte de Compétence*, *Lettre Personnelle* et *Fragments du Monogramme DR*.
- **Contact — Let's Connect** : carte de correspondance haut de gamme avec enveloppe digitale interactive (ouverture du rabat, scellement transparent vers client mail / copie, signature manuscrite, QR code, vCard `.vcf` et CV).
- **DR Admin Studio — Onglet Apparence & Identité** : personnalisation en direct du thème par défaut, couleur d'accent, animations et textes signature du Hero avec aperçu avant publication.

---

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
