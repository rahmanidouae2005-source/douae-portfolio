# Limites Connues & Transparence — v22.0.0

1. **Synchronisation distante Supabase inactive** : les variables d'environnement `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` ne sont toujours pas configurées en production/preview. Le store central et DR Admin Studio fonctionnent localement (avec propagation immédiate entre toutes les vues sur l'appareil), mais la synchronisation distante multi-appareils reste inactive tant que ces variables ne sont pas renseignées.
2. **Données de marché simulées** : le DR Financial Terminal et The DR Financial Experience utilisent exclusivement des modèles mathématiques déterministes et des données simulées explicitement labellisées (`SIMULÉ · AUCUN FLUX BOURSIER EN DIRECT`), ainsi qu'un profil CAR illustratif pour l'étude IPO Cash Plus.
3. **Code source / documents projets non publics** : lorsque les dépôts ou rapports complets d'un projet académique ne sont pas publics, la section 12 de l'étude de cas indique honnêtement `Non disponible publiquement`.
4. **Benchmark Apple Vision Pro** : `https://www.apple.com/apple-vision-pro/` a expiré (timeout) lors du crawl Playwright ; seules `apple.com` et `apple.com/mac/` (HTTP 200) ont été retenues pour les principes Apple.
5. **Score SEO Preview (69)** : uniquement causé par l'en-tête `X-Robots-Tag: noindex` ajouté automatiquement par Vercel sur les URLs Preview (100 en production).
6. **MEDays 2026** : ajouté uniquement en tant que brouillon éditable dans Admin Studio (`status: 'draft'`), non publié sur le site public tant que Douae ne l'a pas validé.
