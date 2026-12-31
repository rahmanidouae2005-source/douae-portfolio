# 04 — Registre des Corrections Appliquées (v17.0.0)

1. `src/components/QrCodeSvg.tsx` : suppression totale de `dangerouslySetInnerHTML` → rendu sûr `QRCode.toDataURL` + `<img>`.
2. `src/components/BusinessCardDownload.tsx` : suppression totale de `dangerouslySetInnerHTML` → rendu sûr `QRCode.toDataURL` + `<img>`.
3. `src/components/FooterContact.tsx` : limites strictes de longueur (120 / 254 / 2000 caractères), ajout du panneau *Politique de confidentialité* FR/EN, mise à jour de la signature v17.
4. `supabase/002_rls_policies.sql` : ajout de `set search_path = public, auth` sur `is_portfolio_admin()` + `revoke insert, update, delete, truncate on all tables in schema public from anon`.
5. `vercel.json` : ajout de `Cross-Origin-Opener-Policy: same-origin` et `Cross-Origin-Resource-Policy: same-origin` tout en conservant la CSP stricte (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`).
6. `src/index.css` : implémentation complète de la palette Quiet Luxury 7 couleurs + utilitaires Apple (`.dr-apple-header`, `.dr-pearly-hero`, `.dr-spatial-stage`, `.dr-spatial-glass`).
7. `src/components/Navbar.tsx` : simplification à 6 destinations max + barre translucide verre dépoli.
8. `src/components/Hero.tsx` : refonte éditoriale *DR — DESIGNED TO INSPIRE* avec dégradés nacrés tout en conservant le portrait couleur pro et la lisibilité < 5 s.
9. `src/components/FinancialExchange.tsx` : évolution vers **DR Spatial Exchange** avec chandeliers OHLC réels et heatmap sectorielle cliquable.
10. `src/App.tsx` : import dynamique différé de `lenis` (hors mobile et `reduced-motion`).
11. `package.json` : version alignée en `17.0.0`.
