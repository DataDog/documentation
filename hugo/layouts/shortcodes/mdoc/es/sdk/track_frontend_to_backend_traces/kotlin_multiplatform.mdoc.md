### Configuración {% #setup %}

**Nota**: Configurar RUM y las trazas implica usar datos de pago de APM en RUM, lo que puede afectar su facturación de APM.

1. Configure [RUM Kotlin Multiplatform Monitoring][1].
2. Configure la [instrumentación de Ktor][2].

3. Establezca el parámetro de inicialización `tracedHosts` en la configuración de Datadog Ktor Plugin para definir la lista de orígenes internos de primera parte a los que accede su aplicación Kotlin Multiplatform:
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

4. _(Opcional)_ Establezca el parámetro `traceSampleRate` en la configuración de Datadog Ktor Plugin para conservar un porcentaje definido de las trazas del backend. Si no se establece, Datadog Ktor Plugin envía el 20% de las trazas provenientes de las solicitudes de la aplicación a Datadog. Este valor predeterminado es menor que los valores predeterminados de los SDK de Android e iOS.

     Para conservar el 100% de las trazas del backend:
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

### Verificación de la configuración {% #verifying-setup %}

1. Ejecute su aplicación desde Xcode (iOS) o Android Studio (Android).
2. Vaya a una pantalla en su aplicación.
3. Abra [Network Connections and HTTP Traffic instrument][3] de Xcode o [Network Inspector][4] de Android Studio.
4. Compruebe los encabezados de solicitud de un recurso RUM y verifique que los [encabezados requeridos estén configurados por el SDK](#how-rum-resources-are-linked-to-traces).

### Soporte de OpenTelemetry {% #opentelemetry-support %}

1. Configure RUM para [conectarlo con APM](#setup).

2. Configure el SDK de RUM con la lista de orígenes internos de primera parte y el tipo de encabezado de rastreo que se utilizará de la siguiente manera:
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

[1]: /es/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=kotlin_multiplatform
[3]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
[4]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
