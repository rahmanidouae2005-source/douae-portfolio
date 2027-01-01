# Analyse Créative — Techniques observées chez Amine & Adaptation v22.1

Site étudié passivement (Playwright 1440×900 & 390×844) : `https://medamineelkhattabi.me/fr` (1er janvier 2027).
**Règle absolue** : aucune copie de texte, code source, image, logo ou illustration. Reproduction des techniques de craft, de rythme et de micro-interactions dans l'identité **Douae Rahmani — Girly Luxury × Apple × Finance**.

## Techniques créatives observées & adaptations v22.1

| # | Technique observée chez Amine | Effet ressenti | Adaptation v22.1 (Douae Rahmani) | Statut |
| --- | --- | --- | --- | --- |
| **1** | **Hero éditorial + verbe italique rotatif** (`tournent en production / passent à l'échelle / raisonnent`) | Dynamisme immédiat sans surcharge | Verbe italique rotatif sur la signature : *insights.* / *models.* / *strategies.* → *decisions.* (transitions douces, statique en `reduced-motion`) | **Implémentée** |
| **2** | **Portrait grand format + badges flottants + grille révélée au survol** (*« Passez le curseur sur le portrait pour voir la grille en dessous »*) | Effet « waouh » tactile et mémorable | Grand portrait `358×385 px` + 2 badges contextuels flottants (`PFE · FÉV. 2027`, `3e · ASSUR'CARRIÈRE`) + **spotlight curseur révélant une grille financière nacrée** autour du portrait | **Implémentée** |
| **3** | **Bandeau Marquee infini** (`marquee-scroll`, 102 px) sous le Hero | Rythme cinématographique & lecture rapide des expertises | Marquee fluide des disciplines, outils canoniques (`Python · R · Excel · SPSS · Sage · SIMPL`) et distinctions, pause au survol, statique en `reduced-motion` | **Implémentée** |
| **4** | **Navbar morphing en pilule flottante au scroll + barre de progression** | Navigation vivante et aérienne | Barre fixe en haut qui se contracte en **pilule vitrée centrée** au scroll + **barre de progression 2 px** bordeaux→champagne (5 chapitres conservés) | **Implémentée** |
| **5** | **Transitions de sections en feuilles empilées** (`rounded-t-[2rem]` + ombres douces) & **orbes mesh ambiants** (`mesh-float`) | Profondeur éditoriale haut de gamme | Chapitres séparés par des feuilles nacrées / Midnight Plum arrondies + orbes ambiants Ballet Pink / Champagne très subtils | **Implémentée** |
| **6** | **Cartes à spotlight curseur + aimantation douce des CTA** (`--mx`, `--my` CSS sans re-render) | Micro-interactions luxueuses à 60 fps | Spotlight radial Champagne/Rose suivant le curseur sur les cartes Expertise, Keynote et Terminal + léger effet magnétique sur les boutons primaires | **Implémentée** |
| **7** | **Cadran orbital interactif + schémas SVG à flux animé** (`wire-flow`, paquets lumineux) | Visualisation vivante de la méthodologie | **Cadran orbital 6 étapes** (`01 UNDERSTAND → 06 DECIDE`) avec arc rotatif + connecteurs SVG animés à paquets lumineux sur les pipelines projets | **Implémentée** |
| **8** | **Timeline à colonne gauche sticky + ligne verticale lumineuse synchronisée au scroll** | Narration chronologique captivante | Carte sticky gauche (anneau animé + année active + organisation + frise compacte) synchronisée au scroll avec la timeline d'activité (TMSA, DRI, STM, EMSI, Assur'Carrière) | **Implémentée** |
| **9** | **Barre de statut temps réel Tanger (`GMT+0`) + anneau `live-ring`** | Crédibilité et présence professionnelle | Heure locale de Tanger en direct + pastille `live-ring` *Disponible Stage PFE · 1er fév. 2027* dans le Hero & Contact | **Implémentée** |
| **10** | **Smooth scroll Lenis + révélations GSAP ScrollTrigger** | Fluidité cinématographique | Intégration propre de `lenis` + `gsap/ScrollTrigger` (déjà dans le bundle), désactivés automatiquement sous `prefers-reduced-motion: reduce` | **Implémentée** |

## Éléments délibérément NON repris (et pourquoi)
- **Longueur de page de 20 164 px (14 sections)** : trop longue pour un recruteur finance en 30 secondes ; nous gardons exactement les **5 chapitres** concis.
- **Thème sombre par défaut unique** : l'identité signature de Douae est **Pearl White `#FCF7FA` × Ballet Pink × Burgundy × Champagne** (avec thème Midnight Plum disponible en un clic et cartes Keynote sombres pour le contraste).
- **Framing « console développeur » (`amine@tanger:~/mission-control`)** : remplacé par le **DR Financial Terminal** métier finance.
- **Splash ou curseur système masqué** : nous gardons le curseur natif accessible (AA) et utilisons des spotlights non-intrusifs (`pointer-events: none`).
