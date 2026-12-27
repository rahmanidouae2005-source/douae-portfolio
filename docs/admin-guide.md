# Guide d'utilisation — DR Admin Studio

**DR Admin Studio** vous permet d'actualiser votre portfolio sans jamais modifier le code source.

## Accéder à l'administration
- Cliquez sur **Admin** dans la barre de navigation, ou sur **DR Admin Studio** dans la section *DOUAE DIGITAL TWIN*, ou ouvrez directement l'URL avec `#admin`.
- **Avec Supabase configuré** : connectez-vous avec votre email et mot de passe Supabase Auth.
- **Sans Supabase (Mode local)** : le mode démo local permet de tester la synchronisation temps réel entre onglets de votre navigateur via `BroadcastChannel + localStorage`.

## Propagation simultanée (Single Source of Truth)
Lorsque vous ajoutez, modifiez, publiez ou supprimez une **certification**, un **projet**, une **compétence** ou une information du **profil** :
1. Les **compteurs** du Dashboard et de la carte *Digital Twin* s'actualisent immédiatement.
2. La **timeline** et les sections dédiées se mettent à jour.
3. Le **Mur des Certifications du Bureau Virtuel 3D** affiche la mise à jour en direct.
4. Le **CV Dynamique ATS** intègre instantanément la modification (exportable en PDF via *Générer / Imprimer PDF*).
5. **Ask Douae** répond immédiatement avec les nouvelles informations.
6. Les visiteurs déjà connectés reçoivent les changements sans recharger la page.

## Sauvegarde & Historique
- L'onglet **Historique & Backup** conserve l'audit trail des modifications (`content_versions`).
- Utilisez **Exporter JSON** pour conserver une sauvegarde complète ou **Importer et appliquer** pour restaurer un instantané.
