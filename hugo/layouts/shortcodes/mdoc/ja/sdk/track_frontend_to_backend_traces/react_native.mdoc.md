### セットアップ {% #setup %}

**注**: RUM とトレースを設定すると、RUM で APM の有料データが使用されるため、APM の請求額に影響する可能性があります。

1. [RUM React Native Monitoring][1] をセットアップします。

2. `rumConfiguration` で、`firstPartyHosts` を設定して、React Native アプリケーションから呼び出される内部のファーストパーティオリジンのリストを定義します。各エントリは、一致させるホストと注入するトレースヘッダータイプを設定します。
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

3. _(任意)_ `rumConfiguration` で、`resourceTraceSampleRate` を設定して、バックエンドトレースを指定した割合で保持します。設定されていない場合、アプリケーションリクエストからのトレースの 100% が Datadog に送信されます。

     バックエンドトレースの 20% を保持するには:
    ```javascript
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>',
        firstPartyHosts: [/* ... */],
        resourceTraceSampleRate: 20
    }
    ```

    **Note**: `resourceTraceSampleRate` **does not** impact RUM sessions sampling. Only backend traces are sampled out.

### セットアップの検証 {% #verifying-setup %}

1. Xcode (iOS) または Android Studio (Android) からアプリケーションを実行します。
2. アプリケーション内の画面に移動します。
3. Xcode の [Network Connections and HTTP Traffic instrument][2] または Android Studio の [Network Inspector][3] を開きます。
4. RUM リソースのリクエストヘッダーを確認し、[必要なヘッダーが SDK によって設定されていること](#how-rum-resources-are-linked-to-traces)を検証します。

### OpenTelemetry のサポート {% #opentelemetry-support %}

1. RUM が [APM に接続](#setup)するように設定します。

2. RUM SDK を、内部のファーストパーティオリジンのリストと使用するトレースヘッダータイプで次のように設定します。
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

[1]: /ja/real_user_monitoring/setup/install/?platform=react_native
[2]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
[3]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
