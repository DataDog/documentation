Pour configurer le consentement au suivi, consultez l'étape **Configurer le consentement au suivi (conformité RGPD)** dans [Installer le SDK Datadog](/real_user_monitoring/setup/install/?platform=kotlin_multiplatform).

Le SDK Kotlin Multiplatform stocke d'abord les événements. Il n'envoie ces événements que lorsque les conditions de la [spécification d'ingestion](/real_user_monitoring/setup/install/?platform=kotlin_multiplatform) sont remplies.

### Effacer toutes les données {% #clear-all-data %}

Vous avez la possibilité de supprimer toutes les données non envoyées stockées par le SDK avec l'API `clearAllData`.

```kotlin
Datadog.clearAllData()
```

### Arrêter la collecte de données {% #stop-data-collection %}

Vous pouvez utiliser l'API `stopInstance` pour empêcher l'instance du SDK de continuer à collecter et à envoyer des données.

```kotlin
Datadog.stopInstance()
```
