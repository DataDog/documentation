## Collecte automatisée des ressources {% #automated-resource-collection %}

Utilisez le package [Datadog Tracking HTTP Client][1] pour activer le suivi automatique des ressources et des appels HTTP depuis vos vues.

Ajoutez le package à votre `pubspec.yaml` et ajoutez ce qui suit à votre fichier d'initialisation :

```dart
final configuration = DatadogConfiguration(
  // configuration
  firstPartyHosts: ['example.com'],
)..enableHttpTracking()
```

**Remarque** : Le Datadog Tracking HTTP Client modifie [`HttpOverrides.global`][2]. Si vous utilisez votre propre `HttpOverrides` personnalisé, vous devrez peut-être hériter de [`DatadogHttpOverrides`][3]. Dans ce cas, vous n'avez pas besoin d'appeler `enableHttpTracking`. Les versions de `datadog_tracking_http_client` >= 1.3 vérifient la valeur de `HttpOverrides.current` et l'utilisent pour la création du client ; vous n'avez donc besoin d'initialiser `HttpOverrides.global` qu'avant d'initialiser Datadog.

Pour activer le [tracing distribué][4] Datadog, définissez la propriété `DatadogConfiguration.firstPartyHosts` dans votre objet de configuration sur un domaine qui prend en charge le tracing distribué. Vous pouvez également modifier le taux d'échantillonnage pour le tracing distribué en définissant `traceSampleRate` sur votre `DatadogRumConfiguration`.

- `firstPartyHosts` ne prend pas en charge les caractères génériques, mais correspond à tous les sous-domaines d'un domaine donné. Par exemple, `api.example.com` correspond à `staging.api.example.com` et `prod.api.example.com`, mais pas à `news.example.com`.
- `DatadogRumConfiguration.traceSampleRate` définit un taux d'échantillonnage par défaut de 20 %. Si vous souhaitez que toutes les requêtes de ressources génèrent une trace distribuée complète, définissez cette valeur sur `100.0`.

Si votre application effectue des appels réseau à partir d'un isolate en arrière-plan, appelez `attachToBackgroundIsolate` depuis cet isolate pour continuer à suivre ces ressources automatiquement. Les packages autres que le Tracking HTTP Client, tels que `http` ou Dio, doivent être réinitialisés sur l'isolate en arrière-plan. Pour plus de détails, consultez [Suivi depuis les isolates en arrière-plan][5].

### Ajouter des attributs personnalisés aux ressources suivies automatiquement {% #add-custom-attributes-to-automatically-tracked-resources %}

Pour les ressources suivies par `datadog_tracking_http_client`, implémentez `DatadogTrackingHttpClientListener` afin d'attacher des attributs personnalisés à des événements de ressource RUM individuels. Transmettez l'écouteur à `enableHttpTracking(clientListener: ...)` avant d'initialiser le SDK.

Les rappels `requestStarted` et `responseFinished` reçoivent la même carte `userAttributes` mutable pour chaque ressource. Ajoutez ou mettez à jour des attributs dans l'un ou l'autre rappel. Seuls les attributs restants après `responseFinished` sont envoyés à Datadog pour cette ressource.

```dart
import 'dart:io';

import 'package:datadog_tracking_http_client/datadog_tracking_http_client.dart';

class ResourceAttributesListener implements DatadogTrackingHttpClientListener {
  @override
  void requestStarted({
    required Object resourceKey,
    required HttpClientRequest request,
    required Map<String, Object?> userAttributes,
  }) {
    userAttributes['request_host'] = request.uri.host;
  }

  @override
  void responseFinished({
    required Object resourceKey,
    required HttpClientResponse response,
    required Map<String, Object?> userAttributes,
    Object? error,
  }) {
    userAttributes['response_status'] = response.statusCode;
  }
}

// Add the listener to your configuration before initializing the SDK.
configuration.enableHttpTracking(
  clientListener: ResourceAttributesListener(),
);
```

### Capturer les en-têtes de ressource {% #capture-resource-headers %}

Lors du suivi automatique des ressources, vous pouvez capturer les en-têtes de requête et de réponse HTTP sur les ressources RUM en définissant `trackResourceHeaders` sur `DatadogRumConfiguration`. Cette option s'applique à tous les clients de suivi HTTP Datadog (Tracking HTTP Client, `DatadogClient`, Dio Interceptor et GQL Link), mais ne s'applique pas au gRPC Interceptor. Cette option est désactivée par défaut.

Les en-têtes capturés apparaissent sur l'événement de ressource RUM sous `resource.request.headers` et `resource.response.headers`. Vous pouvez effectuer des requêtes sur ces en-têtes dans le RUM Explorer.

```dart
DatadogRumConfiguration(
  applicationId: '<rum-application-id>',
  trackResourceHeaders: ResourceHeadersExtractor(),
)
```

Sans argument, `ResourceHeadersExtractor` capture un ensemble prédéfini d'en-têtes sécurisés :

| Direction | En-têtes |
|-----------|---------|
| Requête | `cache-control`, `content-type` |
| Réponse | `age`, `cache-control`, `content-encoding`, `content-length`, `content-type`, `etag`, `expires`, `server-timing`, `vary`, `x-cache` |

Pour capturer des en-têtes supplémentaires en plus des en-têtes prédéfinis, transmettez-les via `captureHeaders`. Pour ignorer les valeurs par défaut, définissez `includeDefaults: false`.

```dart
DatadogRumConfiguration(
  applicationId: '<rum-application-id>',
  trackResourceHeaders: ResourceHeadersExtractor(
    captureHeaders: ['x-request-id', 'x-custom-header'],
  ),
)
```

{% alert level="info" %}
Les en-têtes sensibles, tels que les jetons et les clés d'API, sont automatiquement filtrés, même si vous les listez explicitement.
{% /alert %}

### Suivi des ressources provenant d'autres packages {% #track-resources-from-other-packages %}

Bien que le [Datadog Tracking HTTP Client][1] puisse suivre la plupart des appels réseau courants dans Flutter, Datadog fournit des packages pour l'intégration dans des bibliothèques réseau spécifiques, notamment gRPC, GraphQL et Dio. Pour plus d'informations sur ces bibliothèques, consultez [Bibliothèques intégrées Flutter][6].

### Vérifier les hosts propriétaires {% #check-first-party-hosts %}

Pour déterminer si un host spécifique est un host propriétaire, utilisez `isFirstPartyHost` :

```dart
var host = 'example.com';
if (DatadogSdk.instance.isFirstPartyHost(host)) {
  print('$host is a first party host.');
}
```

## Collecte manuelle des ressources {% #manual-resource-collection %}

En plus du suivi automatique des ressources, vous pouvez suivre des ressources personnalisées spécifiques telles que des requêtes réseau ou des API de fournisseurs tiers en utilisant les [méthodes suivantes][7] :

- `DatadogSdk.instance.rum?.startResource`
- `DatadogSdk.instance.rum?.stopResource`
- `DatadogSdk.instance.rum?.stopResourceWithError`
- `DatadogSdk.instance.rum?.stopResourceWithErrorInfo`

Pour associer des attributs personnalisés à une ressource individuelle, transmettez une carte d'attributs à `startResource` ou `stopResource`. Les attributs sont des arguments positionnels facultatifs. Pour `stopResource`, transmettez la taille de la ressource, ou `null` si elle est inconnue, avant la carte d'attributs.

Par exemple :

```dart
// in your network client:

DatadogSdk.instance.rum?.startResource(
    "resource-key",
    RumHttpMethod.get,
    url,
    {'image_source': 'catalog'},
);

// Later

DatadogSdk.instance.rum?.stopResource(
    "resource-key",
    200,
    RumResourceType.image,
    null,
    {'cache_hit': false},
);
```

L'`String` utilisé pour `resourceKey` dans les deux appels doit être unique pour la ressource concernée afin que le SDK Datadog pour Flutter puisse faire correspondre le début du chargement d'une ressource à sa fin. Si la requête échoue, utilisez `stopResourceWithErrorInfo` à la place.

Pour les attributs collectés pour les ressources, consultez [Données collectées][8].

[1]: https://pub.dev/packages/datadog_tracking_http_client
[2]: https://api.flutter.dev/flutter/dart-io/HttpOverrides/current.html
[3]: https://pub.dev/documentation/datadog_tracking_http_client/latest/datadog_tracking_http_client/DatadogTrackingHttpOverrides-class.html
[4]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=flutter
[5]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter#tracking-from-background-isolates
[6]: /fr/real_user_monitoring/setup/additional_plugins/?platform=flutter
[7]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/
[8]: /fr/real_user_monitoring/setup/data_collected/?platform=flutter
