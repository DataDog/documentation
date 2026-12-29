## Configurer le taux d'échantillonnage des sessions {% #configure-the-session-sample-rate %}

Utilisez le paramètre `sessionSamplingRate` de `DatadogRumConfiguration` pour définir le pourcentage de sessions que le SDK envoie à Datadog, entre `0.0` et `100.0`. La valeur par défaut est `100.0` (toutes les sessions) :

```dart
final configuration = DatadogConfiguration(
    // other configuration...
    rumConfiguration: DatadogRumConfiguration(
        applicationId: '<YOUR_APPLICATION_ID>',
        sessionSamplingRate: 100.0,
    ),
);
```

Vous pouvez ajuster le taux d'échantillonnage des sessions, mais Datadog recommande d'utiliser des [filtres de rétention][1] pour contrôler le volume conservé. Pour consulter la référence complète des paramètres, consultez [Paramètres d'initialisation][2].

## Récupérer l'ID de session {% #retrieve-the-session-id %}

La récupération de l'ID de session RUM peut être utile pour le dépannage. Par exemple, vous pouvez joindre l'ID de session aux demandes d'assistance, aux e-mails ou aux rapports de bug afin que votre équipe d'assistance puisse retrouver ultérieurement la session utilisateur dans Datadog.

Vous pouvez accéder à l'ID de session RUM au moment de l'exécution sans attendre l'événement `sessionStarted` :

```dart
final sessionId = await DatadogSdk.instance.rum?.getCurrentSessionId();
```

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter#initialization-parameters
