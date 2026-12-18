### セットアップ {% #setup %}

**注**: RUM とトレースを設定すると、RUM で APM の有料データが使用され、APM の請求に影響する可能性があります。

1. [RUM .NET MAUI Monitoring][1] をセットアップします。

2. MAUI アプリケーションが呼び出す内部のファーストパーティオリジンのリストと、それぞれに使用するトレースヘッダーの種類を定義するために、`DdSdkConfiguration` で `FirstPartyHosts` オプションを設定します:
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

[1]: /ja/real_user_monitoring/setup/install/?platform=maui
