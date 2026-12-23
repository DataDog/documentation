## ネットワークリクエストの自動追跡 {% #automatically-track-network-requests %}

### OkHttp {% #okhttp %}

OkHttp リクエストを RUM リソースとして追跡するには: 

1. 分散トレーシングを行うには、[Trace 機能を追加して有効にする][1]操作を行います。
2. モジュールレベルの `build.gradle` ファイルに、`dd-sdk-android-okhttp` ライブラリの Gradle 依存関係を追加します: 

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
   }
   ```

3. 提供されている[インターセプター][2]を `OkHttpClient` に追加します: 

   {% tabs %}
   {% tab label="Kotlin" %}

   ```kotlin
   val tracedHostsWithHeaderType = mapOf(
       "example.com" to setOf(
           TracingHeaderType.DATADOG,
           TracingHeaderType.TRACECONTEXT),
       "example.eu" to setOf(
           TracingHeaderType.DATADOG,
           TracingHeaderType.TRACECONTEXT))
   val okHttpClient = OkHttpClient.Builder()
       .addInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
       .build()
   ```

   {% /tab %}
   {% tab label="Java" %}

   ```java
   Map<String, Set<TracingHeaderType>> tracedHostsWithHeaderType = new HashMap<>();
   Set<TracingHeaderType> datadogAndW3HeadersTypes = new HashSet<>(Arrays.asList(TracingHeaderType.DATADOG, TracingHeaderType.TRACECONTEXT));
   tracedHostsWithHeaderType.put("example.com", datadogAndW3HeadersTypes);
   tracedHostsWithHeaderType.put("example.eu", datadogAndW3HeadersTypes);
   OkHttpClient okHttpClient = new OkHttpClient.Builder()
       .addInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
       .build();
   ```

   {% /tab %}
   {% /tabs %}

`DatadogInterceptor` は、`OkHttpClient` によって処理される各リクエストを、URL、メソッド、ステータスコード、エラーが自動的に入力されたリソースとして記録します。ビューがアクティブなときに開始されたネットワークリクエストのみが追跡されます。アプリケーションがバックグラウンドにあるときにリクエストを追跡するには、[ビューを手動で作成][3]するか、[バックグラウンドイベントを追跡][4]します。

ネットワークのリダイレクトや再試行を監視するには、`DatadogInterceptor` を[ネットワークインターセプター][5]として使用します: 

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val okHttpClient = OkHttpClient.Builder()
    .addNetworkInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build()
```

{% /tab %}
{% tab label="Java" %}

```java
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addNetworkInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build();
```

{% /tab %}
{% /tabs %}

**注記**: 

- スパンを使用し、RUM リソースを使用しない場合は、`DatadogInterceptor` の代わりに `TracingInterceptor` を使用します。
- 複数のインターセプターを使用する場合は、`DatadogInterceptor` を最初に追加します。

リソースのタイミング情報(最初のバイトを受信するまでの時間や DNS 解決など)を取得するには、[EventListener][6] ファクトリーも追加します: 

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val tracedHosts = listOf("example.com")
val okHttpClient = OkHttpClient.Builder()
    .addInterceptor(DatadogInterceptor.Builder(tracedHosts).build())
    .eventListenerFactory(DatadogEventListener.Factory())
    .build()
```

{% /tab %}
{% tab label="Java" %}

```java
List<String> tracedHosts = Arrays.asList("example.com");
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addInterceptor(new DatadogInterceptor.Builder(tracedHosts).build())
    .eventListenerFactory(new DatadogEventListener.Factory())
    .build();
```

{% /tab %}
{% /tabs %}

`DatadogInterceptor` によって報告される特定のエラーを除外するには、`RumConfiguration` でカスタム `EventMapper` を設定します: 

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .setErrorEventMapper { errorEvent ->
        if (errorEvent.shouldBeDiscarded()) {
            null
        } else {
            errorEvent
        }
    }
    .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder("applicationId")
             .setErrorEventMapper(errorEvent -> {
                 if (errorEvent.shouldBeDiscarded()) {
                     return null;
                 } else {
                     return errorEvent;
                 }
             })
             .build();
```

{% /tab %}
{% /tabs %}

### Cronet {% #cronet %}

OkHttp の代わりに Cronet を使用している場合は、RUM リソースの追跡と分散トレーシングのために `CronetEngine` をインスツルメントできます。

1. モジュールレベルの `build.gradle` ファイルに Gradle 依存関係を追加します: 

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-cronet:x.x.x"
    }
    ```

2. `CronetEngine.Builder` をインスツルメントします: 

   {% tabs %}
   {% tab label="Kotlin" %}

   ```kotlin
   val tracedHostsWithHeaderType = mapOf(
       "example.com" to setOf(
           TracingHeaderType.DATADOG,
           TracingHeaderType.TRACECONTEXT),
       "example.eu" to setOf(
           TracingHeaderType.DATADOG,
           TracingHeaderType.TRACECONTEXT))
   val cronetEngine = CronetEngine.Builder(context)
       .configureDatadogInstrumentation(
           rumInstrumentationConfiguration = RumNetworkInstrumentationConfiguration(),
           apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
               tracedHostsWithHeaderType
           )
       )
       .build()
   ```

   {% /tab %}
   {% tab label="Java" %}

   ```java
   Map<String, Set<TracingHeaderType>> tracedHostsWithHeaderType = new HashMap<>();
   Set<TracingHeaderType> headerTypes = new HashSet<>(Arrays.asList(
       TracingHeaderType.DATADOG, TracingHeaderType.TRACECONTEXT));
   tracedHostsWithHeaderType.put("example.com", headerTypes);
   tracedHostsWithHeaderType.put("example.eu", headerTypes);
   CronetEngine.Builder builder = new CronetEngine.Builder(context);
   CronetEngine cronetEngine = CronetIntegrationPluginKt
       .configureDatadogInstrumentation(
           builder,
           new RumNetworkInstrumentationConfiguration(),
           new ApmNetworkInstrumentationConfiguration(tracedHostsWithHeaderType)
       )
       .build();
   ```

   {% /tab %}
   {% /tabs %}

**既知の制限事項**: 

- Cronet API の制限により、リダイレクトされたリクエストに対してトレーシングヘッダーが伝播されません。
- 再試行はインスツルメントできません。

### Apollo (GraphQL) {% #apollo-graphql %}

1. [OkHttp](#okhttp) で説明されているように、OkHttp のインスツルメンテーションをセットアップします。
2. アプリケーションの `build.gradle` ファイルに以下を追加します: 

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-apollo:x.x.x"
   }
   ```

3. Apollo Client のセットアップに Datadog インターセプターを追加します: 

   ```kotlin
   import com.apollographql.apollo.ApolloClient
   import com.apollographql.apollo.network.okHttpClient
   import com.datadog.android.apollo.DatadogApolloInterceptor

   val apolloClient = ApolloClient.Builder()
       .serverUrl("GraphQL endpoint")
       .addInterceptor(DatadogApolloInterceptor())
       .okHttpClient(okHttpClient)
       .build()
   ```

これにより、Datadog ヘッダーが GraphQL リクエストに自動的に追加され、Datadog で追跡できるようになります。

{% alert level="danger" %}
- この統合は Apollo バージョン `4` のみをサポートしています。
- `query` および `mutation` 型の操作は追跡されますが、`subscription` 操作は追跡されません。
- GraphQL ペイロードの送信はデフォルトで無効になっています。有効にするには、`DatadogApolloInterceptor` コンストラクターで `sendGraphQLPayloads` フラグを次のように設定します: 

```kotlin
DatadogApolloInterceptor(sendGraphQLPayloads = true)
```
{% /alert %}

### リソースヘッダーのキャプチャ {% #capture-resource-headers %}

リソースを自動的に追跡する場合、`DatadogInterceptor.Builder` で `trackResourceHeaders` を呼び出すことで、RUM リソースの HTTP リクエストヘッダーとレスポンスヘッダーをキャプチャできます。

キャプチャされたヘッダーは、RUM リソースイベントの `resource.request.headers` および `resource.response.headers` に表示されます。[RUM Explorer](RUM エクスプローラー)でそれらをクエリできます。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val interceptor = DatadogInterceptor.Builder(tracedHosts)
    .trackResourceHeaders()
    .build()
```

{% /tab %}
{% tab label="Java" %}

```java
DatadogInterceptor interceptor = new DatadogInterceptor.Builder(tracedHosts)
    .trackResourceHeaders()
    .build();
```

{% /tab %}
{% /tabs %}

引数なしの場合、`trackResourceHeaders` は一般的なヘッダーの事前定義セットをキャプチャします: 

| 方向 | ヘッダー |
|-----------|---------|
| リクエスト | `cache-control`、`content-type` |
| レスポンス | `age`、`cache-control`、`content-encoding`、`content-length`、`content-type`、`etag`、`expires`、`server-timing`、`vary`、`x-cache` |

デフォルトに加えて追加のヘッダーをキャプチャするには、`ResourceHeadersExtractor` を設定し、それを `trackResourceHeaders` に渡します。デフォルトをスキップするには、`includeDefaults = false` を設定します。

{% alert level="info" %}
トークンや API キーなどの機密性の高いヘッダーは、明示的にリストした場合でも自動的に除外されます。
{% /alert %}

### カスタムリソース属性の追加 {% #add-custom-resource-attributes %}

リソースを自動的に追跡する際、カスタム `RumResourceAttributesProvider` を `DatadogInterceptor.Builder` に渡すことで、追跡される各ネットワークリクエストにカスタム属性を追加できます。

たとえば、OkHttp リクエストタグをリソース上のカスタム属性として表示したい場合は、次のように実装を作成します。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class CustomRumResourceAttributesProvider : RumResourceAttributesProvider {
    override fun onProvideAttributes(
        request: Request,
        response: Response?,
        throwable: Throwable?
    ): Map<String, Any?> {
        return mapOf("request.kind" to request.tag(String::class.java).orEmpty())
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class CustomRumResourceAttributesProvider implements RumResourceAttributesProvider {
    @NonNull
    @Override
    public Map<String, Object> onProvideAttributes(
            @NonNull Request request,
            @Nullable Response response,
            @Nullable Throwable throwable
    ) {
        Map<String, Object> result = new HashMap<>();
        String kind = request.tag(String.class);
        result.put("request.kind", kind != null ? kind : "");
        return result;
    }
}
```

{% /tab %}
{% /tabs %}

## ネットワークリクエストの手動追跡 {% #manually-track-network-requests %}

特定のカスタムリソース(ネットワークリクエストやサードパーティプロバイダーの API など)を追跡するには、リソースの読み込み開始時にメソッド(`GET` や `POST` など)を指定して `RumMonitor#startResource` を呼び出します。読み込みが完了したら `RumMonitor#stopResource` で追跡を停止し、リソースの読み込み中にエラーが発生した場合は `RumMonitor#stopResourceWithError` を呼び出します。

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun loadResource() {
    GlobalRumMonitor.get().startResource(resourceKey, method, url, resourceAttributes)
    try {
        // do load the resource
        GlobalRumMonitor.get().stopResource(resourceKey, statusCode, size, resourceKind, additionalAttributes)
    } catch (e: Exception) {
        GlobalRumMonitor.get().stopResourceWithError(resourceKey, statusCode, message, origin, e)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void loadResource() {
    GlobalRumMonitor.get().startResource(resourceKey, method, url, resourceAttributes);
    try {
        // do load the resource
        GlobalRumMonitor.get().stopResource(resourceKey, statusCode, size, resourceKind, additionalAttributes);
    } catch (Exception e) {
        GlobalRumMonitor.get().stopResourceWithError(resourceKey, statusCode, message, origin, e, additionalAttributes);
    }
}
```

{% /tab %}
{% /tabs %}

### ローカルアセットのリソースとしての追跡 {% #track-local-assets-as-resources %}

`getAssetAsRumResource` 拡張メソッドを使用して、アセットへのアクセスを追跡できます: 

```kotlin
val inputStream = context.getAssetAsRumResource(fileName)
```

ローカルリソースの使用状況を追跡するには、`getRawResAsRumResource` 拡張メソッドを使用します: 

```kotlin
val inputStream = context.getRawResAsRumResource(id)
```

収集される属性については、[収集されるデータ][7]を参照してください。

[1]: /ja/tracing/trace_collection/dd_libraries/android/
[2]: https://square.github.io/okhttp/features/interceptors/
[3]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views
[4]: /ja/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android
[5]: https://square.github.io/okhttp/features/interceptors/#network-interceptors
[6]: https://square.github.io/okhttp/features/events/
[7]: /ja/real_user_monitoring/setup/data_collected/?platform=android#resource-attributes
