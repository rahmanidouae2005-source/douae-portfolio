# Portfolio v18.0.0 — DR — THE FINANCIAL GALAXY

> **Signature :** *An entire financial universe. One touch away.*  
> **Clôture :** *DR FINANCIAL GALAXY — Where elegance meets financial intelligence.*

## 1. Résumé exécutif
La version **v18.0.0** (branche `v18-financial-galaxy`, tag `v18.0.0`) remplace définitivement toute trace résiduelle d'ascenseur, d'étages ou de bureaux par une galaxie financière spatiale interactive — **DR — THE FINANCIAL GALAXY** — inspirée par la fluidité et la précision d'Apple Vision Pro, dans une esthétique **Apple × Girly Luxury** (rose poudré, rose nacré, rose gold, champagne, ivoire, bordeaux, prune).

## 2. Audit du code & suppressions réalisées
- Suppression des derniers résidus de navigation bureau/étages : `onOpenOffice` renommé en `onOpenGalaxy` dans `App.tsx`, `Hero.tsx` et `LocalAssistant.tsx`.
- Remplacement du libellé `Mur 3D des certifications` par `DR Financial Galaxy (Achievement World)` dans `LocalAssistant.tsx`.
- Renommage des canaux de synchronisation `douae-digital-twin-sync` / `douae-digital-twin-analytics` en `dr-financial-galaxy-sync` / `dr-financial-galaxy-analytics`.
- Vérification automatisée : **0 mention** d'ascenseur, étage ou couloir dans le rendu DOM final.
- Correction contraste WCAG AA : `--lux-ink-muted` renforcé à `#4A3342` en mode clair (score Accessibility Lighthouse **97/100**).

## 3. Les 6 univers en orbite autour du monogramme DR
1. **Market World** : bourse virtuelle pédagogique (`marketEngine.ts`), cours simulés, heatmap sectorielle, achat/vente virtuel (capital fictif 100 000 MAD), lien direct vers le carnet complet DR Spatial Exchange. Toutes les données sont clairement étiquetées comme simulées.
2. **Quantitative World** : simulations Monte-Carlo, frontière efficiente de Markowitz, corrélations, VaR 95 %, Expected Shortfall (CVaR) et analyse de sensibilité (`quantMath.ts`), paramètres modifiables en direct.
3. **Risk World** : stress tests macroéconomiques, détection d'anomalies dans des dossiers fictifs de contrôle interne et scénario d'investigation jouable.
4. **Actuarial World** : mutualisation (réduction du coefficient de variation), tarification (prime pure / commerciale), pertes agrégées Poisson composé (`actuarialMath.ts`), calculs documentés et testés unitairement.
5. **Achievement World** : projets réels, **3e place au Forum Assur'Carrière 2026 (FMA · Atlantic Re)**, certifications, formations et compétences dans l'ordre exact (**Python, R, Excel, SPSS, Sage, SIMPL**, sans barres de pourcentage arbitraires). **Synchronisation automatique** sur `PortfolioStore` sans aucune duplication dans les composants 3D.
6. **Future World** : vision professionnelle, recherche de **stage PFE de 4 mois dès le 1er février 2027**, CV digital dynamique et coordonnées professionnelles (email + LinkedIn uniquement — jamais de téléphone ni d'adresse postale).

## 4. Trois modes cinématographiques & commandes
- **WATCH MY GALAXY** : visite automatique guidée de **73 secondes** (dans la cible 60–90 s).
- **PLAY MY GALAXY** : aventure facultative **THE DR GALAXY QUEST** (6 missions d'interaction réelle — pas un quiz — 6 artefacts à collecter dans l'inventaire, persistance `localStorage` sous `dr-galaxy-quest-v18`, déblocage final *Golden Horizon*).
- **EXPLORE MY GALAXY** : exploration libre en un clic/toucher, retour à la galaxie en un clic ou via `Escape`.
- Commandes complètes : **Lecture, Pause, Précédent, Suivant, Accueil, bascule 3D/2D, Plein écran**.

## 5. Performance, sécurité & CSP
- **Chargement différé strict** : `Galaxy3DCanvas` (Three.js, **546.44 kB / 136.58 kB gzip**) n'est **jamais téléchargé** au chargement initial (`0 octet` avant le clic visiteur).
- **Alternative 2D** : carte orbitale SVG/HTML accessible activée automatiquement si `prefers-reduced-motion: reduce` ou absence de WebGL.
- **CSP stricte préservée** : Three.js pur sans `'unsafe-eval'` ni `blob:` workers ; `vercel.json` inchangé.
- **Tests unitaires** : **38/38** tests passés (`tests/finance.test.ts`, `tests/v14.test.ts`, `tests/marketEngine.test.ts`, `tests/quantActuarial.test.ts`, `tests/galaxyEngine.test.ts`).
- **QA navigateur (Playwright Desktop 1440×900, Mobile 390×844, Reduced Motion)** : 0 erreur console, 0 erreur page, 0 requête HTTP en échec, 0 débordement horizontal, CLS = 0.
- **Lighthouse (build local dist/)** : Performance 70 (hors compression CDN), Accessibility **97**, Best Practices **100**, SEO **100**.


## 6. Mise à jour v18.1.0 — Enrichissement complet des 6 univers & THE DR GALAXY QUEST
- **Market World** (`MarketWorldPanel.tsx`) : cours animés en direct (+1 séance / Pause), graphique en chandeliers OHLC SVG intégré, 3 indices fictifs (`DRX-6`, `DR-FIN`, `DR-INFRA`), heatmap sectorielle interactive, tableau portefeuille virtuel avec P&L, achat/vente avec choix de quantité (5/10/25/50), 4 événements macro déclenchables et indicateurs Rendement / Volatilité / Sharpe / Max Drawdown.
- **Quantitative World** (`QuantWorldPanel.tsx`) : 4 graphiques SVG instantanés (éventail Monte Carlo 250 trajectoires P10/P50/P90, frontière efficiente de Markowitz avec point optimal ★, histogramme de distribution avec marqueurs VaR 95% / ES 95%, matrice de corrélation 4×4) + table de sensibilité Sharpe (R × σ) + puzzle d'allocation sous budget de risque avec utilisation inter-mondes du *Cristal de la Cloche*.
- **Risk World** (`RiskWorldPanel.tsx`) : matrice dynamique Probabilité × Impact (Normal / Crise), 4 scénarios de stress test avant/après (Fonds propres, Solvabilité, LCR), mission d'investigation jouable sur 3 dossiers fictifs (3 anomalies de contrôle interne à signaler + feedback détaillé + utilisation inter-mondes de la lentille *Prisme de Frontière*).
- **Actuarial World** (`ActuarialWorldPanel.tsx`) : 4 graphiques SVG (fréquence Poisson, sévérité Lognormale, courbe de mutualisation CV(N) = CV₁/√N avec seuil 10%, histogramme des pertes agrégées Poisson composé P95/P99) + formules documentées et testées.
- **Achievement World** (`AchievementWorldPanel.tsx`) : mise en avant 3e place Forum Assur'Carrière 2026 (FMA · Atlantic Re), cartes projets en lévitation ouvrant une étude de cas immersive (Contexte, Méthode, Résultats), certifications et compétences dans l'ordre exact (**Python, R, Excel, SPSS, Sage, SIMPL**), 100% synchronisé sur `PortfolioStore`.
- **Future World & Quête Finale** (`FutureWorldPanel.tsx`) : vision & stage PFE 4 mois dès le 1er février 2027, frise chronologique authentique, CV digital, contact Email + LinkedIn uniquement, assemblage de la Boussole 2027 et **génération locale d'un certificat PNG téléchargeable** (aucune donnée personnelle transmise).
- **Tests unitaires v18.1.0 :** **42/42** tests passés (ajout de `tests/galaxyWorldMath.test.ts`).
