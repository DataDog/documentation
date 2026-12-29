{% alert level="info" %}
Le suivi des événements en arrière-plan peut entraîner des sessions supplémentaires, ce qui peut avoir un impact sur la facturation. Pour toute question, [contactez l'assistance Datadog](/help/).
{% /alert %}

Vous pouvez suivre des événements tels que les plantages et les requêtes réseau lorsque votre application est en arrière-plan (par exemple, lorsqu'aucune vue active n'est disponible). Par défaut, `trackBackgroundEvents` est défini sur `false`.

Pour suivre les événements en arrière-plan, définissez `trackBackgroundEvents` sur `true` lorsque vous activez RUM :

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    trackBackgroundEvents: true
  )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
configuration.trackBackgroundEvents = YES;

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

Lorsque l'application quitte le premier plan, RUM arrête la vue actuelle si elle était suivie automatiquement. Les vues démarrées manuellement avec `startView` restent actives. Sans suivi des événements en arrière-plan, les événements suivis alors qu'aucune vue n'est active sont ignorés. Pour plus de détails, consultez [Données collectées][1].

**Remarque** : sur macOS, `trackBackgroundEvents` n'est pas disponible, car les applications macOS ne passent pas en arrière-plan. Une fois la première vue démarrée, les événements suivis alors qu'aucune vue n'est active sont conservés dans une vue nommée `NoActiveView`. Ce comportement est toujours activé, ces événements peuvent donc également entraîner des sessions supplémentaires. Pour plus de détails, consultez [Cycle de vie des applications sur macOS][2].

[1]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#views-instrumentation-versus-app-life-cycle
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#app-life-cycle-on-macos
