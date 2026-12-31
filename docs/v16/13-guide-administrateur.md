# 13 — Guide Administrateur (DR Admin Studio & Supabase)

1. **Sécurité en production :** `AdminStudio` est volontairement désactivé sur le site public tant que Supabase n'est pas configuré. En développement local (`npm run dev`), il reste accessible via `/#admin` ou `Ctrl+Shift+A`.
2. **Source centrale (`PortfolioStore`) :** toute modification d'un projet, stage, compétence ou certification met à jour instantanément le portfolio public, les statistiques, le CV dynamique, Ask Douae et les compteurs des écrans de `DR Financial Exchange`.
3. **Activation de la persistance distante Supabase :**
   - Créer un projet Supabase.
   - Exécuter dans l'éditeur SQL : `supabase/001_schema.sql`, puis `002_rls_policies.sql`, puis `003_seed_douae.sql`.
   - Créer votre compte dans *Authentication → Users*, activer la MFA (TOTP), et insérer votre `user_id` dans `public.admin_users`.
   - Ajouter `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans les variables d'environnement de build (GitHub Actions ou Vercel).
   - Ne jamais exposer `SUPABASE_SERVICE_ROLE_KEY` côté front-end.
