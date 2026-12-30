{% alert level="info" %}
Le suivi des événements en arrière-plan peut entraîner des sessions supplémentaires, ce qui peut avoir une incidence sur la facturation. Pour toute question, [contactez l'assistance Datadog][1].
{% /alert %}

Vous pouvez suivre des événements tels que les plantages et les requêtes réseau lorsque votre application est en arrière-plan (par exemple, lorsqu'aucune vue active n'est disponible).

Pour suivre les événements en arrière-plan, définissez `trackBackgroundEvents` sur `true` dans votre `DatadogRumConfiguration`. Cette option nécessite la version 2.13.0 ou ultérieure du SDK Flutter.

```dart
final configuration = DatadogConfiguration(
  // ...
  rumConfiguration: DatadogRumConfiguration(
    applicationId: '<APPLICATION_ID>',
    trackBackgroundEvents: true,
  ),
);
```

[1]: /fr/help/
