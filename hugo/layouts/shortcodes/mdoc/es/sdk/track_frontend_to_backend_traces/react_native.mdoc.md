### Configuración {% #setup %}

**Nota**: La configuración de RUM y trazas utiliza datos de pago de APM en RUM, lo que puede afectar su facturación de APM.

1. Configure [RUM React Native Monitoring][1].

2. En `rumConfiguration`, configure `firstPartyHosts` para definir la lista de orígenes internos de primera parte a los que llama su aplicación de React Native. Cada entrada define el servidor que debe coincidir y los tipos de encabezados de rastreo que se deben inyectar:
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

3. _(Opcional)_ En `rumConfiguration`, configure `resourceTraceSampleRate` para conservar un porcentaje definido de las trazas del backend. Si no se configura, el 100% de las trazas provenientes de las solicitudes de la aplicación se envía a Datadog.

     Para conservar el 20% de las trazas del backend:
    ```javascript
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>',
        firstPartyHosts: [/* ... */],
        resourceTraceSampleRate: 20
    }
    ```

    **Note**: `resourceTraceSampleRate` **does not** impact RUM sessions sampling. Only backend traces are sampled out.

### Verificación de la configuración {% #verifying-setup %}

1. Ejecute su aplicación desde Xcode (iOS) o Android Studio (Android).
2. Vaya a una pantalla en su aplicación.
3. Abra el [Network Connections and HTTP Traffic instrument][2] de Xcode o el [Network Inspector][3] de Android Studio.
4. Revise los encabezados de solicitud de un recurso de RUM y verifique que los [encabezados requeridos estén configurados por el SDK](#how-rum-resources-are-linked-to-traces).

### Soporte para OpenTelemetry {% #opentelemetry-support %}

1. Configure RUM para [conectar con APM](#setup).

2. Configure el SDK de RUM con la lista de orígenes internos de primera parte y el tipo de encabezado de rastreo que se utilizará de la siguiente manera:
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

[1]: /es/real_user_monitoring/setup/install/?platform=react_native
[2]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
[3]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
