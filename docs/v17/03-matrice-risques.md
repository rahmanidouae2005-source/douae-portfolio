# 03 — Matrice des Risques (v17.0.0)

| Risque | Probabilité | Impact | Gravité résiduelle | Mesure en place | Action restante (Douae) |
|---|---|---|---|---|---|
| XSS via injection SVG | Très faible | Moyen | **Faible** | 0 `dangerouslySetInnerHTML` + CSP `script-src 'self'` | Maintenir la règle en revue de code |
| Spam formulaire contact | Moyenne | Faible | **Faible** | Honeypot + cooldown 30 s + limites de taille | Activer restriction de domaine dans Web3Forms |
| Accès non autorisé Admin | Faible | Élevé | **Faible (tant que désactivé)** | `isAdminFeatureEnabled=false` en prod + RLS `is_portfolio_admin()` | Activer MFA TOTP dans Supabase Auth avant mise en prod Admin |
| Confusion Preview vs Production | Faible | Moyen | **Faible** | Branche `v17-designed-to-inspire` dédiée, déploiement Preview isolé | Connecter GitHub à Vercel pour Preview auto par PR |
| Dépendance vulnérable | Faible | Moyen | **Faible** | `npm audit` = 0 vulnérabilité | Exécuter `npm audit` mensuellement |
