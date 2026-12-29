### セットアップ {% #setup %}

**注**: RUM とトレースを設定すると、RUM で APM の有料データが使用されるため、APM の請求に影響する可能性があります。

1. [RUM Flutter Monitoring][1] をセットアップします。

2. [Track Network Requests][2] の手順に従って、Datadog Tracking HTTP Client パッケージを追加し、HTTP 追跡を有効にします。これには、Flutter アプリケーションによって呼び出される内部のファーストパーティオリジンのリストを追加するための、初期化に対する以下の変更が含まれます。
    ```dart
    final configuration = DatadogConfiguration(
      // ...
      // added configuration
      firstPartyHosts: ['example.com', 'api.yourdomain.com'],
    )..enableHttpTracking()
    ```

### セットアップの検証 {% #verifying-setup %}

1. お好みの IDE または `flutter run` を使用してアプリケーションを実行します。
2. アプリケーションの画面に移動します。
3. Flutter の [Dev Tools][3] を開き、[[Network View][4]](ネットワークビュー) に移動します。
4. RUM リソースのリクエストヘッダーを確認し、[必要なヘッダーが SDK によって設定されていること](#how-rum-resources-are-linked-to-traces)を検証します。

### OpenTelemetry のサポート {% #opentelemetry-support %}

Datadog の自動ネットワーク追跡パッケージ ([Datadog Tracking HTTP Client][5]、[gRPC Interceptor][6]、[GQL Link][7]、および [Dio Interceptor][8]) はすべて、自動ヘッダー生成とヘッダー取り込みの両方を通じて分散トレースをサポートしています。

1. 上記のように、RUM を APM と接続するように設定します。

2. 次のように、`firstPartyHosts` の代わりに `firstPartyHostsWithTracingHeaders` を使用します。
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

[1]: /ja/real_user_monitoring/setup/install/?platform=flutter
[2]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
[3]: https://docs.flutter.dev/tools/devtools/overview
[4]: https://docs.flutter.dev/tools/devtools/network
[5]: https://pub.dev/packages/datadog_tracking_http_client
[6]: https://pub.dev/packages/datadog_grpc_interceptor
[7]: https://pub.dev/packages/datadog_gql_link
[8]: https://pub.dev/packages/datadog_dio
