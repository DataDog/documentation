## 네트워크 요청 자동 추적 {% #automatically-track-network-requests %}

Ktor로 수행된 네트워크 요청을 RUM 리소스로 추적하려면 Datadog Ktor 플러그인을 사용합니다.

1. `build.gradle.kts` 파일에 Ktor 2.x의 경우 `dd-sdk-kotlin-multiplatform-ktor`에 대한 Gradle 종속성을, Ktor 3.x의 경우 `dd-sdk-kotlin-multiplatform-ktor3`에 대한 Gradle 종속성을 추가합니다.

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

2. `HttpClient`에 제공된 [Datadog Ktor 플러그인][1]을 설치합니다.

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

이렇게 하면 `HttpClient`에 의해 처리된 각 요청이 URL, 메서드, 상태 코드 및 오류가 자동으로 채워진 리소스로 기록됩니다. 뷰가 활성화된 동안 시작되는 네트워크 요청만 추적됩니다. 애플리케이션이 백그라운드에 있을 때 요청을 추적하려면 [뷰를 수동으로 생성][2]하거나 [백그라운드 이벤트를 추적][3]합니다.

### 사용자 지정 리소스 속성 추가 {% #add-custom-resource-attributes %}

각 추적된 요청 또는 응답에 사용자 지정 속성을 추가하려면 `RumResourceAttributesProvider` 구현을 제공하고 `rumResourceAttributesProvider` 인수를 사용하여 `datadogKtorPlugin`에 전달하십시오. 예를 들어, 네트워크 요청의 헤더를 추적하려면 다음과 같이 합니다.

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

## 네트워크 요청 수동 추적 {% #manually-track-network-requests %}

사용자 지정 리소스(예: Ktor 외부에서 수행된 요청)를 추적하려면 로드를 시작할 때 추적을 시작하고 로드가 끝날 때 중지합니다. 리소스가 완전히 로드되면 `stopResource`으로 추적을 중지하고, 로드 중 오류가 발생하면 `stopResourceWithError`로 추적을 중지합니다.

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

`NSURLConnection` 및 `NSError`를 허용하는 `stopResource` 및 `stopResourceWithError` 오버로드도 iOS 소스 세트에서 사용할 수 있습니다.

수집된 속성에 대한 자세한 내용은 [수집된 데이터][4]를 참조하세요.

[1]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/integrations/ktor
[2]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform#manually-track-views
[3]: /ko/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform
[4]: /ko/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
