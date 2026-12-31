# 02 — Rapport de Sécurité Défensive (OWASP Top 10 & ASVS)

> **Avertissement méthodologique :** Revue statique défensive + tests locaux autorisés uniquement. Aucune attaque ni scan intrusif sur le site public. Aucune application web ne peut être déclarée « sécurisée à 100 % ».

## 1. Architecture de sécurité & frontières de confiance
```mermaid
flowchart LR
  Visitor["Navigateur Visiteur (Zone non fiable)"] -->|HTTPS + CSP/HSTS| Vercel["Vercel Edge CDN (Static SPA + vercel.json)"]
  Visitor -->|HTTPS POST JSON + Honeypot + Cooldown 30s| Web3Forms["Web3Forms API (Clé publique client)"]
  Web3Forms -->|Email| Gmail["Boîte Gmail Douae"]
  Admin["Douae (Admin, futur)"] -->|HTTPS + Auth + MFA TOTP| SupaAuth["Supabase Auth"]
  SupaAuth -->|JWT auth.uid()| SupaDB["PostgreSQL + RLS (is_portfolio_admin)"]
```

## 2. Synthèse des constats & remédiations
| ID | Risque / OWASP | Composant | Gravité | Statut v17 | Validation / Limite |
|---|---|---|---|---|---|
| SEC-01 | Injection DOM / XSS (`dangerouslySetInnerHTML`) — OWASP A03 | `QrCodeSvg.tsx`, `BusinessCardDownload.tsx` | **Moyen** | **Corrigé** | Remplacé par `QRCode.toDataURL` + `<img>`. `rg dangerouslySetInnerHTML src/` = **0**. |
| SEC-02 | Durcissement `SECURITY DEFINER` (`search_path`) & privilèges `anon` — OWASP A01 | `supabase/002_rls_policies.sql` | **Moyen** | **Corrigé (SQL)** | Ajout `set search_path = public, auth` + `revoke insert, update, delete, truncate ... from anon`. **Non vérifié sur instance distante** (Supabase non connecté). |
| SEC-03 | Validation taille maximale des champs formulaire — OWASP A04 | `FooterContact.tsx` | **Faible** | **Corrigé** | Limites explicites (nom/org 120, email 254, message 2000) + honeypot + cooldown 30 s. Rate-limit serveur géré côté Web3Forms. |
| SEC-04 | Isolation origine / COOP & CORP — OWASP A05 | `vercel.json` | **Faible** | **Corrigé** | Ajout `Cross-Origin-Opener-Policy: same-origin` et `Cross-Origin-Resource-Policy: same-origin`. |
| SEC-05 | Transparence Privacy by Design — RGPD / CNDP | `FooterContact.tsx` | **Faible** | **Corrigé** | Ajout panneau *Politique de confidentialité* FR/EN (zéro cookie traceur, localStorage minimal). |
| SEC-06 | Secrets & clés exposées — OWASP A02 | `src/`, `public/`, `dist/` | **Informatif** | **Vérifié sain** | 0 clé privilégiée (`service_role`, token privé). Clé Web3Forms = clé publique client par conception. |
| SEC-07 | Dépendances — OWASP A06 | `package-lock.json` | **Informatif** | **Vérifié sain** | `npm audit` = **0 vulnérabilité**. Mises à jour majeures (Vite 8, Tailwind 4, TS 7) volontairement différées pour éviter des régressions. |
| SEC-08 | Auth Admin & MFA TOTP — OWASP A07 | Supabase Auth / `AdminStudio` | **Élevé (si activé)** | **Containment actif** | `AdminStudio` désactivé en build public (`#admin` → `#top`). Activation MFA TOTP à faire par Douae lors de la connexion Supabase. |
