> **Production = v24.0.1 — The Living Portfolio / Ultra Interactive Experience** (branche v24-ultra-interactive, tag v24.0.1, fusionnée dans main). Correctifs techniques d accessibilité et de performance sur v24.0.0, sans changement de design. Retour arrière possible vers v21.0.1 via le tag v21-prod-backup (f28f362). Voir docs/v24/CHANGELOG.md.

> **v24.0.0 — The Living Portfolio / Ultra Interactive Experience** (branche `v24-ultra-interactive`, tag `v24.0.0`, Preview Vercel uniquement — la production reste sur `v21.0.1`). Voir [`docs/v24/`](./docs/v24/CHANGES.md) pour l'audit, le comparatif avant/après, les tests (62/62 + 3 parcours Playwright) et les scores Lighthouse (Mobile Performance 100/100).

# Douae Rahmani — The Finance Edition (`v23.0.1`)

> **Signature :** *Intelligence, elegantly engineered.*

Portfolio professionnel bilingue (FR / EN) de **Douae Rahmani**, élève-ingénieure en 5e année de Génie Financier (option Actuariat & Finance) à l’EMSI Tanger — 3e place au Forum Assur’Carrière 2026 (FMA · Prix Atlantic Re).

## État des versions déployées
| Environnement | Branche / Tag | Version | Statut |
| --- | --- | --- | --- |
| **Production** | `main` (tag `v24.0.1`) | `v24.0.1` | En ligne |
| **Sauvegarde production précédente** | tag `v21-prod-backup` | `v21.0.1` | Conservée pour retour arrière |
| **Preview précédente** | `v22-beautifully-engineered` | `v22.2.1` | Archivée |
| **Preview précédente** | `v23-finance-edition` (tag `v23.0.0`) | `v23.0.0` | Preview Vercel |
| **Preview active** | `v23-finance-edition` (tag `v23.0.1`) | `v23.0.1` | [Preview Vercel](https://douae-portfolio-kavfclgsi-rahmanidouae2005-8679.vercel.app) |

## Les 3 innovations signature (v23.0.0)
1. **The Financial X-Ray** : dissection interactive en 8 couches spatiales CSS 3D (+ fallback 2D/mobile) pour les 3 projets majeurs, avec mention honnête *« Non documenté publiquement »* en l'absence d'artefact public.
2. **One Decision Changes Everything** : expérience macro-portefeuille unifiée (propagation 4 étages, Baseline vs Stressé, Mode Expert, Défi Audit 1 clic) — simulation pédagogique documentée et testée.
3. **The DR Financial Times** : brèves factuelles vérifiées alimentées depuis Admin Studio (et prêtes pour Supabase RLS via `supabase/004_journal_and_xray.sql`), masquées automatiquement si aucune brève n'est publiée.

## Commandes
```bash
npm install
npm test                    # 56 / 56 tests unitaires & calculs financiers
VERCEL=1 npm run build      # Build de production (base "/")
```

Documentation complète dans `docs/v23/` (`BENCHMARK.md`, `KEEP.md`, `REMOVE.md`, `IMPROVEMENTS.md`, `TESTS.md`, `BEFORE_AFTER.md`, `CHANGELOG.md`, `DEPLOY_VERCEL.md`).
