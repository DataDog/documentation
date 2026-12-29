Les Core Web Vitals et les temps de chargement des vues sont collectés dans les processus de rendu par le SDK pour navigateur. Voir [Suivre la latence de l'interface utilisateur avec le SDK pour navigateur][1].

## Métriques de durée personnalisées {% #custom-duration-vitals %}

Dans le processus principal, enregistrez une durée que vous connaissez déjà, ou mesurez-en une entre un appel de démarrage et un appel d'arrêt.

```typescript
import { addDurationVital, startDurationVital, stopDurationVital } from '@datadog/electron-sdk';

addDurationVital('database.migration', {
  startTime: Date.now() - 1_500,
  duration: 1_500,
  context: { database: 'documents' },
});

startDurationVital('document.open', {
  vitalKey: 'document-42',
  context: { source: 'recent-files' },
});
await openDocument();
stopDurationVital('document.open', {
  vitalKey: 'document-42',
  context: { result: 'success' },
});
```

- Les temps sont exprimés en millisecondes.
- Utilisez `vitalKey` pour mesurer des durées qui se chevauchent et qui partagent le même nom. Il identifie la mesure et n'est pas inclus dans l'événement.
- Si vous démarrez une métrique avec les mêmes `name` et `vitalKey` qu'une métrique en attente, la nouvelle mesure remplace celle en attente.
- Le SDK fusionne les options des appels de démarrage et d'arrêt, et les valeurs d'arrêt prévalent. L'arrêt d'une métrique inconnue n'a aucun effet.
- Démarrez et arrêtez une mesure dans le même processus. Pour mesurer des durées dans un processus de rendu, utilisez les API `@datadog/browser-rum` équivalentes.

[1]: /fr/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser
