# 09 — Protections de Sécurité Implémentées

1. **CSP stricte :** `default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; upgrade-insecure-requests`.
2. **Zéro `dangerouslySetInnerHTML`** dans l'ensemble du code source React.
3. **Isolation Admin :** `AdminStudio` inactif en production sans Supabase ; `#admin` redirige vers `#top`.
4. **PostgreSQL RLS durcie :** `set search_path = public, auth` + `revoke` des écritures sur le rôle `anon`.
5. **Formulaire Web3Forms :** honeypot `botcheck`, validation stricte, limites de taille (120 / 254 / 2000), cooldown client 30 s, succès affiché uniquement après HTTP 200 + `success === true`.
6. **Privacy by Design :** zéro cookie traceur + politique de confidentialité FR/EN accessible en un clic.
