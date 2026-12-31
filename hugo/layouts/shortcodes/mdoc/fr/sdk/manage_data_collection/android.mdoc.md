Pour configurer le consentement au suivi, consultez l'étape **Configurer le consentement au suivi (conformité RGPD)** dans [Installer le SDK Datadog](/real_user_monitoring/setup/install/?platform=android).

Le SDK Android stocke d'abord les événements et ne les envoie que lorsque les conditions des [spécifications d'ingestion](/real_user_monitoring/setup/install/?platform=android) sont remplies.

### Effacer toutes les données {% #clear-all-data %}

Pour supprimer toutes les données non envoyées stockées par le SDK, appelez `Datadog.clearAllData()` :

```kotlin
Datadog.clearAllData()
```

### Arrêter la collecte de données {% #stop-data-collection %}

Pour empêcher une instance du SDK de collecter et d'envoyer davantage de données, appelez `Datadog.stopInstance()`. Transmettez un nom d'instance pour arrêter une instance nommée, ou omettez-le pour arrêter l'instance par défaut :

```kotlin
Datadog.stopInstance()
```

### Contrôler l'accumulation d'événements {% #control-event-buildup %}

De nombreuses opérations, telles que le traitement des données et les E/S d'événements, sont mises en file d'attente dans des threads d'arrière-plan afin de gérer les cas limites où la file d'attente devient si longue qu'elle risque d'entraîner des retards de traitement, une utilisation élevée de la mémoire ou des erreurs « Application ne répond pas » (ANR).

Vous pouvez contrôler l'accumulation d'événements dans le SDK avec l'API `setBackpressureStrategy`. Cette API ignore les nouvelles tâches si une file d'attente atteint 1 024 éléments.

```kotlin
fun setBackpressureStrategy(backpressureStrategy: BackPressureStrategy): Builder {
    coreConfig = coreConfig.copy(backpressureStrategy = backpressureStrategy)
    return this
}
```

Consultez un [exemple d'utilisation de cette API](https://github.com/DataDog/dd-sdk-android/blob/eaa15cd344d1723fafaf179fcebf800d6030c6bb/sample/kotlin/src/main/kotlin/com/datadog/android/sample/SampleApplication.kt#L279).
