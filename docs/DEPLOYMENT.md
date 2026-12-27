# Guide de Déploiement — Douae Rahmani Portfolio (v9.0.0 RC)

## 1. Prérequis
- Node.js 20+ et npm 10+
- Compte GitHub avec GitHub Pages activé sur la branche `gh-pages` (répertoire racine `/`)

## 2. Installation & Build Local
```bash
npm ci
npx tsc --noEmit
npm run build
npm run preview
```
Le build génère `dist/` avec `base: '/douae-portfolio/'` (configuré dans `vite.config.ts`).

## 3. Configuration Supabase Cloud (Optionnelle — requise pour sync multi-appareils)
Sans variables d'environnement, le portfolio fonctionne **100 % en autonomie** (mode Local Sandbox avec synchronisation temps réel entre onglets via `BroadcastChannel`, et zéro chargement du SDK Supabase).

Pour activer la base PostgreSQL cloud, l'authentification administrateur réelle et Supabase Realtime entre appareils :
1. Créer un projet sur [supabase.com](https://supabase.com).
2. Exécuter dans SQL Editor dans l'ordre :
   - `supabase/001_schema.sql`
   - `supabase/002_rls_policies.sql`
   - `supabase/003_seed_douae.sql`
3. Créer un utilisateur dans **Authentication → Users** puis insérer son `user_id` dans `public.admin_users`.
4. Renseigner les variables (localement dans `.env.local` ou dans GitHub Actions Secrets — **jamais** de `service_role` côté client) :
   ```env
   VITE_SUPABASE_URL=https://VOTRE-PROJET.supabase.co
   VITE_SUPABASE_ANON_KEY=votre-cle-anon-publique
   ```

## 4. Déploiement sur GitHub Pages
### Méthode A — Workflow GitHub Actions
Copier `docs/github-actions-deploy.yml` vers `.github/workflows/deploy.yml` et pousser sur `main`.

### Méthode B — Déploiement manuel de `dist/` sur `gh-pages`
```bash
npm run build
git worktree add /tmp/gh-pages-deploy gh-pages
rsync -av --delete --exclude='.git' dist/ /tmp/gh-pages-deploy/
cd /tmp/gh-pages-deploy
git add -A && git commit -m "deploy: v9.0.0 RC" && git push origin gh-pages
```

## 5. Vérification Post-Déploiement (QA Automatisée)
```bash
python3 scripts/qa-v9-audit.py https://rahmanidouae2005-source.github.io/douae-portfolio/
```
Vérifie les 6 viewports, les Web Vitals, le 0 erreur console/réseau, la synchronisation 2 onglets sans rechargement, `CV_Douae_RAHMANI.pdf`, `robots.txt`, `sitemap.xml` et `og-preview.png`.
