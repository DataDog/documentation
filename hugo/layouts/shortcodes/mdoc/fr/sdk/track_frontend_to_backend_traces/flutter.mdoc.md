### Configuration {% #setup %}

**Remarque** : La configuration de RUM et des traces utilise des données APM payantes dans RUM, ce qui peut avoir un impact sur votre facturation APM.

1. Configurez [la surveillance RUM Flutter][1].

2. Suivez les instructions de [Suivre les requêtes réseau][2] pour inclure le package Datadog Tracking HTTP Client et activer le suivi HTTP. Cela inclut les modifications suivantes apportées à votre initialisation pour ajouter une liste d'origines internes de première partie appelées par votre application Flutter :
    ```dart
    final configuration = DatadogConfiguration(
      // ...
      // added configuration
      firstPartyHosts: ['example.com', 'api.yourdomain.com'],
    )..enableHttpTracking()
    ```

### Vérification de la configuration {% #verifying-setup %}

1. Exécutez votre application à l'aide de votre IDE préféré ou `flutter run`.
2. Accédez à un écran de votre application.
3. Ouvrez les [Dev Tools][3] de Flutter et accédez à la [Network View][4].
4. Vérifiez les en-têtes de requête pour une ressource RUM et assurez-vous que les [en-têtes requis sont définis par le SDK](#how-rum-resources-are-linked-to-traces).

### Prise en charge d'OpenTelemetry {% #opentelemetry-support %}

Tous les packages de suivi réseau automatique de Datadog ([Datadog Tracking HTTP Client][5], [gRPC Interceptor][6], [GQL Link][7] et [Dio Interceptor][8]) prennent en charge le traçage distribué via la génération automatique d'en-têtes et l'ingestion d'en-têtes.

1. Configurez RUM pour le connecter à APM, comme décrit ci-dessus.

2. Utilisez `firstPartyHostsWithTracingHeaders` au lieu de `firstPartyHosts` comme suit :
    ```dart
    final configuration = DatadogConfiguration(
      // ...
      // added configuration
      firstPartyHostsWithTracingHeaders: {
        'example.com': { TracingHeaderType.tracecontext },
      },
    )..enableHttpTracking()
    ```

    `firstPartyHostsWithTracingHeaders` takes `Map<String, Set<TracingHeaderType>>` as a parameter, where the key is a host and the value is a list of supported tracing header types.

    `TracingHeaderType` in an enum representing the following tracing header types:
      - `TracingHeaderType.datadog`: Datadog's propagator (`x-datadog-*`)
      - `TracingHeaderType.tracecontext`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `TracingHeaderType.b3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `TracingHeaderType.b3multi`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

    You can specify different header types for different hosts. For example, to send `b3` headers to `example.com` and `tracecontext` headers to `myapi.names`:

    ```dart
    final configuration = DatadogConfiguration(
      // ...
      firstPartyHostsWithTracingHeaders: {
        'example.com': { TracingHeaderType.b3 },
        'myapi.names': { TracingHeaderType.tracecontext },
      },
    )..enableHttpTracking()
    ```

    This information is merged with any hosts set in `DatadogConfiguration.firstPartyHosts`. Hosts specified in `firstPartyHosts` generate Datadog tracing headers by default.

[1]: /fr/real_user_monitoring/setup/install/?platform=flutter
[2]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
[3]: https://docs.flutter.dev/tools/devtools/overview
[4]: https://docs.flutter.dev/tools/devtools/network
[5]: https://pub.dev/packages/datadog_tracking_http_client
[6]: https://pub.dev/packages/datadog_grpc_interceptor
[7]: https://pub.dev/packages/datadog_gql_link
[8]: https://pub.dev/packages/datadog_dio
