## Suivre automatiquement les interactions utilisateur {% #automatically-track-user-interactions %}

Le suivi automatique des actions est configuré par plateforme, à partir des ensembles de sources spécifiques à la plateforme :

- **Android** : Appelez `trackUserInteractions()` sur le `RumConfiguration.Builder` pour suivre les appuis, les défilements et les balayages. Le paramètre optionnel `Array<ViewAttributesProvider>` ajoute des attributs personnalisés aux événements d'action RUM en fonction du widget avec lequel l'utilisateur a interagi.
- **iOS** : Appelez `trackUiKitActions()` sur le `RumConfiguration.Builder` pour suivre les événements `UITouch` en tant qu'actions RUM. Pour filtrer ou renommer des actions, transmettez une implémentation de `UIKitRUMActionsPredicate` qui renvoie les paramètres d'action RUM pour les interactions à accepter, ou `null` pour les ignorer. Par défaut, tous les contacts tactiles sont acceptés.

```kotlin
// in common source set
val rumConfig = RumConfiguration.Builder(applicationId)
  .apply {
    platformSpecificSetup(this)
  }
  .build()

internal expect fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
)

// in Android source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    rumConfigurationBuilder.trackUserInteractions()
}

// in iOS source set
internal actual fun platformSpecificSetup(
    rumConfigurationBuilder: RumConfiguration.Builder
) {
    rumConfigurationBuilder.trackUiKitActions()
}
```

Pour la liste complète des méthodes de configuration RUM, consultez [Paramètres d'initialisation][1].

## Suivre manuellement les actions et envoyer des événements personnalisés {% #manually-track-actions-and-send-custom-events %}

En plus du [suivi automatique des actions](#automatically-track-user-interactions), vous pouvez également suivre des actions utilisateur personnalisées spécifiques (telles que des appuis, des clics et des défilements) avec `RumMonitor#addAction`. Pour un suivi continu des actions (par exemple, le suivi du défilement d'une liste par un utilisateur), utilisez `RumMonitor#startAction` et `RumMonitor#stopAction`.

Le type d'action doit être l'un des suivants : "custom", "click", "tap", "scroll", "swipe", "back".

```kotlin
fun onUserInteraction() {
    GlobalRumMonitor.get().addAction(actionType, name, actionAttributes)
}
```

Pour les attributs collectés, consultez [Données collectées][2].

[1]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform#initialization-parameters
[2]: /fr/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
