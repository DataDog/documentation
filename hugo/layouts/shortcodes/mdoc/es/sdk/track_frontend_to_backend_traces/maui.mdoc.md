### Configuración {% #setup %}

**Nota**: La configuración de RUM y Traces utiliza datos de pago de APM en RUM, lo que puede afectar su facturación de APM.

1. Configure [RUM .NET MAUI Monitoring][1].

2. Establezca la opción `FirstPartyHosts` en su `DdSdkConfiguration` para definir la lista de orígenes internos de primera parte a los que llama su aplicación MAUI, junto con los tipos de encabezado de rastreo que se utilizarán para cada uno:
    ```csharp
    builder
        .UseMauiApp<App>()
        .UseDatadog(new DdSdkConfiguration
        {
            ClientToken = "<CLIENT_TOKEN>",
            Environment = "<ENV_NAME>",
            TrackingConsent = TrackingConsent.Granted,
            Service = "<SERVICE_NAME>",
            FirstPartyHosts = new List<FirstPartyHost>
            {
                new() { Match = "api.example.com", HeaderTypes = new List<TracingHeaderType> { TracingHeaderType.Datadog, TracingHeaderType.TraceContext } }
            },
        })
        .UseDatadogTrace()
        // ...
    ```

    By default, all subdomains of a listed host are traced. For instance, if you add `example.com`, you also enable tracing for `api.example.com` and `foo.example.com`.

    `TracingHeaderType` is an enum representing the following tracing header types:
      - `TracingHeaderType.Datadog`: Datadog's propagator (`x-datadog-*`)
      - `TracingHeaderType.TraceContext`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)

    If you use file-based configuration, set `FirstPartyHosts` in your configuration JSON:
    ```json
    {
      "FirstPartyHosts": [
        { "Match": "api.example.com", "HeaderTypes": ["Datadog", "TraceContext"] }
      ]
    }
    ```

[1]: /es/real_user_monitoring/setup/install/?platform=maui
