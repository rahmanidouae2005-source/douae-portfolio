# 02 — Matrice Conserver / Améliorer / Fusionner / Supprimer

| Fonctionnalité | Objectif | Utilité pro | État réel v15.1 | Qualité visuelle / tech | Impact perf | Décision v16 | Justification |
|---|---|---|---|---|---|---|---|
| Hero professionnel v15.1 | Première impression recruteur | Très élevée | Déployé | Excellente | Faible | **Conserver & enrichir** | Approuvé par Douae ; signature DR Financial Intelligence Platform ajoutée. |
| Monogramme DR, palette girly, FR/EN | Identité de marque | Élevée | Déployé | Excellente | Nul | **Conserver** | Cohérence de marque féminine et institutionnelle. |
| Mode Recruteur + Due Diligence | Lecture 30 s + CV 1 clic | Très élevée | Déployé | Bonne | Faible | **Conserver** | Essentiel pour les recruteurs finance. |
| Galerie projets + IPO Cash Plus | Preuve de compétence | Très élevée | Déployé | Très bonne | Moyen | **Améliorer** | Lazy-loadé + badges explicites Authentique / Étude / Illustratif. |
| Timeline, Bilan, Compétences, CV dynamique | Parcours & livrables | Très élevée | Déployé | Bonne | Faible | **Conserver & fusionner** | Regroupés sous la destination #2 *Profil*. |
| Terminal Analyste & Ask Douae (Douae AI) | Exploration rapide | Élevée | Déployé | Bonne | Faible | **Conserver** | Reliés à PortfolioStore. |
| Enveloppe contact Web3Forms + Carte de visite | Conversion recruteur | Très élevée | Déployé | Très bonne | Faible | **Améliorer** | Ajout d'un cooldown anti-spam 30 s. |
| FinancialLab (Markowitz, VaR, DCF) | Démonstration quant | Très élevée | Déployé | Bonne | Moyen | **Fusionner & enrichir** | Intégré dans *Quant & Risk Lab* avec Actuarial Lab & Risk Time Machine. |
| DigitalTwinOffice / Tour 3D + `three` | Visite d'immeuble 3D | Faible | Déployé | Lourd (628 Ko) | **Très élevé** | **Supprimer & remplacer** | Ascenseurs/couloirs hors sujet ; remplacé par *DR Financial Exchange* (54 Ko). |
| DouaeQuest + Arcade + FinancialChallenge | Mini-jeux / RPG | Faible | Déployé | Hétérogène | Élevé (~220 Ko) | **Supprimer & remplacer** | Trop ludique/éloigné de la finance pro ; remplacé par *The Trading Day* (100 000 MAD). |
| ADayWithDouae, SecretVault, XpHud, Passport, VisitorJourney, FeedbackPanel, LivePresentationMode | Gamification & overlays | Faible | Partiel / redondant | Surcharge UI | Moyen | **Supprimer** | Réduit le bruit visuel, les compteurs artificiels et la dette de maintenance (-17 285 lignes). |
