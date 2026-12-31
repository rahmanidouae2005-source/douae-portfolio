# 03 — Anomalies Classées par Priorité

## P0 — Critique
1. **En-têtes HTTP de sécurité absents sur GitHub Pages** (limitation structurelle de l'hébergeur : impossible de définir CSP/HSTS/X-Frame-Options en HTTP). **Action :** création de `vercel.json` prêt pour la migration Vercel.
2. **Absence de configuration Supabase en production** (`VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` non renseignées). **Action :** containment vérifié (`AdminStudio` désactivé en build public, `#admin` redirige vers `#top`), documentation explicite de la configuration externe requise.
3. **Absence de rate-limit côté formulaire de contact** (seul le honeypot existait). **Action :** ajout d'un cooldown client de 30 secondes sur `FooterContact.tsx`.

## P1 — Essentiel
4. **Chunk initial JS trop lourd sur mobile (539 Ko → LCP 4,3 s, TBT 410 ms).** **Action :** lazy-loading de toutes les sections sous la ligne de flottaison + suppression de `three` et des jeux (-41 % de taille globale, TBT mobile réduit de 410 ms à 290 ms, Desktop Lighthouse 98 → 100).
5. **Incohérence de version dans `package.json` (14.0.0 vs 15.1.0).** **Action :** aligné sur `16.0.0`.
6. **Surcharge de navigation & dispersion des expériences.** **Action :** restructuration en 7 destinations claires.

## P2 — Différenciation
7. **Absence de moteur de marché réel, de labo actuariel et de Risk Time Machine.** **Action :** développés en TypeScript pur, couverts par tests unitaires et exposés via `FinancialExchange` et `QuantRiskLab`.

## P3 — Connu / Hors périmètre immédiat
8. **Breakpoint 1024×768 :** la barre de navigation peut se compacter sur certains écrans intermédiaires (non bloquant sur 1440, 390, 360).
9. **Market Universe 3D (Phase 12) :** non implémenté en v16.0.0 afin de préserver la performance mobile et la qualité P0–P2 (documenté en roadmap P3).
