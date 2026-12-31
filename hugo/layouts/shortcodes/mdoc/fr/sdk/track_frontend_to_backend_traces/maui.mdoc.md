### Configuration {% #setup %}

**Remarque** : la configuration de RUM et des traces utilise des données APM payantes dans RUM, ce qui peut avoir une incidence sur votre facturation APM.

1. Configurez [la surveillance RUM .NET MAUI][1].

2. Définissez l'option `FirstPartyHosts` dans votre `DdSdkConfiguration` pour indiquer la liste des origines internes appartenant à votre organisation auxquelles votre application MAUI fait appel, ainsi que les types d'en-têtes de traçage à utiliser pour chacune :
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

[1]: /fr/real_user_monitoring/setup/install/?platform=maui
