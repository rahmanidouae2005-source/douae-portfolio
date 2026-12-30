# DR — Douae Rahmani Portfolio (v9.0.0 Release Candidate)

> **DR — Feminine Intelligence & Financial Excellence**  
> Portfolio interactif, Pink Financial Tower 3D cinématographique, DOUAE QUEST et DR Admin Studio — conçu pour **Douae Rahmani**, élève-ingénieure en Génie Financier (Option Actuariat & Finance, EMSI Tanger).

- **Site en ligne** : [rahmanidouae2005-source.github.io/douae-portfolio](https://rahmanidouae2005-source.github.io/douae-portfolio/)
- **Digital Twin 3D** : [#digital-twin](https://rahmanidouae2005-source.github.io/douae-portfolio/#digital-twin)
- **DOUAE QUEST** : [#douae-quest](https://rahmanidouae2005-source.github.io/douae-portfolio/#douae-quest)
- **DR Admin Studio** : [#admin](https://rahmanidouae2005-source.github.io/douae-portfolio/#admin)

## Architecture & Points Clés
- **Stack** : React 19, TypeScript 5.7, Vite 6, Tailwind CSS 3, Three.js (lazy-loaded), GSAP, Lenis, Supabase (lazy-loaded uniquement si configuré).
- **Single Source of Truth** : Toutes les sections (Hero, Galerie Projets, Compétences, Timeline, Ask Douae, CV Dynamique, Digital Twin 3D, DOUAE QUEST, Terminal Analyste) lisent `PortfolioStore`.
- **Digital Twin Cinématographique** : Introduction extérieure animée + 3 modes (*Watch My World*, *Play My World* 100 % Point-and-Click, *Quick Explore*) + mode 2D Panorama accessible.
- **Mode Recruteur (30 secondes)** : Accès direct au profil, expériences, projets, compétences et CV PDF sans charger les moteurs 3D ni les jeux.
- **Sécurité & SEO** : 0 vulnérabilité `npm audit`, 0 secret exposé, politiques RLS prêtes pour Supabase, `robots.txt`, `sitemap.xml`, `og-preview.png`, JSON-LD `Person` et `noindex` dynamique sur `#admin`.

## Documentation
- [Rapport d'Audit Final (21 parties)](docs/FINAL-AUDIT-REPORT.md)
- [Changelog (V1 → V9.0.0 RC)](docs/CHANGELOG.md)
- [Guide de Déploiement](docs/DEPLOYMENT.md)
- [Guide d'Administration (DR Admin Studio)](docs/admin-guide.md)
- [Configuration Supabase Cloud](docs/supabase-setup.md)

## v14.0.0 — Fonctionnalités

- **Douae ticker** : bandeau discret sous le hero avec les repères validés (pause au survol / au focus, statique si mouvement réduit).
- **IPO Cash Plus — récit au scroll** (`#ipo-story`) : le graphique des rendements anormaux se construit étape par étape, à partir des valeurs de `src/utils/projectSandboxMath.ts` (données pédagogiques illustratives).
- **Profil en bilan** (`#bilan`) : actif (compétences et projets démontrés), passif (compétences en cours de développement), capitaux propres (valeurs et engagements). Aucun montant.
- **Due diligence recruteur** (`#due-diligence`, dans la vue Recruteur) : cochez des besoins pour voir les projets, compétences et certifications correspondants et pourquoi. Aucun score.
- **Terminal de commande** : bouton « Terminal » dans la barre de navigation ou `Ctrl+Maj+T` (`Cmd+Maj+T` sur Mac). `help` liste les commandes ; `Échap` ferme.
- **Mode nuit de clôture** : troisième thème (icône chandelier dans le sélecteur de thème), mémorisé dans le navigateur.
- **Carte de visite téléchargeable** : en bas de la section Contact (PNG et vCard, sans téléphone ni adresse).
