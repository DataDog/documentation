### Configuration {% #setup %}

**Remarque** : La configuration de RUM et des traces utilise des données APM payantes dans RUM, ce qui peut avoir un impact sur votre facturation APM.

1. Configurez [la surveillance RUM React Native][1].

2. Dans `rumConfiguration`, définissez `firstPartyHosts` pour spécifier la liste des origines internes (first-party) appelées par votre application React Native. Chaque entrée définit le host à faire correspondre et les types d'en-têtes de traçage à injecter :
    ```javascript
    const config = new DatadogProviderConfiguration(
        '<CLIENT_TOKEN>',
        '<ENVIRONMENT_NAME>',
        TrackingConsent.GRANTED,
        {
            rumConfiguration: {
                applicationId: '<APPLICATION_ID>',
                firstPartyHosts: [
                    { match: 'example.com', propagatorTypes: [PropagatorType.DATADOG] },
                    { match: 'api.yourdomain.com', propagatorTypes: [PropagatorType.DATADOG] }
                ]
            }
        }
    );
    ```

    By default, all subdomains of listed hosts are traced. For instance, if you add `example.com`, you also enable tracing for `api.example.com` and `foo.example.com`.

3. _(Facultatif)_ Dans `rumConfiguration`, définissez `resourceTraceSampleRate` pour conserver un pourcentage défini des traces backend. Si ce n'est pas défini, 100 % des traces provenant des requêtes de l'application sont envoyées à Datadog.

     Pour conserver 20 % des traces backend :
    ```javascript
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>',
        firstPartyHosts: [/* ... */],
        resourceTraceSampleRate: 20
    }
    ```

    **Note**: `resourceTraceSampleRate` **does not** impact RUM sessions sampling. Only backend traces are sampled out.

### Vérification de la configuration {% #verifying-setup %}

1. Exécutez votre application depuis Xcode (iOS) ou Android Studio (Android).
2. Accédez à un écran de votre application.
3. Ouvrez l'[instrument Network Connections and HTTP Traffic][2] de Xcode ou le [Network Inspector][3] d'Android Studio.
4. Vérifiez les en-têtes de requête pour une ressource RUM et assurez-vous que les [en-têtes requis sont définis par le SDK](#how-rum-resources-are-linked-to-traces).

### Prise en charge d'OpenTelemetry {% #opentelemetry-support %}

1. Configurez RUM pour [établir une connexion avec l'APM](#setup).

2. Configurez le SDK RUM avec la liste des origines internes (first-party) et le type d'en-tête de traçage à utiliser comme suit :
    ```javascript
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>',
        firstPartyHosts: [{
            match: 'example.com',
            propagatorTypes: [
                PropagatorType.TRACECONTEXT,
                PropagatorType.DATADOG
            ]
        }]
    }
    ```

    `PropagatorType` is an enum representing the following tracing header types:
      - `PropagatorType.DATADOG`: Datadog's propagator (`x-datadog-*`)
      - `PropagatorType.TRACECONTEXT`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `PropagatorType.B3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `PropagatorType.B3MULTI`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

[1]: /fr/real_user_monitoring/setup/install/?platform=react_native
[2]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
[3]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
