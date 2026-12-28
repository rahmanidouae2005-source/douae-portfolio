# Changelog — DOUAE RAHMANI PORTFOLIO

Toutes les évolutions majeures du portfolio, du socle initial jusqu'à la version **v9.0.0 Release Candidate**.

## [10.0.4] — 2026-12-28 (Envoi du formulaire via Web3Forms)
- **Formulaire de contact** : FormSubmit (serveurs en timeout) est remplacé par Web3Forms (POST https://api.web3forms.com/submit, clé d’accès publique côté client). Le message arrive directement dans rahmanidouae2005@gmail.com, avec replyto = e-mail du visiteur pour répondre d’un clic. L’entreprise / organisation (optionnelle) est ajoutée à la fin du message.
- Champ anti-spam invisible renommé botcheck. Succès affiché uniquement si la réponse HTTP est OK et success === true. Enveloppe digitale, validation, état de chargement, secours Gmail Web / mailto: et boutons rapides inchangés.

## [10.0.3] — 2026-12-28 (Retour de l’enveloppe digitale)
- **Enveloppe interactive restaurée** dans la section Contact : fermée par défaut, sceau de cire bordeaux / rose gold « DR », rabat animé et lettre qui se soulève, bouton « Ouvrir l’enveloppe » / « Open Envelope », en-tête « Carte de correspondance » et accent botanique (style v9). Clic sur le sceau ou sur le bouton pour ouvrir ; « Refermer » referme l’enveloppe. Ouverture instantanée si les animations sont désactivées ou si `prefers-reduced-motion` est actif.
- **Envoi direct vers Gmail conservé (v10.0.2)** : POST FormSubmit AJAX, `_replyto`, validation, état de chargement, confirmation honnête, secours Gmail Web / messagerie, et boutons rapides (mailto, Copier, Écrire via Gmail, LinkedIn, Télécharger le CV).
- Mobile : `scroll-mt-24` sur la carte enveloppe pour que l’en-tête reste sous la barre de navigation fixe, et marge basse supplémentaire sur mobile.

## [10.0.2] — 2026-12-28 (Contact direct vers Gmail)
- **Formulaire de contact** : l’envoi ne passe plus par l’application de messagerie du visiteur (`mailto:`). Le formulaire envoie un POST JSON vers FormSubmit (`https://formsubmit.co/ajax/rahmanidouae2005@gmail.com`) avec `_replyto` = e-mail du visiteur, afin que Douae puisse répondre directement depuis Gmail.
- Succès affiché uniquement si la réponse HTTP est OK et `success` vaut `true` / `"true"`. En cas d’échec : alerte honnête + liens de secours « Ouvrir dans Gmail Web » et `mailto:`, texte conservé.
- Champ honeypot `_honey`, état « Envoi en cours... », actions rapides conservées + « Écrire via Gmail ».
- Activation unique : au tout premier envoi réel, FormSubmit envoie à `rahmanidouae2005@gmail.com` un e-mail avec le bouton **Activate Form**, à cliquer une seule fois.

## [9.0.0] — 2026-12-27 (Final Audit & Release Candidate)
### Corrigé (P0 / P1)
- **Performance & Bundle** : Lazy-loading dynamique de `@supabase/supabase-js` dans `src/services/supabaseClient.ts` et `src/services/analytics.ts` — le bundle principal `index.js` passe de **803 Ko → 579 Ko (-224 Ko brut / -61 Ko gzipped)** et le transfert JS initial de **309 Ko → 248 Ko (-19,7 %)**.
- **Stabilité visuelle (CLS)** : Passage des Google Fonts en `display=optional` + dimensions explicites (`width`, `height`, `fetchPriority="high"`) sur le portrait Hero — CLS ramené à **0.000** sur `360×800`, `768×1024` et `1024×768`.
- **Single Source of Truth (100 %)** : Suppression des derniers imports statiques de `portfolioData.ts` dans `DouaeQuestModal.tsx`, `AnalystTerminal.tsx`, `FeedbackPanel.tsx` et `FinancialChallenge.tsx` — tous les composants consomment désormais `usePortfolioStore()`.
- **Design System Girly 360°** : Remplacement des **120 dernières classes froides** (`slate-*`, `cyan-*`, `sky-*`, `blue-*`, `indigo-*`) dans `AdminStudio.tsx` (109) et `Navbar.tsx` (11) ainsi que des couleurs froides `#22D3EE` / `#818CF8` dans `FinancialChallenge.tsx` et `#0b132b` dans `DouaeQuestModal.tsx`.
- **Admin Studio complet** : Ajout des contrôles **Réorganiser (Monter / Descendre)**, **Archiver / Désarchiver en 1 clic**, **Restaurer une version antérieure** (instantanés complets sur les 10 dernières versions) et balise dynamique `<meta name="robots" content="noindex, nofollow">` dès l'ouverture de `#admin`.
- **SEO & Identité Digitale** : Ajout de `public/robots.txt`, `public/sitemap.xml`, `public/og-preview.png` (1200×630), `<link rel="canonical">`, Open Graph / Twitter Cards complets et données structurées **JSON-LD `Person`**.
- **Accessibilité (WCAG 2.1 AA)** : Ajout du lien d'évitement clavier *« Aller au contenu principal »* (`sr-only focus:not-sr-only`) en tête de `App.tsx`.
- **Hygiène des dépendances** : Déplacement de `@types/qrcode` et `@types/three` vers `devDependencies`.

## [8.0.0] — 2026-12-27 (DR — My World, Your Experience)
- Introduction cinématographique extérieure de la Tour DR avec portes coulissantes rose gold.
- Mode 1 **Watch My World** (film temps réel en 10 scènes ~73 s avec lecteur vidéo, chapitres, sous-titres FR/EN, narration optionnelle).
- Mode 2 **Play My World** (100 % Point-and-Click sans clavier imposé, halos rose gold, 3 clés, 4 fragments DR, inventaire, puzzle du Secret Vault).
- Mode 3 **Quick Explore** + mode 2D Panorama / mouvement réduit.

## [7.0.0] — 2026-12-26 (DR — The Pink Intelligence Empire)
- Refonte complète de la palette luxe girly (*Pearl Pink*, *Ballet Rose*, *Signature Pink*, *Deep Rose*, *Burgundy*, *Champagne Gold*, *Midnight Plum*) et 3 thèmes (*Ballet Rose*, *Burgundy Elegance*, *Midnight Muse*).
- Remplacement du bureau virtuel par la **Pink Financial Tower 3D** à 8 espaces interconnectés et 3 ambiances lumineuses.
- Réintégration de **DOUAE QUEST** aux couleurs de la marque.

## [6.0.0] — 2026-12-25 (DOUAE QUEST — The Rise of a Financial Engineer)
- Jeu d'aventure 2D complet avec avatar stylisé de Douae, 6 mondes, pouvoirs, sauvegarde locale et classement.

## [5.0.0] — 2026-12-22 (DR Admin Studio & Synchronisation Centrale)
- Store centralisé `PortfolioStore`, schéma SQL Supabase (18 tables + politiques RLS), synchronisation locale `BroadcastChannel` + support Realtime cloud, CV dynamique et export/import JSON.

## [1.0.0 – 4.0.0] — 2026-11 / 2026-12
- Socle React + TypeScript + Tailwind + Three.js, études de cas actuarielles/financières vérifiées, Mode Recruteur, Laboratoire Financier, Terminal Analyste, QR Code et déploiement GitHub Pages.
