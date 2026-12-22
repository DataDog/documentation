## Configurer le taux d'échantillonnage des sessions {% #configure-the-session-sample-rate %}

Définissez `sessionSampleRate` dans l'appel `init` du processus principal pour contrôler le pourcentage de sessions à collecter, de `0` à `100`. `0` ne collecte aucune session, et `100` (par défaut) collecte toutes les sessions.

```typescript
await init({
  // ...
  sessionSampleRate: 80,
});
```

Le processus principal gère les sessions pour lui-même et pour les processus de rendu qui communiquent par son intermédiaire. Les options d'échantillonnage définies dans l'appel `datadogRum.init` du processus de rendu, y compris `sessionPersistence`, sont ignorées.

`sessionReplaySampleRate` et `profilingSampleRate` s'appliquent uniquement aux sessions échantillonnées. Avec `sessionSampleRate: 0`, aucune session ne fait l'objet d'un enregistrement Session Replay ni d'un profilage.

## Arrêter une session {% #stop-a-session %}

Appelez `stopSession` dans le processus principal pour terminer la session en cours, par exemple lorsqu'un utilisateur final se déconnecte d'un appareil partagé ou d'une borne en libre-service. La prochaine interaction d'un utilisateur final dans n'importe quelle fenêtre démarre une nouvelle session.

```typescript
import { stopSession } from '@datadog/electron-sdk';

stopSession();
```

## Expiration de session {% #session-expiration %}

Tous les événements RUM générés pendant une session, depuis le processus principal et les processus de rendu, partagent le même `session.id`. Les fenêtres ouvertes avant que `init` ne soit terminé n'envoient aucune donnée, y compris les interactions qui maintiennent la session active. Si les utilisateurs finaux interagissent uniquement avec de telles fenêtres, la session expire après 15 minutes d'inactivité et aucune nouvelle session ne démarre. Pour plus de détails, consultez [Dépannage][1].

[1]: /fr/real_user_monitoring/reference/troubleshooting/?platform=electron#browser-windows-opened-before-init-completes-are-not-tracked
