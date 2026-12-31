### Configuration {% #setup %}

**Remarque** : la configuration de RUM et des traces utilise des données APM payantes dans RUM, ce qui peut avoir un impact sur votre facturation APM.

1. Configurez la [surveillance RUM iOS][1].

2. Activez `RUM` et l'instrumentation URLSession avec la configuration `urlSessionTracking` et le paramètre `firstPartyHostsTracing` :
    ```swift
    RUM.enable(
        with: RUM.Configuration(
            applicationID: "<rum application id>",
            urlSessionTracking: .init(
                firstPartyHostsTracing: .trace(
                    hosts: [
                        "example.com",
                        "api.yourdomain.com"
                    ]
                )
            )
        )
    )
    ```

   Par défaut, tous les sous-domaines des hôtes listés sont tracés. Par exemple, si vous ajoutez `example.com`, vous activez également le traçage pour `api.example.com` et `foo.example.com`.

3. _(Facultatif)_ Pour une répartition détaillée des temps (résolution DNS, négociation SSL, temps jusqu'au premier octet, temps de connexion et durée de téléchargement), activez `URLSessionInstrumentation` pour votre type `SessionDelegate` :
    ```swift
    URLSessionInstrumentation.enableDurationBreakdown(
        with: .init(
            delegateClass: <YourSessionDelegate>.self
        )
    )

    let session = URLSession(
        configuration: ...,
        delegate: <YourSessionDelegate>(),
        delegateQueue: ...
    )
    ```

   **Remarque** : le traçage distribué fonctionne automatiquement, mais les durées des traces sont plus précises après avoir activé `URLSessionInstrumentation`.

4. _(Facultatif)_ Définissez le paramètre `sampleRate` pour conserver un pourcentage défini des traces backend. Si ce paramètre n'est pas défini, 100 % des traces provenant des requêtes de l'application sont envoyées à Datadog.

     Pour conserver 20 % des traces backend :
    ```swift
    RUM.enable(
        with: RUM.Configuration(
            applicationID: "<rum application id>",
            urlSessionTracking: .init(
                firstPartyHostsTracing: .trace(
                    hosts: [
                        "example.com",
                        "api.yourdomain.com"
                    ],
                    sampleRate: 20
                )
            )
        )
    )
    ```
**Remarque** : `sampleRate` **n'a pas d'impact** sur l'échantillonnage des sessions RUM. Seules les traces backend sont écartées lors de l'échantillonnage.

### Vérification de la configuration {% #verifying-setup %}

1. Exécutez votre application depuis Xcode.
2. Accédez à un écran de votre application.
3. Ouvrez l'[instrument Network Connections and HTTP Traffic][2] de Xcode.
4. Examinez les en-têtes de requête d'une ressource RUM et vérifiez que les [en-têtes requis sont définis par le SDK](#how-rum-resources-are-linked-to-traces).

### Prise en charge d'OpenTelemetry {% #opentelemetry-support %}

1. Configurez RUM pour le connecter à APM comme décrit ci-dessus.

2. Utilisez `.traceWithHeaders(hostsWithHeaders:sampleRate:)` au lieu de `.trace(hosts:sampleRate:)` comme suit :
    ```swift
      RUM.enable(
          with: RUM.Configuration(
              applicationID: "<rum application id>",
              urlSessionTracking: .init(
                  firstPartyHostsTracing: .traceWithHeaders(
                      hostsWithHeaders: [
                          "api.example.com": [.tracecontext]
                      ],
                      sampleRate: 100
                  )
              )
          )
      )
    ```
    `.traceWithHeaders(hostsWithHeaders:sampleRate:)` takes `Dictionary<String, Set<TracingHeaderType>>` as a parameter, where the key is a host and the value is a list of supported tracing header types.

    `TracingHeaderType` in an enum representing the following tracing header types:
      - `.datadog`: Datadog's propagator (`x-datadog-*`)
      - `.tracecontext`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `.b3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `.b3multi`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

[1]: /fr/real_user_monitoring/setup/install/?platform=ios
[2]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
