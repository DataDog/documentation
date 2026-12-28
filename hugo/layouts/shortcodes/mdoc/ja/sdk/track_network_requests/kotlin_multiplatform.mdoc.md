## ネットワークリクエストを自動的に追跡する {% #automatically-track-network-requests %}

Ktor で行われたネットワークリクエストを RUM リソースとして追跡するには、Datadog Ktor plugin を使用します:

1. `build.gradle.kts` ファイルに、Ktor 2.x の場合は `dd-sdk-kotlin-multiplatform-ktor`、Ktor 3.x の場合は `dd-sdk-kotlin-multiplatform-ktor3` の Gradle 依存関係を追加します:

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           // ...
           commonMain.dependencies {
               // Use this line if you are using Ktor 2.x
               implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-ktor:x.x.x")
               // Use this line if you are using Ktor 3.x
               // implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-ktor3:x.x.x")
           }
       }
   }
   ```

2. 提供されている [Datadog Ktor plugin][1] を `HttpClient` にインストールします:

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

これにより、`HttpClient` によって処理された各リクエストがリソースとして記録され、URL、メソッド、ステータスコード、エラーが自動的に入力されます。ビューがアクティブな間に開始されたネットワークリクエストのみが追跡されます。アプリケーションがバックグラウンドにあるときにリクエストを追跡するには、[手動でビューを作成][2]するか、[バックグラウンドイベントを追跡][3]します。

### カスタムリソース属性を追加する {% #add-custom-resource-attributes %}

追跡される各リクエストまたはレスポンスにカスタム属性を追加するには、`RumResourceAttributesProvider` の実装を用意し、`rumResourceAttributesProvider` 引数を使用して `datadogKtorPlugin` に渡します。例えば、ネットワークリクエストのヘッダーを追跡するには、次のようにします:

```kotlin
class CustomRumResourceAttributesProvider : RumResourceAttributesProvider {
    override fun onRequest(request: HttpRequestSnapshot) =
        request.headers.names().associateWith { request.headers[it] }.mapKeys { "header.$it" }

    override fun onResponse(response: HttpResponse) = emptyMap<String, Any?>()

    override fun onError(request: HttpRequestSnapshot, throwable: Throwable) = emptyMap<String, Any?>()
}

val ktorClient = HttpClient {
    install(
        datadogKtorPlugin(
            tracedHosts = mapOf(
                "example.com" to setOf(TracingHeaderType.DATADOG),
                "example.eu" to setOf(TracingHeaderType.DATADOG)
            ),
            rumResourceAttributesProvider = CustomRumResourceAttributesProvider()
        )
    )
}
```

## ネットワークリクエストを手動で追跡する {% #manually-track-network-requests %}

カスタムリソース(Ktor 以外で行われるリクエストなど)を追跡するには、読み込み処理の前後で開始と停止を行います。リソースの読み込みが完了したら `stopResource` で追跡を停止し、読み込み中にエラーが発生した場合は `stopResourceWithError` を使用します:

```kotlin
fun loadResource() {
    GlobalRumMonitor.get().startResource(resourceKey, method, url, resourceAttributes)
    try {
        // do load the resource
        GlobalRumMonitor.get().stopResource(resourceKey, resourceKind, additionalAttributes)
    } catch (e: Exception) {
        GlobalRumMonitor.get().stopResourceWithError(resourceKey, message, origin, e)
    }
}
```

`NSURLConnection` と `NSError` を受け取る `stopResource` および `stopResourceWithError` のオーバーロードも、iOS ソースセットから利用できます。

収集される属性については、[収集されるデータ][4]を参照します。

[1]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/integrations/ktor
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform#manually-track-views
[3]: /ja/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform
[4]: /ja/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
