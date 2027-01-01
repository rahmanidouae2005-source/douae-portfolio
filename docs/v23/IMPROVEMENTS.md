# Améliorations apportées — v23.0.0 (DOUAE RAHMANI — THE FINANCE EDITION)

## 1. Identité & Direction Artistique
- Signature **« Intelligence, elegantly engineered. »** en Cormorant Garamond monumental, monogramme **DR animé** dont la ligne de base se transforme subtilement en courbe de prix champagne/bordeaux (respecte `prefers-reduced-motion`).
- Compositions éditoriales distinctes par section : Hero split asymétrique, Grand Livre typographique 3 domaines (Expertise), Apple Keynote + Pile 3D spatiale (Selected Work), Workbench macroéconomique (Financial Experience), Enveloppe cachet de cire (Contact).

## 2. Les 3 Innovations Maîtrisées
1. **THE FINANCIAL X-RAY** (`src/components/v23/FinancialXRayV23.tsx`, `src/engines/v23Engines.ts`) :
   - Pile spatiale interactive de **8 couches** en perspective CSS 3D (zéro WebGL, ultra-rapide) + bascule 1 clic **2D / Accordéon mobile**.
   - Alimentée depuis le store central par projet (avec surcharges Admin `xrayOverrides`). Toute couche sans artefact public affiche honnêtement *« Non documenté publiquement »*.
   - Démonstrations interactives contextuelles (courbe CAR illustrative pour l'IPO Cash Plus ; comparateur WACC / levier pour le Montage Financier).
2. **ONE DECISION CHANGES EVERYTHING** (`src/components/v23/OneDecisionV23.tsx`, `src/engines/v23Engines.ts`) :
   - Fusionne Butterfly, Time Machine et comparateur de portefeuille fictif en une expérience grand public intuitive : 1 scénario, 1 curseur d'intensité (σ), 1 profil → onde de propagation 4 étages → comparaison Baseline vs Stressé + **Mode Expert** (formules exactes) + mention explicite *Simulation pédagogique*.
3. **THE DR FINANCIAL TIMES** (`src/components/v23/FinancialTimesModalV23.tsx`, `supabase/004_journal_and_xray.sql`) :
   - Journal éditorial optionnel façon presse financière (ivoire, bordeaux, champagne), relié depuis About Me et le footer (jamais dans la nav principale), automatiquement masqué si 0 brève publiée.
   - Alimenté par le store central + nouvel onglet **DR Financial Times** dans Admin Studio + migration SQL/RLS prête (`journal_entries`, lecture publique `status = 'published'` uniquement, écriture admin).

## 3. Revue défensive de sécurité & synchronisation
- `npm audit --omit=dev` : **0 vulnérabilité**.
- Aucun secret publié dans le dépôt ; CSP stricte préservée dans `vercel.json` ; Web3Forms protégé par honeypot et cooldown.
- **Transparence Supabase** : les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` ne sont pas encore configurées en production, donc la synchronisation distante multi-appareils n'est pas active ; la propagation locale fonctionne dans toute l'application et la migration SQL/RLS `supabase/004_journal_and_xray.sql` est prête dès activation.


## v23.0.1 — Optimisation des performances
- Portrait affiché en AVIF (16 864 octets) avec repli WebP (30 510 octets) et PNG d’origine ; l’image WebP précédente pesait 201 844 octets.
- Polices DM Sans et JetBrains Mono auto-hébergées ; suppression de la feuille Google Fonts bloquante.
- Chargement de Financial X-Ray, One Decision, de la lettre et du contact à l’approche de ces sections ou via la navigation.
- Suppression du rideau d’introduction redondant ; l’animation du monogramme du Hero est conservée.
- Correction du contraste des numéros de rubriques et des noms accessibles de la navigation.
