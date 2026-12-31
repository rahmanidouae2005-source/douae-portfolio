# 16 — Instructions de Déploiement Preview, Promotion & Rollback

## 1. Déployer en Preview sur Vercel (sans toucher la production)
- Option A (recommandée) : connecter le dépôt GitHub `rahmanidouae2005-source/douae-portfolio` dans Vercel → la branche `v17-designed-to-inspire` génère automatiquement une URL Preview isolée.
- Option B (CLI / upload direct) : `VERCEL=1 npm run build` puis `vercel deploy` (sans `--prod`).

## 2. Promouvoir en Production après validation de Douae
1. Fusionner `v17-designed-to-inspire` dans `main` : `git checkout main && git merge v17-designed-to-inspire && git push origin main`.
2. Promouvoir le déploiement Preview validé depuis le tableau de bord Vercel (*Promote to Production*) ou exécuter `vercel deploy --prod`.
3. Mettre à jour `gh-pages` si souhaité (`npm run build` sans `VERCEL=1`, en conservant `.nojekyll`).

## 3. Rollback immédiat vers v16.0.0
- **Vercel :** dans *Deployments*, cliquer sur le déploiement `v16.0.0` précédent → *Instant Rollback*.
- **Git :** `git checkout v16.0.0-pre-v17` (tag de sauvegarde sur le commit `97cb07d`).
