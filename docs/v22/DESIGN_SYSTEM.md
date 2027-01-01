# Design System — Apple × Girly Luxury (v22.0.0)

## Palette officielle (7 jetons)
- **Pearl White** : `#FCF7FA` (fond principal clair, surfaces nacrées)
- **Ballet Pink** : `#F5DCE7` (badges doux, surlignages subtils)
- **Dusty Rose** : `#DCA5B5` (bordures nacrées, filets)
- **Signature Rose** : `#B76E91` (accents interactifs, états actifs)
- **Burgundy** : `#702D4B` (CTA primaires, mots-clés italiques éditoriaux)
- **Champagne** : `#C9A87C` (accents pro du DR Financial Terminal & Keynote)
- **Midnight Plum** : `#241A25` (typographie principale, cartes Keynote, Terminal pro)

## Typographie & Hiérarchie
- **Titres éditoriaux** : `Cormorant Garamond` (grand format, contraste romain / italique bordeaux).
- **Corps & UI** : `Plus Jakarta Sans` (lisibilité AA, espacements généreux).
- **Données & Pipelines** : `JetBrains Mono` (badges numérotés `01..06`, formules, terminal).

## Mouvement & Accessibilité
- Transitions fluides sobres, zéro sur-illumination, zéro rangée répétitive de petites cartes.
- Support complet `prefers-reduced-motion: reduce` vérifié par Playwright.
- Contraste AA validé (Lighthouse Accessibility : **100/100** Desktop & Mobile).
