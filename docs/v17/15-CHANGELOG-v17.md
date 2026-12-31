# CHANGELOG — v17.0.0 ("DR — DESIGNED TO INSPIRE")

**Date :** 31 décembre 2026 · **Branche :** `v17-designed-to-inspire` · **Sauvegarde :** `v16.0.0-pre-v17`

### Sécurité & Confidentialité (P0)
- Suppression complète de `dangerouslySetInnerHTML` (`QrCodeSvg.tsx`, `BusinessCardDownload.tsx`).
- Durcissement `supabase/002_rls_policies.sql` (`set search_path = public, auth` + `revoke` sur `anon`).
- Ajout des en-têtes `COOP` et `CORP` dans `vercel.json`.
- Ajout des limites strictes de longueur formulaire + panneau *Politique de confidentialité* FR/EN.

### Design Apple-inspired & Performance (P1–P2)
- Nouvelle palette centralisée 7 couleurs (`#FBF7F8`, `#F6E1E8`, `#E6B3C5`, `#B76E91`, `#702D4B`, `#C9A87C`, `#201A22`).
- Barre de navigation verre dépoli simplifiée à 6 destinations max.
- Hero éditorial nacré *DR — DESIGNED TO INSPIRE*.
- Chargement dynamique différé de `lenis` hors mobile / `reduced-motion`.

### Expérience Spatiale (P3)
- Évolution vers **DR Spatial Exchange** : surfaces spatiales translucides, graphique en **chandeliers OHLC** calculé sur les séries simulées, et **heatmap sectorielle** interactive cliquable.
