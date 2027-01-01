# Déploiement Vercel Preview & Correspondance des versions

## État des versions (règle stricte : ne pas toucher à la production)
- **Production (`main`)** : `v21.0.1` (commit `f28f362`, tag de sauvegarde `v21-prod-backup`) — **intouchée**.
- **Preview précédente (`v22-beautifully-engineered`)** : `v22.2.1` (commit `b98587d`).
- **Branche active (`v23-finance-edition`)** : `v23.0.0` (tag `v23.0.0`) — prête pour déploiement **Vercel Preview uniquement**.

## Déployer en Preview (sans toucher à Production)
```bash
git checkout v23-finance-edition
VERCEL=1 npm run build
vercel deploy dist --yes   # Sans --prod -> crée uniquement une URL Preview
```

> Note : lors de l'exécution automatisée du 1er janvier 2027, la carte d'approbation pour `createDeployment` sur Vercel a expiré avant réponse ; la branche `v23-finance-edition`, le tag `v23.0.0`, le build `dist/` et l'archive `/workspace/douae-portfolio-v23.zip` sont prêts pour un déploiement Preview en un clic dès validation.
