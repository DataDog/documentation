### セットアップ {% #setup %}

**注**: RUM とトレースを設定すると、RUM で APM の有料データが使用されるため、APM の請求に影響する可能性があります。

1. [RUM Android モニタリング][1]を設定します。
2. [Android トレース収集][2]を設定します。
3. モジュールレベルの `build.gradle` ファイルに、`dd-sdk-android-okhttp` ライブラリの Gradle 依存関係を追加します: 

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    }
    ```

4. Android アプリケーションから呼び出される内部のファーストパーティオリジンのリストを使用して、`OkHttpClient` インターセプターを設定します。
    ```kotlin
    val tracedHosts = listOf("example.com", "example.eu")

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(DatadogInterceptor.Builder(tracedHosts).build())
        .addNetworkInterceptor(TracingInterceptor.Builder(tracedHosts).build())
        .eventListenerFactory(DatadogEventListener.Factory())
        .build()
    ```

    By default, all subdomains of listed hosts are traced. For instance, if you add `example.com`, you also enable the tracing for `api.example.com` and `foo.example.com`.

5. _(任意)_ `traceSampleRate` パラメーターを設定して、バックエンドトレースの指定した割合を保持します。設定されていない場合、アプリケーションリクエストからのトレースの 100% が Datadog に送信されます。バックエンドトレースの 20% を保持するには: 

    ```kotlin
    val tracedHosts = listOf("example.com")

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(
          DatadogInterceptor.Builder(tracedHosts)
              .setTraceSampleRate(20f)
              .build()
        )
        .build()
    ```

**注**: 
* `traceSampleRate` RUM セッションのサンプリングには**影響しません**。サンプリングによって除外されるのはバックエンドトレースのみです。
* Datadog の設定でカスタムトレースヘッダータイプを定義し、`GlobalTracer` に登録されたトレーサーを使用している場合は、使用中の SDK に対して同じトレースヘッダータイプを使用します。

### セットアップの確認 {% #verifying-setup %}

1. Android Studio からアプリケーションを実行します。
2. アプリケーションの画面に移動します。
3. Open Android Studio's [Network Inspector][3].
4. RUM リソースのリクエストヘッダーを確認し、[必要なヘッダーが SDK によって設定されていること](#how-rum-resources-are-linked-to-traces)を検証します。

### OpenTelemetry のサポート {% #opentelemetry-support %}

1. 上記の説明に従って、RUM を APM に接続するように設定します。

2. 内部のファーストパーティオリジンのリストと使用するトレースヘッダータイプを指定して、`OkHttpClient` インターセプターを次のように設定します: 
    ```kotlin
    val tracedHosts = mapOf("example.com" to setOf(TracingHeaderType.TRACECONTEXT),
                          "example.eu" to setOf(TracingHeaderType.DATADOG))

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(DatadogInterceptor.Builder(tracedHosts).build())
        .addNetworkInterceptor(TracingInterceptor.Builder(tracedHosts).build())
        .eventListenerFactory(DatadogEventListener.Factory())
        .build()
    ```

    `TracingHeaderType` is an enum representing the following tracing header types:
      - `.DATADOG`: Datadog's propagator (`x-datadog-*`)
      - `.TRACECONTEXT`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `.B3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `.B3MULTI`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

[1]: /ja/real_user_monitoring/setup/install/?platform=android
[2]: /ja/tracing/trace_collection/dd_libraries/android/?tab=kotlin
[3]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
