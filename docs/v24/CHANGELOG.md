# Changelog — v24.0.1 (2027-01-01)

Correctifs techniques uniquement, sans changement de design ni de mise en page. Aucune fonctionnalité v25.

- **Accessibilité :** libellés actifs en champagne clair #F5E6CE (au lieu de #C9A87C) dans Connect the Dots, Touch My Projects et Financial X-Ray, pour un contraste AA sur fond bordeaux.
- **Accessibilité :** fenêtre CV — bouton d'impression bordeaux à texte clair, libellé « Sections : » éclairci, barre d'outils en div pour éviter un second bandeau, contenu défilant accessible au clavier.
- **Accessibilité :** lien du logo DR — suppression de l'aria-label qui ne reprenait pas le texte visible (écart label-content-name-mismatch relevé par axe sur ordinateur et tablette).
- **Performance :** particules de l'intro créées après le premier rendu ; mises à jour de la timeline de l'intro limitées à environ 30 images/s ; pourcentage de progression à largeur fixe.
- **Performance :** Connect the Dots, Mode Recruteur et assistant local chargés à la demande ; chapitre 02 différé comme les chapitres suivants ; sections différées en pause tant que l'intro est ouverte.
- **Performance :** polices de repli ajustées aux métriques de Cormorant Garamond pour limiter le décalage de mise en page au chargement des polices.
- **Inchangé :** intro de 12 s et libellés des 3 portes, design, contenus, 5 chapitres et 5 liens. Les brouillons du journal (ft-certifications-draft, ft-tmsa-internship-draft) et le brouillon MEDays restent non publiés. Les fonctions dépendant de Supabase restent désactivées avec leurs mentions.
- **Production :** v24.0.1 remplace v21.0.1. Le tag v21-prod-backup (f28f362) permet le retour arrière.

---

# Changelog — v24.0.0 (2027-01-01)

- **Ajout :** Intro cinématique 4 actes (12s personnalisable, état vivant, 3 portes d'entrée explicites, bouton Revoir l'intro, persistance localStorage, version reduced-motion).
- **Ajout :** Visites guidées unifiées (Express 45s, Cinématique 96s, Libre) avec contrôles complets (Play/Pause, chapitres, plein écran, sous-titres, son optionnel OFF par défaut).
- **Ajout :** Ch01 monogramme DR morphing (+ note actuarielle cachée), sculpture financière réactive, 3 onglets d'identité.
- **Ajout :** Ch02 *Connect the Dots* (graphe de compétences interactif par domaine, zéro %).
- **Ajout :** Ch03 *Touch My Projects* (X-Ray 8 couches 3D/2D, comparateurs Avant/Après, réactions & favoris locaux, comparateur 2 projets).
- **Ajout :** Ch04 *Build Your Financial World* (100 000 MAD, tours 3D/2D, 5 scénarios, Effet Papillon 5 nœuds), *The Market Experience* (cloche d'ouverture, achat/vente, GBM seeded, chocs, rapport de clôture), Mode Expert (Monte-Carlo + Time Machine), Hub Public (Défi Audit, partage URL/PNG, Livre d'or modéré désactivé sans Supabase, Mode Soutenance QR individuel).
- **Ajout :** Schéma SQL + RLS `supabase/005_guestbook_and_live_audience.sql`.
