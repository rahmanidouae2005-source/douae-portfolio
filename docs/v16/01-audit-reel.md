# 01 — Rapport d'Audit Réel (Baseline v15.1.0 → v16.0.0)

## 1. État réel identifié avant transformation
- **Dépôt GitHub :** `rahmanidouae2005-source/douae-portfolio`
- **Version déployée avant v16 :** `v15.1.0` (commit `main`: `02027c7`, branche `gh-pages`: `89632d6`, sauvegarde créée : tag `v15.1.0-pre-v16`).
- **Incohérence de versionnement détectée :** `package.json` indiquait encore `"version": "14.0.0"` alors que le site était en `v15.1.0`. Corrigé en `16.0.0`.
- **Dépendances (`npm audit`) :** 0 vulnérabilité (info/low/moderate/high/critical = 0).
- **Taille du build initial (`dist/assets`) :** 2,2 Mo au total, dont un chunk principal `index` de 539 Ko et `DigitalTwinOffice` (Three.js) de 628 Ko.
- **Mesures Lighthouse réelles (baseline v15.1.0 sur le site en ligne) :**
  - Desktop : Performance **98**, Accessibilité **97**, Bonnes pratiques **100**, SEO **100** (FCP 0,7 s, LCP 0,7 s, TBT 40 ms, CLS 0).
  - Mobile : Performance **74**, Accessibilité **97**, Bonnes pratiques **100**, SEO **100** (FCP 1,6 s, LCP 4,3 s, TBT 410 ms, CLS 0).

## 2. Distinction Documenté / Implémenté / Testé / Déployé
| Capacité | Documenté | Implémenté | Testé | Déployé (Production) |
|---|---|---|---|---|
| Hero pro v15.1 (portrait couleur, Cormorant) | Oui | Oui | Oui (Playwright) | Oui |
| PortfolioStore (source centrale + BroadcastChannel) | Oui | Oui | Oui | Oui (mode local) |
| Supabase (schéma SQL + RLS + Sync distante) | Oui (`supabase/*.sql`) | Oui (code prêt) | Non testé en prod (clés absentes) | **Configuration externe requise** (`VITE_SUPABASE_URL` / `ANON_KEY` vides) |
| Enveloppe contact Web3Forms | Oui | Oui (honeypot + cooldown 30 s) | Oui | Oui (clé publique client) |
| DR Financial Exchange + Trading Day + Investigation | Oui (v16) | Oui | Oui (8 tests moteur + E2E) | Oui |
| Quant Lab + Actuarial Lab + Risk Time Machine | Oui (v16) | Oui | Oui (5 tests dédiés + 12 finance) | Oui |
| Market Universe 3D (Phase 12 — P3) | Oui (roadmap) | Non (P3 reporté volontairement) | — | Non |
