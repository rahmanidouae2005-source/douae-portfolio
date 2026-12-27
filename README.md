# Douae Rahmani — Next-Generation Financial Intelligence Portfolio

Portfolio interactif nouvelle génération conçu pour **Douae Rahmani**, élève-ingénieure en 5e année de Génie Financier (Option Actuariat & Finance, EMSI Tanger), disponible pour un **stage PFE de 4 mois dès le 1er février 2027**.

**Site en ligne :** [https://rahmanidouae2005-source.github.io/douae-portfolio/](https://rahmanidouae2005-source.github.io/douae-portfolio/)

## Architecture technique

- **React 19 + TypeScript + Vite** (`base: '/douae-portfolio/'`)
- **Tailwind CSS** (système de design Dark/Light, Bento Grid, glassmorphism maîtrisé, spotlight dynamique)
- **GSAP (ScrollTrigger) + Lenis** (animations fluides respectant `prefers-reduced-motion`)
- **Lucide React** (iconographie vectorielle)
- **Moteur mathématique pur (`src/utils/financeMath.ts`)** : Markowitz, Box-Muller GBM Monte-Carlo VaR/CVaR, VAN/TRI Newton-Raphson & sensibilité WACC, Matrice des risques 5×5

## Modules interactifs

1. **Hero 3D Financial Intelligence** : sphère de nœuds 3D interactive réagissant à la souris, disponibilité PFE, distinction 3e place Forum Assur'Carrière, CTAs rapides.
2. **Immersive Experience | Recruiter Mode** : bascule instantanée vers une synthèse exécutive lisible en 10 secondes.
3. **Professional Intelligence Dashboard** : compteurs réels calculés sur les données du CV, répartition par domaine filtrable et progression chronologique.
4. **Skills Intelligence Map** : cartographie cliquable par domaine reliant chaque compétence aux outils, stages, projets, certifications et preuves CV.
5. **Project Intelligence Center** : recherche instantanée, filtres multicritères (type, domaine, outil) et modale d'étude de cas structurée en 10 sections.
6. **Financial Interactive Lab** : 4 simulateurs temps réel (Frontière Efficiente Markowitz, VaR/CVaR & Monte-Carlo, VAN/TRI & sensibilité WACC, Matrice Risques 5×5), clairement identifiés comme données pédagogiques simulées.
7. **Parcours Académique & Certifications** : timeline animée, mise en avant de la 3e place aux Olympiades Forum Assur'Carrière (FMA, nov. 2026), 5 certifications et engagements.
8. **Command Palette (`Ctrl+K` / `Cmd+K`) & Assistant Local** : navigation globale instantanée et assistant Q&R 100 % local basé sur les données réelles du CV (aucune clé API externe).

## Lancement en local

```bash
npm install
npm run dev
```

## Compilation & prévisualisation

```bash
npm run build
npm run preview
```

## Déploiement GitHub Pages

Le dépôt inclut le workflow `.github/workflows/deploy.yml` configuré avec `base: '/douae-portfolio/'`. À chaque `git push` sur `main`, GitHub Actions compile automatiquement `dist/` et déploie le site sur GitHub Pages.
