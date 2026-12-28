## Configurer le taux d'échantillonnage des sessions {% #configure-the-session-sample-rate %}

Utilisez `setSessionSampleRate(<sampleRate>)` dans votre configuration RUM pour définir le taux d'échantillonnage des sessions RUM. Le taux d'échantillonnage est un pourcentage compris entre 0 et 100 : `0` signifie qu'aucun événement RUM n'est envoyé, et `100` (la valeur par défaut) signifie que toutes les sessions sont conservées.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .setSessionSampleRate(100.0f)
    .build()
Rum.enable(rumConfig)
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .setSessionSampleRate(100.0f)
    .build();
Rum.enable(rumConfig);
```

{% /tab %}
{% /tabs %}

Vous pouvez ajuster le taux d'échantillonnage des sessions, mais Datadog recommande d'utiliser des [filtres de rétention][1] pour contrôler le volume conservé. Pour obtenir la référence complète des paramètres, consultez [Paramètres d'initialisation][2].

## Récupérer l'ID de session {% #retrieve-the-session-id %}

La récupération de l'ID de session RUM peut être utile pour le dépannage. Par exemple, vous pouvez joindre l'ID de session aux demandes d'assistance, aux e-mails ou aux rapports de bug afin que votre équipe d'assistance puisse retrouver ultérieurement la session utilisateur dans Datadog.

Vous pouvez accéder à l'ID de session RUM au moment de l'exécution sans attendre l'événement `sessionStarted` :

```kotlin
GlobalRumMonitor.get().getCurrentSessionId { sessionId ->
  currentSessionId = sessionId
}
```

[1]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
