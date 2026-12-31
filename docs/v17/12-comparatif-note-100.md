# 12 — Audit Comparatif Avant / Après (Note sur 100)

| Critère | Barème | Avant (v16.0) | Après (v17.0) | Justification vérifiable |
|---|---:|---:|---:|---|
| Sécurité & protection des données | /25 | 18 | **22** | 0 `dangerouslySetInnerHTML`, COOP/CORP, limites formulaire, Politique confidentialité, RLS durcie. (-3 pts : Supabase/MFA distant **NON VÉRIFIÉ**). |
| Design & identité visuelle | /20 | 16 | **18** | Palette Quiet Luxury 7 couleurs, verre dépoli Apple, Hero nacré, DR Spatial Exchange. |
| Expérience utilisateur | /15 | 12 | **14** | Navigation allégée à 6 destinations, accès 1 clic CV/Recruteur, clarté < 5 s. |
| Performance | /10 | 8 | **8** | Desktop 100 (LCP 0,4 s, CLS 0), Lenis différé ; LCP mobile encore à optimiser (< 2,5 s visé sur CDN). |
| Qualité du contenu financier | /10 | 9 | **9,5** | Moteurs Quant/Actuariat/Marché unit-testés (35/35) + chandeliers OHLC & heatmap + Data Inspector. |
| Interactivité | /5 | 4,5 | **4,8** | Cloche, carnet, Trading Day, Investigation Room, heatmap & chandeliers cliquables. |
| Responsive & accessibilité | /5 | 4,5 | **4,5** | A11y Lighthouse 97, 0 overflow sur 1440/390/360 + reduced-motion (audit WCAG 2.2 AA complet non certifié). |
| Architecture & maintenabilité | /5 | 4,5 | **4,8** | Code splitting propre, moteurs isolés, zéro dette `dangerouslySetInnerHTML`. |
| Synchronisation & administration | /5 | 2,5 | **2,5** | `PortfolioStore` + cross-tab vérifié ; persistance distante Supabase **NON VÉRIFIÉE** (non connectée). |
| **TOTAL** | **/100** | **79,0** | **88,1** | Progression mesurée de **+9,1 points** ; reste 11,9 pts liés principalement à la config Supabase/MFA externe et au LCP mobile. |
