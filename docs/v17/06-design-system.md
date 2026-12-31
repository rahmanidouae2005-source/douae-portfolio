# 06 — Design System v17 ("DR — DESIGNED TO INSPIRE")

**Signature :** *Elegance in design. Intelligence in finance. Precision in every detail.*

## 1. Palette centralisée (`src/index.css`)
| Token CSS | Nom | Hex | Usage |
|---|---|---|---|
| `--dr-pearl-white` | Pearl White | `#FBF7F8` | Fond principal clair, respiration éditoriale |
| `--dr-soft-blush` | Soft Blush | `#F6E1E8` | Surfaces secondaires douces, dégradés nacrés |
| `--dr-rose-pearl` | Rose Pearl | `#E6B3C5` | Accents subtils, bordures fines |
| `--dr-signature-rose` | Signature Rose | `#B76E91` | Accents interactifs, nom en italique |
| `--dr-burgundy` | Burgundy | `#702D4B` | CTA principaux, titres forts, contrastes AA |
| `--dr-champagne` | Champagne | `#C9A87C` | Filet cadre portrait, repères institutionnels |
| `--dr-midnight-plum` | Midnight Plum | `#201A22` | Encre principale & fond mode sombre |

Couleurs sémantiques financières conservées : **Émeraude (`#10B981`)** pour les gains/achats, **Rose/Carmin (`#E11D48`)** pour les pertes/ventes/stress.

## 2. Typographie & Principes Apple-inspired
- **Titres :** Cormorant Garamond (auto-hébergée, `font-display: optional`, 0 CLS).
- **Corps & UI :** DM Sans / system-ui ; **Données financières :** police monospace avec `tabular-nums`.
- **Surfaces :** barre de navigation translucide (`backdrop-filter: saturate(180%) blur(20px)`), dégradés nacrés discrets, respect strict de `prefers-reduced-motion`.
