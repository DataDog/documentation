### Configuración {% #setup %}

**Nota**: La configuración de RUM y Traces utiliza datos pagados de APM en RUM, lo que puede afectar su facturación de APM.

1. Configure [RUM iOS Monitoring][1].

2. Habilite `RUM` y la instrumentación de URLSession con la configuración `urlSessionTracking` y el parámetro `firstPartyHostsTracing`:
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

   De forma predeterminada, se rastrean todos los subdominios de los hosts enumerados. Por ejemplo, si agrega `example.com`, también habilita el rastreo para `api.example.com` y `foo.example.com`.

3. _(Opcional)_ Para obtener un desglose detallado de los tiempos (resolución de DNS, negociación SSL, tiempo hasta el primer byte, tiempo de conexión y duración de la descarga), habilite `URLSessionInstrumentation` para su tipo `SessionDelegate`:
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

   **Nota**: El rastreo distribuido funciona automáticamente, pero los tiempos de rastreo son más precisos después de habilitar `URLSessionInstrumentation`.

4. _(Opcional)_ Establezca el parámetro `sampleRate` para mantener un porcentaje definido de los rastreos de backend. Si no se establece, el 100% de los rastreos provenientes de las solicitudes de la aplicación se envían a Datadog.

     Para mantener el 20% de los rastreos de backend:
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
**Nota**: `sampleRate` **no** afecta el muestreo de sesiones de RUM. Solo se excluyen mediante el muestreo los rastreos de backend.

### Verificación de la configuración {% #verifying-setup %}

1. Ejecute su aplicación desde Xcode.
2. Vaya a una pantalla en su aplicación.
3. Abra [Network Connections and HTTP Traffic instrument][2] de Xcode.
4. Revise los encabezados de solicitud para un recurso RUM y verifique que los [encabezados requeridos estén configurados por el SDK](#how-rum-resources-are-linked-to-traces).

### Soporte de OpenTelemetry {% #opentelemetry-support %}

1. Configure RUM para conectarse con APM como se describe anteriormente.

2. Use `.traceWithHeaders(hostsWithHeaders:sampleRate:)` en lugar de `.trace(hosts:sampleRate:)` de la siguiente manera:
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

[1]: /es/real_user_monitoring/setup/install/?platform=ios
[2]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
