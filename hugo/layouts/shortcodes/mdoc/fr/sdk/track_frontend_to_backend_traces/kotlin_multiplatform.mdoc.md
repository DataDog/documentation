### Configuration {% #setup %}

**Remarque** : La configuration de RUM et des traces utilise des données APM payantes dans RUM, ce qui peut avoir un impact sur votre facturation APM.

1. Configurez [RUM Kotlin Multiplatform Monitoring][1].
2. Configurez [l'instrumentation Ktor][2].

3. Définissez le paramètre d'initialisation `tracedHosts` dans la configuration du plugin Datadog Ktor pour préciser la liste des origines internes (first-party) appelées par votre application Kotlin Multiplatform :
    ```kotlin
    val ktorClient = HttpClient {
        install(
            datadogKtorPlugin(
                tracedHosts = mapOf(
                    "example.com" to setOf(TracingHeaderType.DATADOG),
                    "example.eu" to setOf(TracingHeaderType.DATADOG)
                ),
                traceSampleRate = 100f
            )
        )
    }
    ```

    By default, all subdomains of listed hosts are traced. For instance, if you add `example.com`, you also enable tracing for `api.example.com` and `foo.example.com`.

4. _(Facultatif)_ Définissez le paramètre `traceSampleRate` dans la configuration du plugin Datadog Ktor pour conserver un pourcentage défini des traces backend. Si ce paramètre n'est pas défini, le plugin Datadog Ktor envoie 20 % des traces provenant des requêtes de l'application à Datadog. Cette valeur par défaut est inférieure à celles des SDK Android et iOS.

     Pour conserver 100 % des traces backend :
    ```kotlin
    val ktorClient = HttpClient {
        install(
            datadogKtorPlugin(
                tracedHosts = mapOf(
                    "example.com" to setOf(TracingHeaderType.DATADOG),
                    "example.eu" to setOf(TracingHeaderType.DATADOG)
                ),
                traceSampleRate = 100f
            )
        )
    }
    ```

    **Note**: `traceSampleRate` **does not** impact RUM sessions sampling. Only backend traces are sampled out.

### Vérification de la configuration {% #verifying-setup %}

1. Exécutez votre application depuis Xcode (iOS) ou Android Studio (Android).
2. Accédez à un écran de votre application.
3. Ouvrez [Network Connections and HTTP Traffic instrument][3] dans Xcode ou [Network Inspector][4] dans Android Studio.
4. Examinez les en-têtes de requête d'une ressource RUM et vérifiez que les [en-têtes requis sont définis par le SDK](#how-rum-resources-are-linked-to-traces).

### Prise en charge d'OpenTelemetry {% #opentelemetry-support %}

1. Configurez RUM pour [le connecter à l'APM](#setup).

2. Configurez le SDK RUM avec la liste des origines internes (first-party) et le type d'en-tête de traçage à utiliser comme suit :
    ```kotlin
    val ktorClient = HttpClient {
        install(
            datadogKtorPlugin(
                tracedHosts = mapOf(
                    "example.com" to setOf(TracingHeaderType.DATADOG),
                    "example.eu" to setOf(TracingHeaderType.DATADOG)
                ),
                traceSampleRate = 100f
            )
        )
    }
    ```

    `TracingHeaderType` is an enum representing the following tracing header types:
      - `TracingHeaderType.DATADOG`: Datadog's propagator (`x-datadog-*`)
      - `TracingHeaderType.TRACECONTEXT`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `TracingHeaderType.B3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `TracingHeaderType.B3MULTI`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

[1]: /fr/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: /fr/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=kotlin_multiplatform
[3]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
[4]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
