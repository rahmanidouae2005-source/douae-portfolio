# Déploiement Vercel Preview — v23

Production inchangée : **v21.0.1** sur `main` (tag `v21-prod-backup`). `gh-pages` inchangée.

| Version | Commit | Deployment ID | URL Preview |
| --- | --- | --- | --- |
| v23.0.0 | 6636ee4 | dpl_AfvhNsB22qZzJM41CZzcKytcZQN9 | https://douae-portfolio-fpyhi531r-rahmanidouae2005-8679.vercel.app |
| v23.0.1 | 306d22e | dpl_BafRC78JQAnzwEWUaPcizaTctosm | https://douae-portfolio-kavfclgsi-rahmanidouae2005-8679.vercel.app |

Le lien de partage de la Preview v23.0.1 expire le **2 janvier 2027 à 14:54 (Africa/Casablanca, UTC+0)**.

## Procédure Preview uniquement
1. Construire avec `VERCEL=1 npm run build`.
2. Envoyer le contenu de `dist/` à la racine du déploiement, sans `target` (ou avec `target` nul), donc en Preview.
3. Utiliser un `vercel.json` statique pour cet envoi : `buildCommand: ""`, `installCommand: ""`, `outputDirectory: "."`, `framework: null`, les en-têtes du `vercel.json` du dépôt et la réécriture de `/(.*)` vers `/index.html`. Ne pas modifier la configuration du projet Vercel.
