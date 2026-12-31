# 14 — Instructions de Déploiement (GitHub Pages & Vercel)

## A. GitHub Pages (actuel)
1. `npm test && npm run build`
2. Déployer le contenu de `dist/` sur la branche `gh-pages` en conservant impérativement le fichier caché `.nojekyll`.
3. URL live : `https://rahmanidouae2005-source.github.io/douae-portfolio/`.
*Note : GitHub Pages ne prend pas en charge les en-têtes HTTP personnalisés (CSP/HSTS).*

## B. Vercel (recommandé pour les en-têtes HTTP de sécurité)
1. Importer le dépôt `rahmanidouae2005-source/douae-portfolio` dans Vercel.
2. Le fichier `vercel.json` à la racine configure automatiquement :
   - Build Vite (`npm run build`, sortie `dist`)
   - En-têtes HTTP `CSP`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`
   - Cache immuable sur `/assets/` et `/fonts/`
3. `vite.config.ts` sert le site à la racine (`/`) lorsque `VERCEL` est défini, et sous `/douae-portfolio/` dans les autres cas (GitHub Pages et compilation locale). `VITE_BASE` permet de forcer une autre base.
4. Les URL canoniques, Open Graph, le sitemap et robots.txt conservent GitHub Pages comme adresse de référence, afin d'éviter le contenu dupliqué. Le site ne comporte pas de manifeste PWA.
