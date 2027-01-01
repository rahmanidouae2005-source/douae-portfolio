# Benchmark Comparatif Réel — v22.0.0

Date d'observation passive (Playwright Desktop 1440×900 & Mobile 390×844 + Lighthouse) : **1er janvier 2027**.
Navigation strictement passive, aucune copie de texte, code, photo, logo ou réalisation.

## Sites consultés & accessibilité
- **Mon portfolio (v21.0.1 prod)** — `https://douae-portfolio-chi.vercel.app/` : **Accessible (HTTP 200)** · 1 126 mots · Lighthouse Desktop `100/100/100/100` (LCP 0.4 s), Mobile `99/100/100/100` (LCP 1.5 s).
- **Mohamed Amine El Khattabi** — `https://medamineelkhattabi.me/fr` : **Accessible (HTTP 200)** · 571 mots · 14 sections (20 165 px) · Lighthouse Desktop `97 Perf / 100 A11y / 100 BP / 100 SEO` (LCP 1.3 s, CLS 0).
- **Fatima Zahrae Chakib** — `https://fatima-portfolio-henna.vercel.app/` : **Accessible (HTTP 200)** · 1 327 mots · 7 `<canvas>` · Lighthouse Desktop `98 Perf / 96 A11y / 100 BP / 100 SEO` (LCP 1.1 s, CLS 0.013).
- **Apple (principes uniquement)** — `https://www.apple.com/` (**HTTP 200**), `https://www.apple.com/mac/` (**HTTP 200**), `https://www.apple.com/apple-vision-pro/` (**Inaccessible / timeout réseau** — aucune fonctionnalité non vérifiée ne lui est attribuée).

## Matrice comparative (19 critères)

| Critère | Mon portfolio (v21 prod) | Amine (`medamineelkhattabi.me/fr`) | Fatima (`fatima-portfolio-henna.vercel.app/`) | Meilleure pratique observée | Adaptation proposée (v22) |
| --- | --- | --- | --- | --- | --- |
| **Première impression** | Éditoriale mais portrait réduit en petit médaillon | Immédiate : grand portrait à droite + titre sérif 100 px + pillule contextuelle | Splash plein écran (`CLICK ANYWHERE`) masquant le profil au chargement | Accès instantané au portrait et au positionnement sans barrière (Amine) | Grand portrait authentique (358×385 px) dès le premier écran + signature DR + accès direct CV & Recruteur 30 s |
| **Positionnement** | *The Financial Muse* (poétique) | Ingénieur logiciel / architecture cloud ultra-clair | Finance / Risk / Data Analytics / AI & Forecasting | Positionnement hybride rigueur technique + domaine métier (Amine × Fatima) | **DOUAE RAHMANI — FINANCIAL INTELLIGENCE, BEAUTIFULLY ENGINEERED.** + *From numbers to insights. From insights to decisions.* |
| **Design** | Girly luxury nacré | Dark slate (`#1E2027`) + accents or/ambre éditoriaux | Pearl chaud (`#FBF7F2`) + bordeaux/or féminin luxe | Contraste fort surfaces claires/sombres et espace généreux (Apple + Fatima) | Pearl White `#FCF7FA` + cartes Keynote Midnight Plum `#241A25` + Champagne `#C9A87C` |
| **Typographie** | Cormorant Garamond + Plus Jakarta Sans | `Newsreader` 100 px + verbe italique doré | `Bodoni Moda` 102.4 px sérif éditorial | Grandes titres sérif avec mot-clé italique accentué (Amine + Fatima) | H1 sérif monumental avec *insights.* et *decisions.* en italique bordeaux `#702D4B` |
| **Couleurs** | Ballet Pink / Burgundy / Champagne | Dark slate + or | Ivoire chaud + bordeaux | Palette maîtrisée à 7 jetons haute lisibilité AA | Palette exacte v22 (`#FCF7FA`, `#F5DCE7`, `#DCA5B5`, `#B76E91`, `#702D4B`, `#C9A87C`, `#241A25`) |
| **Animations** | Morph DR + scroll | Scrollytelling long (20 165 px) + micro-transitions | Courbe de marché subtile + 7 canvas | Animations sobres, sans bloquer la lecture ni le LCP (Apple + Amine) | Courbe de marché ultra-subtile en fond, signature DR allégée, `prefers-reduced-motion` strict |
| **Structure des sections** | 5 chapitres | 14 sections séquentielles | 10 liens de navigation | Architecture concise en 5 chapitres à divulgation progressive | Exactement 5 chapitres : `01 About Me`, `02 Expertise`, `03 Selected Work`, `04 Financial Experience`, `05 Contact` |
| **Compétences** | Intelligence Map + outils | Stack technique groupée | Catégories Finance / Risk / Data / AI | Regroupement par familles métier sans pourcentages arbitraires | **Financial Expertise Map** en 6 familles + filtre outils ordonnés (`Python, R, Excel, SPSS, Sage, SIMPL`), zéro % |
| **Présentation des projets** | Cartes + modale courte | Walkthrough d'architecture technique narratif | Projets finance & labos | Études de cas structurées + démonstrateur visuel (Amine + Apple) | 3 projets phares style Keynote + comparateur Avant/Après + **Études de cas en 12 parties** avec pipeline méthodologique |
| **Expériences** | Intégrées dans le parcours | Parcours structuré | Parcours + formations | Chronologie vérifiable reliant expériences, formations et preuves | Timeline d'activité dynamique (TMSA, DRI, STM, EMSI, Forum Assur'Carrière 3e place) |
| **Certifications** | Liste dans le parcours | Badges discrets | Certifications finance | Rattachement direct aux familles de compétences | Certifications IBM & UIUC directement liées aux 6 familles dans la Map + timeline |
| **Technologies** | React / TS / Vite / Three.js | Stack web moderne + Ctrl K | Canvas interactifs | Lazy-loading strict des modules lourds (0 WebGL initial) | 0 `<canvas>` au chargement initial ; Terminal & Expérience chargés à la demande |
| **Interactions** | Multiples mini-apps | Palette `Ctrl+K` + navigation clavier | Labos interactifs | Une expérience pro + une palette clavier utile (Amine) | **DR Financial Terminal (6 modules)** + **The DR Financial Experience** unifiés + `Ctrl+K` |
| **Navigation** | 5 chapitres + CV + Recruteur | 8 liens + `AM` + `CV` + `EN` + `Ctrl K` | 10 liens | 5 destinations principales maximum + raccourcis recruteur | 5 chapitres exacts + `CV` + `Recruteur 30 s` + `FR/EN` + Thème + `...` |
| **Storytelling** | Poétique (Muse + Lettre) | Architecture & démarche ingénieur | Univers financier féminin | Montrer *comment on réfléchit* avant de lister des outils | Section interactive **How I Solve Financial Problems** en 6 étapes (`UNDERSTAND → DECIDE`) |
| **Responsive** | 0 overflow | 0 overflow | 0 overflow | Zéro débordement horizontal sur 1440, 1024 et 390 px | Vérifié par Playwright sur 1440, 1024, 390 px et `reduced-motion` (0 overflow) |
| **Performances** | 100 Desktop / 99 Mobile | 97 Desktop (LCP 1.3 s) | 98 Desktop (LCP 1.1 s) | LCP < 1 s Desktop, CLS = 0 | v22 Preview : **99 Desktop (LCP 0.7 s, CLS 0) / 99 Mobile (LCP 1.8 s, CLS 0)** |
| **Originalité** | Univers DR + expériences | Sobriété technique + `Ctrl+K` | Esthétique finance féminine + courbe | Signature métier immédiatement reconnaissable | DR Financial Terminal (pas un terminal dev) + comparateur visuel Avant/Après + 12-Part Case Studies |
| **Crédibilité professionnelle** | Bonne mais portrait trop petit | Très forte (rigueur technique) | Forte (vocabulaire financier) | Preuves vérifiables, transparence sur les données simulées | Distinction Assur'Carrière 3e place mise en avant, données fictives labellisées, `Non disponible publiquement` honnête |

## Meilleures idées observées chez Amine (`medamineelkhattabi.me/fr`)
1. **Grand portrait authentique dès le Hero (à droite)** avec pillule contextuelle — **Pertinent & adapté** : renforce instantanément la crédibilité recruteur en finance.
2. **Titre éditorial sérif monumental avec verbe italique accentué** — **Pertinent & adapté** : met en relief la signature *From numbers to insights. From insights to decisions.*
3. **Walkthrough technique structuré des projets** — **Pertinent & adapté** : transposé en études de cas financières en 12 parties avec pipeline méthodologique.
4. **Raccourci `Ctrl+K` + accès direct CV et langue dans la barre haute** — **Pertinent & conservé**.
5. **Scroll très long (14 sections / 20 165 px)** — **Non retenu** : trop long pour un recruteur finance qui dispose de 30 secondes.

## Meilleures idées observées chez Fatima (`fatima-portfolio-henna.vercel.app/`)
1. **Identité féminine luxe appliquée à la finance** (palette ivoire/bordeaux/or) — **Pertinent & adapté** dans la palette DR Pearl White / Burgundy / Champagne.
2. **Courbe financière ultra-subtile en arrière-plan du Hero** — **Pertinent & adapté** (SVG léger sans coût WebGL).
3. **Structuration des compétences par domaines métier (Finance, Risk, Data Analytics)** — **Pertinent & adapté** en *Financial Expertise Map* à 6 familles.
4. **Splash screen plein écran (`CLICK ANYWHERE`) au chargement** — **Non retenu** : crée une friction inutile pour les recruteurs et masque le profil.
5. **7 éléments `<canvas>` et 10 liens de navigation** — **Non retenu** : alourdit la navigation et les performances ; v22 limite la nav à 5 chapitres et 0 canvas au chargement initial.
