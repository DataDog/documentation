### セットアップ {% #setup %}

**注**: RUM とトレースを設定すると、RUM で APM の有料データが使用されるため、APM の請求に影響する可能性があります。

1. [RUM Kotlin Multiplatform Monitoring][1] をセットアップします。
2. [Ktor インストルメンテーション][2]をセットアップします。

3. Datadog Ktor Plugin 設定の `tracedHosts` 初期化パラメータを設定し、Kotlin Multiplatform アプリケーションから呼び出される内部のファーストパーティオリジンのリストを定義します: 
    ```kotlin
    val ktorClient = HttpClient {
        install(
            datadogKtorPlugin(
                tracedHosts = mapOf(
                    "example.com" to setOf(TracingHeaderType.DATADOG),
                    "example.eu" to setOf(TracingHeaderType.DATADOG)
                ),
                traceSampleRate = 100f
            )
        )
    }
    ```

    By default, all subdomains of listed hosts are traced. For instance, if you add `example.com`, you also enable tracing for `api.example.com` and `foo.example.com`.

4. _(任意)_ Datadog Ktor Plugin 設定の `traceSampleRate` パラメータを設定し、バックエンドトレースを保持する割合を指定します。設定されていない場合、Datadog Ktor Plugin はアプリケーションリクエストからのトレースの 20% を Datadog に送信します。このデフォルト値は、Android および iOS SDK のデフォルト値よりも低くなっています。

     バックエンドトレースを 100% 保持するには: 
    ```kotlin
    val ktorClient = HttpClient {
        install(
            datadogKtorPlugin(
                tracedHosts = mapOf(
                    "example.com" to setOf(TracingHeaderType.DATADOG),
                    "example.eu" to setOf(TracingHeaderType.DATADOG)
                ),
                traceSampleRate = 100f
            )
        )
    }
    ```

    **Note**: `traceSampleRate` **does not** impact RUM sessions sampling. Only backend traces are sampled out.

### セットアップの確認 {% #verifying-setup %}

1. Xcode (iOS) または Android Studio (Android) からアプリケーションを実行します。
2. アプリケーションの画面に移動します。
3. Xcode の [Network Connections and HTTP Traffic instrument][3] または Android Studio の [Network Inspector][4] を開きます。
4. RUM リソースのリクエストヘッダーを確認し、[必要なヘッダーが SDK によって設定されていること](#how-rum-resources-are-linked-to-traces)を確認します。

### OpenTelemetry のサポート {% #opentelemetry-support %}

1. RUM を [APM に接続](#setup)するように設定します。

2. 以下のように、内部のファーストパーティオリジンのリストと使用するトレースヘッダータイプを指定して RUM SDK を設定します: 
    ```kotlin
    val ktorClient = HttpClient {
        install(
            datadogKtorPlugin(
                tracedHosts = mapOf(
                    "example.com" to setOf(TracingHeaderType.DATADOG),
                    "example.eu" to setOf(TracingHeaderType.DATADOG)
                ),
                traceSampleRate = 100f
            )
        )
    }
    ```

    `TracingHeaderType` is an enum representing the following tracing header types:
      - `TracingHeaderType.DATADOG`: Datadog's propagator (`x-datadog-*`)
      - `TracingHeaderType.TRACECONTEXT`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `TracingHeaderType.B3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `TracingHeaderType.B3MULTI`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

[1]: /ja/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=kotlin_multiplatform
[3]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
[4]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
