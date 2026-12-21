### Configuración {% #setup %}

**Nota**: Configurar RUM y las trazas implica utilizar datos de APM de pago en RUM, lo que puede afectar su facturación de APM.

1. Configure la [Supervisión de RUM para Flutter][1].

2. Siga las instrucciones en [Seguimiento de solicitudes de red][2] para incluir el paquete Datadog Tracking HTTP Client y habilitar el seguimiento HTTP. Esto incluye los siguientes cambios en la inicialización para agregar una lista de orígenes internos y propios a los que su aplicación Flutter realiza llamadas:
    ```dart
    final configuration = DatadogConfiguration(
      // ...
      // added configuration
      firstPartyHosts: ['example.com', 'api.yourdomain.com'],
    )..enableHttpTracking()
    ```

### Verificación de la configuración {% #verifying-setup %}

1. Ejecute su aplicación usando su IDE preferido o `flutter run`.
2. Vaya a una pantalla en su aplicación.
3. Abra las [Dev Tools][3] de Flutter y navegue a [Network View][4].
4. Revise los encabezados de solicitud de un recurso de RUM y verifique que los [encabezados requeridos estén configurados por el SDK](#how-rum-resources-are-linked-to-traces).

### Soporte para OpenTelemetry {% #opentelemetry-support %}

Todos los paquetes de seguimiento automático de red de Datadog ([Datadog Tracking HTTP Client][5], [gRPC Interceptor][6], [GQL Link][7] y [Dio Interceptor][8]) admiten trazas distribuidas mediante la generación automática de encabezados y la ingesta de encabezados.

1. Configure RUM para conectarse con APM como se describió anteriormente.

2. Use `firstPartyHostsWithTracingHeaders` en lugar de `firstPartyHosts` de la siguiente manera:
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

[1]: /es/real_user_monitoring/setup/install/?platform=flutter
[2]: /es/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
[3]: https://docs.flutter.dev/tools/devtools/overview
[4]: https://docs.flutter.dev/tools/devtools/network
[5]: https://pub.dev/packages/datadog_tracking_http_client
[6]: https://pub.dev/packages/datadog_grpc_interceptor
[7]: https://pub.dev/packages/datadog_gql_link
[8]: https://pub.dev/packages/datadog_dio
