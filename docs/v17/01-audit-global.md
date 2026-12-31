# 01 — Audit Global de l'Existant (v16.0.0 Vercel → v17.0.0)

## 1. Périmètre & version déployée auditée
- **Production Vercel auditée :** `https://douae-portfolio-chi.vercel.app/` (commit `main`: `97cb07d`, sauvegarde créée : tag `v16.0.0-pre-v17`).
- **Branche de travail isolée :** `v17-designed-to-inspire` (production Vercel et `gh-pages` non modifiées avant validation de Douae).
- **Front-end :** React 19, TypeScript 5.9, Vite 6.4, Tailwind CSS 3.4, GSAP 3.12, Lenis 1.1, Lucide React, QRCode.
- **Back-end / Services externes :** Web3Forms (envoi contact direct client-side), Supabase (code client + migrations SQL versionnées dans `supabase/`, mais **non connecté en production**).

## 2. Classification des fonctionnalités (Avant v17)
| Composant / Module | État réel | Décision v17 | Justification |
|---|---|---|---|
| Hero pro + Portrait couleur + Cormorant | Implémenté | **AMÉLIORER** | Élevé vers l'identité *DR — DESIGNED TO INSPIRE* (fond nacré, signature 5 s). |
| Palette & Design Tokens | Implémenté | **AMÉLIORER** | Alignés sur la palette Quiet Luxury 7 couleurs (`#FBF7F8`, `#F6E1E8`, `#E6B3C5`, `#B76E91`, `#702D4B`, `#C9A87C`, `#201A22`). |
| Navigation (7 liens) | Implémenté | **FUSIONNER / SIMPLIFIER** | Réduite à 6 destinations max (Accueil DR, Profil, Projets, Exchange, Quant Lab, Contact) + verre dépoli Apple. |
| QrCodeSvg & BusinessCardDownload | Implémenté (2 `dangerouslySetInnerHTML`) | **REMPLACER** | Remplacé par `QRCode.toDataURL` + `<img>` (0 `dangerouslySetInnerHTML` dans `src/`). |
| FooterContact (Web3Forms) | Implémenté | **AMÉLIORER** | Limites de taille strictes + Politique de confidentialité FR/EN (Privacy by Design). |
| FinancialExchange (v16) | Implémenté | **AMÉLIORER** | Évolué en **DR Spatial Exchange** (surfaces spatiales translucides, chandeliers OHLC réels, heatmap sectorielle cliquable). |
| Quant & Risk Lab (Quant, Actuarial, Risk Time Machine) | Implémenté | **CONSERVER** | Calculs unit-testés + garde-fou `n >= 20` + Data Inspector. |
| Admin Studio & Supabase Sync | Partiel (local uniquement en prod) | **CONSERVER & DURCIR** | Durcissement SQL RLS (`set search_path`, `revoke` sur `anon`) ; synchro distante **NON VÉRIFIÉE** sans projet Supabase actif. |
| Lenis smooth scroll | Implémenté (import synchrone) | **AMÉLIORER** | Import dynamique après idle & désactivé sur mobile / `reduced-motion`. |
