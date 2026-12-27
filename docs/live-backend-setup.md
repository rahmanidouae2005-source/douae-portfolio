# Configuration optionnelle du backend Live Presentation Mode (Firebase Realtime Database)

Le mode **Live Presentation Mode** fonctionne immédiatement sans aucun backend en **Mode démonstration local** (synchronisation entre onglets du même navigateur via `localStorage` + `BroadcastChannel`, sans jamais simuler de faux votes ni de faux participants).

Pour permettre à un public réel de voter depuis son téléphone lors d'une soutenance ou d'une présentation en salle, vous pouvez connecter gratuitement une base **Firebase Realtime Database** en 3 étapes :

## 1. Créer une Firebase Realtime Database
1. Ouvrez [console.firebase.google.com](https://console.firebase.google.com/) et créez un projet gratuit (plan Spark).
2. Dans **Build → Realtime Database**, créez une base (région Europe `europe-west1` recommandée).
3. Copiez l'URL de la base, par exemple :
   `https://mon-projet-default-rtdb.europe-west1.firebasedatabase.app`

## 2. Configurer des règles minimales sécurisées (validation & anti-abus)
Dans l'onglet **Rules** de Firebase Realtime Database :

```json
{
  "rules": {
    "sessions": {
      "$sessionCode": {
        ".read": true,
        ".write": "newData.child('code').isString() && newData.child('code').val().length == 4"
      }
    }
  }
}
```

## 3. Injecter la variable d'environnement au build (sans jamais committer de secret)
- **En local** : créez un fichier `.env.local` (ignoré par git) contenant :
  ```bash
  VITE_FIREBASE_DATABASE_URL=https://mon-projet-default-rtdb.europe-west1.firebasedatabase.app
  ```
- **Sur GitHub Pages (GitHub Actions)** : ajoutez `VITE_FIREBASE_DATABASE_URL` dans *Settings → Secrets and variables → Actions → Variables*, puis relancez le build `npm run build`.

Une fois cette variable définie, le badge du Live Presentation Mode passe automatiquement de **Mode démonstration local** à **Sync temps réel active**.
