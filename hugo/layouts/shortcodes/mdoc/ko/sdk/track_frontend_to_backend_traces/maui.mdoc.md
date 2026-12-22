### 설정 {% #setup %}

**참고**: RUM 및 트레이스를 구성하면 RUM에서 APM 유료 데이터를 사용하며, 이 때문에 APM 청구액에 영향이 발생할 수 있습니다.

1. [RUM .NET MAUI 모니터링][1]을 설정합니다.

2. `FirstPartyHosts` 옵션을 `DdSdkConfiguration`에서 설정하여 MAUI 애플리케이션이 호출하는 내부 자사 오리진 목록과 각 오리진에 사용할 트레이싱 헤더 유형을 정의합니다.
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

[1]: /ko/real_user_monitoring/setup/install/?platform=maui
