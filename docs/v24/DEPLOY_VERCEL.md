# Déploiement production — v24.0.1

- Branche : v24-ultra-interactive (tag v24.0.1), fusionnée dans main.
- Vercel production : upload direct du build VERCEL=1 npm run build (base /) avec configuration statique.
- GitHub Pages : build npm run build (base /douae-portfolio/), .nojekyll, branche gh-pages.

# Instructions de déploiement Vercel (v24.0.0)

- **Branche de travail :** `v24-ultra-interactive` (tag `v24.0.0`).
- **Production actuelle :** inchangée (`v21.0.1` sur `main`). Ne pas pousser en production sans validation explicite de Douae.
- **Build local pour Vercel :**
  ```bash
  npm ci
  npm test
  VERCEL=1 npm run build
  ```
- **Preview déployée :** `https://douae-portfolio-okumkx3at-rahmanidouae2005-8679.vercel.app/`
  - Lien de partage : `https://douae-portfolio-okumkx3at-rahmanidouae2005-8679.vercel.app/?_vercel_share=KDujT6ERa04dMYFCyUFxksqqOFWicpNe`
  - Expiration du lien : `2 janvier 2027 à 15h43 (heure du Maroc, UTC+0)`.
- **Activation ultérieure de Supabase (optionnelle) :**
  1. Exécuter `supabase/005_guestbook_and_live_audience.sql` dans le SQL Editor Supabase.
  2. Configurer `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans les variables d'environnement Vercel.
  3. Redéployer pour activer la modération du Livre d'or, la synchronisation multi-appareils de l'Admin et le mode collectif Soutenance Live.
