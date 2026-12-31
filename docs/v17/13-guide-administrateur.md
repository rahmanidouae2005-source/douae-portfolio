# 13 — Guide Administrateur (DR Studio & Supabase)

1. En production publique, `AdminStudio` reste volontairement inaccessible tant que Supabase n'est pas configuré (`#admin` → `#top`).
2. Pour activer **DR Studio** avec authentification serveur sécurisée :
   - Créer un projet Supabase et exécuter `supabase/001_schema.sql`, `002_rls_policies.sql` (version durcie v17), `003_seed_douae.sql`.
   - Créer le compte administrateur dans *Supabase Auth → Users*, activer la **MFA (TOTP)**, puis insérer son `user_id` dans `public.admin_users`.
   - Renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans les variables d'environnement Vercel (Preview & Production).
