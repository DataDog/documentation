## Configurer le taux d'échantillonnage de session {% #configure-the-session-sample-rate %}

Utilisez le paramètre `sessionSampleRate` dans `RUM.Configuration` pour contrôler le pourcentage de sessions RUM envoyées à Datadog. La valeur doit être comprise entre `0.0` et `100.0`. Une valeur de `0.0` signifie qu'aucune session n'est envoyée, tandis que `100.0` (la valeur par défaut) signifie que toutes les sessions sont envoyées. Pour la référence complète des paramètres, consultez [Paramètres d'initialisation][1].

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    sessionSampleRate: 100
  )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
configuration.sessionSampleRate = 100;

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

Vous pouvez ajuster le taux d'échantillonnage de session, mais Datadog recommande d'utiliser des [filtres de rétention][2] pour contrôler le volume conservé.

## Récupérer l'ID de session {% #retrieve-the-session-id %}

La récupération de l'ID de session RUM peut être utile pour le dépannage. Par exemple, vous pouvez joindre l'ID de session aux demandes d'assistance, aux e-mails ou aux rapports de bug afin que votre équipe d'assistance puisse retrouver ultérieurement la session utilisateur dans Datadog.

Vous pouvez accéder à l'ID de session RUM au moment de l'exécution sans attendre le rappel `RUM.Configuration.onSessionStart` :

```swift
RUMMonitor.shared().currentSessionID(completion: { sessionId in
  currentSessionId = sessionId
})
```

[1]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#initialization-parameters
[2]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
