# Configuration Supabase — DOUAE DIGITAL TWIN (V5)

Ce guide explique comment connecter votre portfolio hébergé sur **GitHub Pages** à votre propre projet **Supabase** (PostgreSQL + Auth + Realtime + Storage + Row Level Security) en moins de 10 minutes, gratuitement.

## 1. Créer un projet Supabase
1. Créez un compte gratuit sur [supabase.com](https://supabase.com) et cliquez sur **New Project**.
2. Choisissez la région la plus proche (ex. *West EU — Paris/Frankfurt*).
3. Une fois le projet prêt, ouvrez **SQL Editor** dans la barre latérale.

## 2. Exécuter les 3 scripts SQL dans l'ordre
Copiez et exécutez successivement les fichiers présents dans `supabase/` :
1. `supabase/001_schema.sql` — Crée les 18 tables relationnelles, les triggers `updated_at` et active la publication **Supabase Realtime**.
2. `supabase/002_rls_policies.sql` — Active **Row Level Security (RLS)** sur chaque table :
   - Les visiteurs publics peuvent uniquement lire (`SELECT`) les éléments `status = 'published'`.
   - Les brouillons (`draft`) et archives (`archived`) sont inaccessibles au public.
   - Seul un utilisateur authentifié inscrit dans `public.admin_users` peut écrire (`INSERT/UPDATE/DELETE`).
   - Crée le bucket Storage `portfolio-media` (lecture publique, écriture admin uniquement).
3. `supabase/003_seed_douae.sql` — Migre les données vérifiées de votre CV.

## 3. Créer votre compte administrateur
1. Dans Supabase, ouvrez **Authentication → Users → Add user**.
2. Créez votre utilisateur avec votre email (ex. `rahmanidouae2005@gmail.com`) et un mot de passe fort.
3. Copiez son **User UID** (UUID), puis exécutez dans **SQL Editor** :
```sql
insert into public.admin_users (user_id, email, role)
values ('VOTRE-UUID-ICI', 'rahmanidouae2005@gmail.com', 'owner');
```

## 4. Configurer les variables d'environnement (sans aucun secret privé)
1. Dans Supabase, allez dans **Project Settings → API** et copiez :
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
   > ⚠️ **Sécurité** : n'utilisez JAMAIS la clé `service_role` dans le front-end ou dans GitHub. La clé `anon` est prévue pour être publique car toutes les permissions sont verrouillées côté PostgreSQL par RLS.
2. En local : copiez `.env.example` vers `.env.local` et renseignez les deux valeurs.
3. Sur GitHub Pages : renseignez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` avant le `npm run build` (ou en Repository Variables GitHub Actions).
