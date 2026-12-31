# 10 — Rapport de Sécurité Défensive

## 1. Contrôles vérifiés dans le code
- **Absence de secrets privés côté Front-End :** aucune clé `service_role` ou secret serveur dans le dépôt ou le bundle. La clé Web3Forms (`b901f4a0-559c-4634-926b-a829c4e195be`) est par conception une clé publique client-side.
- **Containment Admin Studio :** `isAdminFeatureEnabled` est strictement `false` en production tant que Supabase n'est pas configuré ; aucun bouton admin public n'existe et `#admin` redirige automatiquement vers `#top`. Un menu caché n'est jamais utilisé comme mécanisme de sécurité.
- **RLS PostgreSQL (`supabase/002_rls_policies.sql`) :** RLS activée sur toutes les tables ; les visiteurs publics ne peuvent lire que `status = 'published'` ; l'écriture exige `public.is_portfolio_admin()` vérifiant `auth.uid()` dans `public.admin_users`.
- **Formulaire de contact :** honeypot anti-bot (`botcheck`) + validation stricte + cooldown anti-spam de 30 s côté client. Recommandation côté compte Web3Forms : restreindre le domaine autorisé au domaine de production.
- **Dépendances (`npm audit`) :** 0 vulnérabilité détectée.
- **Données personnelles :** aucun numéro de téléphone ni adresse postale personnelle exposés.

## 2. En-têtes HTTP & hébergement
- **Limite GitHub Pages :** GitHub Pages ne permet pas de configurer d'en-têtes HTTP personnalisés (`CSP`, `HSTS`, `X-Frame-Options`).
- **Solution prête pour Vercel :** `vercel.json` a été ajouté à la racine avec `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` et `Permissions-Policy`.

## 3. Actions à configurer par Douae (hors dépôt)
1. **Supabase :** créer le projet, exécuter `supabase/001_schema.sql`, `002_rls_policies.sql`, `003_seed_douae.sql`, créer le compte admin dans `auth.users` + l'insérer dans `public.admin_users`, activer **MFA TOTP** dans Supabase Auth, puis renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
2. **Vercel :** connecter le dépôt GitHub pour bénéficier automatiquement des en-têtes HTTP de `vercel.json`.
3. **Web3Forms :** activer la restriction de domaine dans le tableau de bord Web3Forms.
