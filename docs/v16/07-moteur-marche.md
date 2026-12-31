# 07 — Moteur de Simulation Financière (`src/engines/marketEngine.ts`)

- **Reproductibilité :** générateur pseudo-aléatoire déterministe Mulberry32 (`createSeededRng(seed)`). Deux exécutions avec la même graine et le même scénario produisent des séries de prix strictement identiques (vérifié par test unitaire).
- **Actifs fictifs (6 secteurs) :** `DRBK` (Banque), `ATLA` (Assurance), `MRTC` (Télécoms), `PNRG` (Énergie), `FINT` (FinTech), `LOGI` (Logistique).
- **Scénarios économiques (7) :** Marché haussier, Marché baissier, Choc inflationniste, Hausse des taux, Crise de liquidité, Choc sectoriel, Reprise économique — chacun muni d'événements macroéconomiques datés, de régimes de volatilité (`calm`, `elevated`, `crisis`) et de multiplicateurs de spread.
- **Carnet d'ordres & exécution :**
  - Priorité stricte prix-temps (achats triés prix décroissant puis horodatage croissant ; ventes triées prix croissant puis horodatage croissant).
  - Ordres au marché (`market`) et à cours limité (`limit`), exécutions partielles réelles en cas de profondeur insuffisante (ex. crise de liquidité), frais de transaction explicites (15 bps).
  - **Conservation stricte :** rejet des quantités ≤ 0, non entières ou NaN, des prix limites ≤ 0, des ventes à découvert non autorisées et des achats excédant les liquidités disponibles (frais inclus). Aucune exécution fictive sans mise à jour réelle du carnet, du cash et des positions.
- **Scoring Trading Day (100 000 MAD virtuels) :** rendement (30 pts) + maîtrise du drawdown (30 pts) + diversification HHI (25 pts) + discipline de coûts (15 pts) − pénalité anti-spéculation en cas de concentration > 75 % sur un actif unique ou dépassement sévère de drawdown.
