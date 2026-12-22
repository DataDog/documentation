### セットアップ {% #setup %}

**注**: RUM(リアルユーザーモニタリング) とトレースを設定すると、RUM で APM(アプリケーションパフォーマンスモニタリング) の有料データが使用されるため、APM の請求額に影響する可能性があります。

1. [RUM iOS Monitoring][1] をセットアップします。

2. `RUM` と URLSession のインストルメンテーションを、`urlSessionTracking` 構成と `firstPartyHostsTracing` パラメータを使用して有効にします:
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

   デフォルトでは、リストされたホストのすべてのサブドメインがトレースされます。例えば、`example.com` を追加すると、`api.example.com` および `foo.example.com` のトレースも有効になります。

3. _(オプション)_ 詳細なタイミングの内訳(DNS(ドメインネームシステム) の名前解決、SSL(セキュアソケットレイヤー) ハンドシェイク、最初のバイトまでの時間、接続時間、ダウンロード時間)を取得するには、`SessionDelegate` タイプに対して `URLSessionInstrumentation` を有効にします:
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

   **注**: 分散トレースは自動的に機能しますが、`URLSessionInstrumentation` を有効にするとトレースのタイミングがより正確になります。

4. _(オプション)_ バックエンドトレースの指定した割合を保持するには、`sampleRate` パラメータを設定します。設定されていない場合、アプリケーションリクエストからのトレースの 100% が Datadog に送信されます。

     バックエンドトレースの 20% を保持するには:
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
**注**: `sampleRate` RUM セッションのサンプリングには**影響しません**。バックエンドトレースのみがサンプリング対象外となります。

### セットアップの確認 {% #verifying-setup %}

1. Xcodeからアプリケーションを実行します。
2. アプリケーションの画面に移動します。
3. Xcodeの[Network Connections and HTTP Traffic instrument][2]を開きます。
4. RUM リソースのリクエストヘッダーを確認し、[必要なヘッダーが SDK(ソフトウェア開発キット) によって設定されていること](#how-rum-resources-are-linked-to-traces)を検証します。

### OpenTelemetry のサポート {% #opentelemetry-support %}

1. 上記の説明に従って、RUM と APM を接続するように設定します。

2. 以下のように `.trace(hosts:sampleRate:)` の代わりに `.traceWithHeaders(hostsWithHeaders:sampleRate:)` を使用します:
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

[1]: /ja/real_user_monitoring/setup/install/?platform=ios
[2]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
