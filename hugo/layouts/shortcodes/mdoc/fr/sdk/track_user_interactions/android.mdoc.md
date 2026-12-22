## Suivre automatiquement les interactions utilisateur {% #automatically-track-user-interactions %}

{% alert level="info" %}
Si votre application utilise Jetpack Compose, le suivi des actions dans l'interface utilisateur Compose nécessite la bibliothèque Compose dédiée et `enableComposeActionTracking()`. Consultez [Jetpack Compose](/real_user_monitoring/setup/additional_plugins/?platform=android#jetpack-compose).
{% /alert %}

Pour suivre automatiquement les interactions utilisateur (telles que les appuis, les défilements et les balayages) en tant qu'actions RUM, appelez `trackUserInteractions()` lors de la création de votre configuration RUM :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .build()
Rum.enable(rumConfig)
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .trackUserInteractions()
    .build();
Rum.enable(rumConfig);
```

{% /tab %}
{% /tabs %}

Pour ajouter des attributs personnalisés aux événements d'action RUM en fonction du widget avec lequel l'utilisateur a interagi, transmettez un tableau d'implémentations `ViewAttributesProvider` à `trackUserInteractions()`. Pour désactiver le suivi automatique des actions, utilisez `disableUserInteractionTracking()`. Pour obtenir la liste complète des méthodes de configuration RUM, consultez [Paramètres d'initialisation][1].

## Suivre manuellement les actions et envoyer des événements personnalisés {% #manually-track-actions-and-send-custom-events %}

En plus du [suivi automatique des actions](#automatically-track-user-interactions), vous pouvez également suivre des actions utilisateur personnalisées spécifiques (telles que des appuis, des clics et des défilements) avec `RumMonitor#addAction`. Pour un suivi continu des actions (par exemple, le suivi du défilement d'une liste par un utilisateur), utilisez `RumMonitor#startAction` et `RumMonitor#stopAction`.

Le type d'action doit être l'un des suivants : "custom", "click", "tap", "scroll", "swipe", "back".

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes)
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes);
}
```

{% /tab %}
{% /tabs %}

### Suivre les widgets {% #track-widgets %}

Les widgets ne sont pas suivis automatiquement avec le SDK. Pour envoyer manuellement des interactions d'interface utilisateur depuis vos widgets, appelez la Datadog API. [Voir l'exemple][2].

Pour les attributs collectés, consultez [Données collectées][3].

[1]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[2]: https://github.com/DataDog/dd-sdk-android/tree/master/sample/kotlin/src/main/kotlin/com/datadog/android/sample/widget
[3]: /fr/real_user_monitoring/setup/data_collected/?platform=android#action-attributes
