# DOUAE RAHMANI — BEYOND THE PORTFOLIO (V2)

> *« Don't just explore my profile. Experience my expertise. »*  
> *« N'explorez pas seulement mon profil. Expérimentez mon expertise. »*

Plateforme digitale interactive de **Douae Rahmani**, élève-ingénieure en 5e année de Génie Financier (option Actuariat & Finance, EMSI Tanger), disponible pour un **stage PFE de 4 mois dès le 1er février 2027**.

- **URL en ligne (GitHub Pages)** : https://rahmanidouae2005-source.github.io/douae-portfolio/
- **Dépôt GitHub** : https://github.com/rahmanidouae2005-source/douae-portfolio

## Fonctionnalités V2

### Priorité 1 — Expérience interactive centrale
- **Personalized Visitor Journey** : sélection du profil visiteur (*Recruiter*, *Finance Professional*, *Student*, *Curious Explorer*, ou *Ignorer*) mémorisée localement, réordonnant dynamiquement les sections, recommandations de projets et appels à l'action.
- **Think Like a Financial Analyst (4 défis mathématiques réels)** :
  1. *Build Your Portfolio (100 000 MAD)* — matrice de covariance 5×5, rendement espéré, volatilité, Sharpe, diversification HHI et projection 5 ans SVG.
  2. *Survive the Financial Crisis* — 5 scénarios de stress (taux, inflation, krach, liquidité, volatilité) avec modèle d'impact pédagogique transparent.
  3. *Detect the Risk* — cas d'entreprise interactif avec correction argumentée et cartographie dynamique 5×5.
  4. *Financial Intelligence Quiz* — 9 questions sur 3 niveaux avec explications et liens directs vers les études de cas de Douae.
- **Interactive Project Explorer + « Explore the Project Yourself »** : recherche, filtres multi-critères, favoris persistés, études de cas en 10 sections et sandboxes pédagogiques interactifs par projet.
- **Interactive Skills Universe** : constellation SVG interactive avec recherche, filtres par domaine et panneau de preuves CV (outils, projets cliquables, certifications).
- **Interactive Contact Experience + Digital Business Card** : parcours conversationnel en 3 étapes (`mailto:` pré-rempli + copie 1-clic), QR code SVG scannable et téléchargement **vCard (.vcf)** (uniquement coordonnées publiques vérifiées).

### Priorité 2 & 3 — Participation, Découverte & Easter Eggs
- **Ask Douae** : assistant local vérifié (données authentiques du CV, sans IA générative externe) avec boutons d'action intégrés.
- **Live Presentation Mode** : plein écran pour soutenance/présentation, QR code de session, contrôles présentateur (*Verrouiller*, *Révéler*, *Q&A anonyme*), prêt pour Firebase Realtime Database (voir `docs/live-backend-setup.md`) et fonctionnel immédiatement en *Mode démonstration local*.
- **Portfolio Passport** : suivi d'exploration exécutif sur 8 étapes symboliques (mémorisé localement).
- **Feedback & Favoris** : évaluation sur 4 dimensions + liste des projets favoris (0 faux témoignage, 0 faux compteur).
- **Analyst Terminal Mode (`Ctrl+Shift+T` ou via `Ctrl+K`)** : terminal financier CLI interactif interrogeant les données vérifiées du portfolio.

## Lancement local

```bash
npm install
npm run dev
```

## Build & Déploiement GitHub Pages

```bash
npm run build
```

Le fichier `vite.config.ts` est configuré avec `base: '/douae-portfolio/'`. Le bundle `dist/` est publié sur la branche `gh-pages` (GitHub Pages configuré sur `gh-pages /`).
