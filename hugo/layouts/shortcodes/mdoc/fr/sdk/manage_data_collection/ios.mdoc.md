Le SDK iOS stocke d'abord les événements localement et ne les envoie que lorsque les conditions des [spécifications d'ingestion](/real_user_monitoring/setup/install/?platform=ios) sont remplies.

Pour configurer le consentement au suivi, consultez l'étape **Configurer le consentement au suivi (conformité RGPD)** dans [Installer le SDK Datadog](/real_user_monitoring/setup/install/?platform=ios).

### Effacer toutes les données {% #clear-all-data %}

Vous avez la possibilité de supprimer toutes les données non envoyées stockées par le SDK avec l'API `Datadog.clearAllData()`.

```swift
import DatadogCore

Datadog.clearAllData()
```

### Arrêter la collecte de données {% #stop-data-collection %}

Vous pouvez utiliser l'API `Datadog.stopInstance()` pour empêcher une instance du SDK de continuer à collecter et à envoyer des données. Transmettez un nom d'instance pour arrêter une instance nommée, ou omettez-le pour arrêter l'instance par défaut. En Objective-C, transmettez `nil` pour arrêter l'instance par défaut.

```swift
import DatadogCore

Datadog.stopInstance()
```

L'appel de cette méthode désactive le SDK et toutes les fonctionnalités actives, telles que RUM. Pour reprendre la collecte de données, vous devez réinitialiser le SDK. Vous pouvez utiliser cette API si vous souhaitez modifier les configurations de manière dynamique.
