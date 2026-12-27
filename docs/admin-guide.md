# Guide d'Administration — DR Admin Studio (v9.0.0 RC)

## Accès à l'espace administrateur
- Ouvrir `https://rahmanidouae2005-source.github.io/douae-portfolio/#admin` (ou cliquer sur le bouton cadenas **Admin** dans la barre de navigation).
- Dès l'ouverture, la page injecte automatiquement `<meta name="robots" content="noindex, nofollow">` afin que l'interface d'administration ne soit jamais indexée.

## Deux modes de fonctionnement (clairement distingués)
1. **Mode Local Sandbox (par défaut sans Supabase)** :
   - Connexion en 1 clic sur le navigateur courant (`sessionStorage`).
   - Sauvegarde dans `localStorage` et **synchronisation temps réel entre onglets** du même navigateur via `BroadcastChannel`.
   - Aucun visiteur externe ne voit vos brouillons locaux.
2. **Mode Supabase Cloud (lorsque `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` sont configurés)** :
   - Authentification email/mot de passe vérifiée par `public.admin_users` + politiques RLS strictes (`status = 'published'` seul visible au public).
   - Synchronisation **multi-appareils temps réel** via Supabase Realtime.

## Actions disponibles dans DR Admin Studio
- **Ajouter / Modifier / Supprimer** : Projets, Certifications, Compétences, Parcours (Expériences & Formations), Profil, Distinctions, Liens Missions ↔ Projets.
- **Archiver / Désarchiver en 1 clic** : Icône archive sur chaque projet, certification ou compétence — masque immédiatement l'élément du site public sans le supprimer.
- **Réorganiser (Monter / Descendre)** : Flèches ↑ / ↓ pour ajuster l'ordre d'affichage en temps réel dans la galerie, le CV dynamique et le Digital Twin.
- **Prévisualiser & Publier** : Contrôle du statut (`published`, `draft`, `archived`) et aperçu direct de l'apparence (3 thèmes + ambiance par défaut de la Tour 3D).
- **Historique & Restauration en 1 clic** : Les 10 dernières modifications conservent un instantané complet restaurable en un clic dans l'onglet **Sauvegarde**.
- **Exporter / Importer JSON & Réinitialiser** : Téléchargement d'une archive JSON complète de vos données et restauration possible à tout moment.
