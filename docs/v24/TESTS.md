# Tests exécutés — v24.0.0

## 1. Tests unitaires (`npm test`)
- **Résultat : 62/62 PASS** (268 ms), incluant :
  - `tests/v24Engines.test.ts` : normalisation 100 % / 100 000 MAD, cohérence crise vs croissance, encodage/décodage URL round-trip, authenticité Connect the Dots & Story Mode (zéro C#/VBA), Market Experience (cloche d'ouverture, invariants achat/vente, déterminisme GBM, chocs volatilité, rapport de clôture), Monte-Carlo (`p10 <= p50 <= p90`).

## 2. Revue sécurité & dépendances
- `npm audit --omit=dev` : **0 vulnérabilité** (`info: 0, low: 0, moderate: 0, high: 0, critical: 0`).
- Headers Vercel préservés sur la preview live : `Content-Security-Policy` actif, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`.
- SQL Supabase (`supabase/005_guestbook_and_live_audience.sql`) : RLS activée, lecture publique limitée au statut `approved`, insertion publique forcée en `pending`, modération et contrôle des sessions Live réservés à l'admin authentifié.

## 3. Parcours Playwright réellement exécutés (Chromium)
- **Intro Cinématique :** Skip visible à `t=0` ✅, clic sur le fond ne déclenche pas l'entrée ✅, état vivant après fin sans auto-fermeture ✅, entrée explicite + persistance `localStorage` ✅, rechargement sans réaffichage ✅, bouton « Revoir l'intro » ✅, `prefers-reduced-motion: reduce` (état statique `idle`) ✅, mobile `390×844` sans overflow ✅.
- **RECRUITER (30s) :** CV immédiat ✅, Mode Recruteur 30s ✅.
- **EXPLORER (2 min) :** Monogramme DR morphing + note actuarielle cachée (3 clics) ✅, Visite guidée (Express/Cinématique/Pause/Suivant/Sous-titres/Fermer) ✅, Connect the Dots (filtre domaine + outils canoniques, zéro %) ✅, Touch My Projects (favori local, réaction, comparateur 2 projets, X-Ray 8 couches + 2D) ✅.
- **PLAYER (5 min) :** Build Your Financial World (scénarios Crise/Croissance, mémorisation/comparaison, Effet Papillon) ✅, The Market Experience (cloche d'ouverture, achat virtuel, choc volatilité, rapport de clôture) ✅, Mode Expert (Monte-Carlo + Time Machine) ✅, Hub Public (Défi Audit, Partage/PNG, Livre d'or notice Supabase, Mode Soutenance QR + vote local) ✅.
- **Responsive & intégrité :** `1440×900`, `1024×768`, `390×844` → **0 erreur console, 0 pageerror, 0 image cassée, 0 débordement horizontal**.
