## Activer le suivi des événements en arrière-plan {% #enable-background-event-tracking %}

Vous pouvez suivre des événements tels que les plantages et les requêtes réseau lorsque votre application est en arrière-plan (par exemple, lorsqu'aucune vue active n'est disponible).

Ajoutez l'extrait suivant à votre configuration RUM :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
  // …
  .trackBackgroundEvents(true)
  .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
  // …
  .trackBackgroundEvents(true)
  .build();
```

{% /tab %}
{% /tabs %}

Par défaut, les événements en arrière-plan ne sont pas suivis.

{% alert level="info" %}
Le suivi des événements en arrière-plan peut entraîner des sessions supplémentaires, ce qui peut avoir un impact sur la facturation. Pour toute question, [contactez l'assistance Datadog](https://docs.datadoghq.com/fr/help/).
{% /alert %}
