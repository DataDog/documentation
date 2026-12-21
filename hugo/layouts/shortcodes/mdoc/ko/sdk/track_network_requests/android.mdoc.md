## 네트워크 요청 자동 추적 {% #automatically-track-network-requests %}

### OkHttp {% #okhttp %}

OkHttp 요청을 RUM 리소스로 추적하려면 다음 단계를 따릅니다.

1. 분산 트레이스를 위해 [Trace 기능을 추가하고 활성화][1]합니다.
2. 모듈 수준 `build.gradle` 파일의 `dd-sdk-android-okhttp` 라이브러리에 Gradle 종속성을 추가합니다.

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
   }
   ```

3. 제공된 [인터셉터][2]를 `OkHttpClient`에 추가합니다.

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

`DatadogInterceptor`은 `OkHttpClient`에서 처리하는 각 요청을 리소스로 기록하며, URL, 메서드, 상태 코드, 오류를 자동으로 채웁니다. 뷰가 활성화된 상태에서 시작된 네트워크 요청만 추적됩니다. 애플리케이션이 백그라운드에 있을 때 요청을 추적하려면 [뷰를 수동으로 생성][3]하거나 [백그라운드 이벤트를 추적][4]하세요.

네트워크 리디렉션이나 재시도를 모니터링하려면 `DatadogInterceptor`를 [네트워크 인터셉터][5]로 사용하세요.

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

**참고**:

- RUM 리소스가 아닌 스팬을 사용하려면 `DatadogInterceptor` 대신 `TracingInterceptor`을 사용하세요.
- 여러 인터셉터를 사용하는 경우 `DatadogInterceptor`를 가장 먼저 추가하세요.

리소스의 타이밍 정보(첫 바이트까지의 시간 또는 DNS 확인 등)를 얻으려면 [EventListener][6] 팩토리도 추가하세요.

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

`DatadogInterceptor`에서 보고하는 특정 오류를 필터링하려면 `RumConfiguration`에 사용자 지정 `EventMapper`를 구성하세요.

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

OkHttp 대신 Cronet을 사용하는 경우, RUM 리소스 추적 및 분산 트레이스를 위해 `CronetEngine`를 계측할 수 있습니다.

1. 모듈 수준 `build.gradle` 파일에 Gradle 종속성을 추가합니다.

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-cronet:x.x.x"
    }
    ```

2. `CronetEngine.Builder` 계측:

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

**알려진 제한 사항**:

- Cronet API 제한으로 인해 리디렉션된 요청에 대해서는 트레이스 헤더가 전파되지 않습니다.
- 재시도는 계측이 불가합니다.

### Apollo (GraphQL) {% #apollo-graphql %}

1. [OkHttp](#okhttp)에 설명된 대로 OkHttp 계측을 설정합니다.
2. 애플리케이션의 `build.gradle` 파일에 다음을 추가합니다.

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-apollo:x.x.x"
   }
   ```

3. Datadog 인터셉터를 Apollo Client 설정에 추가합니다.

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

이 작업은 Datadog 헤더를 GraphQL 요청에 자동으로 추가하여 Datadog에서 추적할 수 있도록 합니다.

{% alert level="danger" %}
- 이 통합은 Apollo 버전 `4`만 지원합니다.
-  `query` 및 `mutation` 유형 작업은 추적되지만, `subscription` 작업은 추적되지 않습니다.
- GraphQL 페이로드 전송은 기본적으로 비활성화되어 있습니다. 이를 활성화하려면 `DatadogApolloInterceptor` 생성자에서 `sendGraphQLPayloads` 플래그를 다음과 같이 설정합니다.

```kotlin
DatadogApolloInterceptor(sendGraphQLPayloads = true)
```
{% /alert %}

### 리소스 헤더 캡처 {% #capture-resource-headers %}

리소스 자동 추적 시, `DatadogInterceptor.Builder`에서 `trackResourceHeaders`를 호출하여 RUM 리소스의 HTTP 요청 및 응답 헤더를 캡처할 수 있습니다.

캡처된 헤더는 RUM 리소스 이벤트의 `resource.request.headers` 및 `resource.response.headers` 아래에 표시됩니다. RUM Explorer에서 이를 쿼리할 수 있습니다.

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

인수가 없으면 `trackResourceHeaders`은 미리 정의된 공통 헤더 세트를 캡처합니다.

| 방향 | 헤더 |
|-----------|---------|
| 요청 | `cache-control`, `content-type` |
| 응답 | `age`, `cache-control`, `content-encoding`, `content-length`, `content-type`, `etag`, `expires`, `server-timing`, `vary`, `x-cache` |

기본값 외에 추가 헤더를 캡처하려면 `ResourceHeadersExtractor`를 구성하고 `trackResourceHeaders`에 전달하세요. 기본값을 건너뛰려면 `includeDefaults = false`를 설정하세요.

{% alert level="info" %}
토큰 및 API 키와 같은 민감한 헤더는 명시적으로 나열하더라도 자동으로 필터링됩니다.
{% /alert %}

### 사용자 지정 리소스 속성 추가 {% #add-custom-resource-attributes %}

리소스를 자동으로 추적할 때 `RumResourceAttributesProvider`를 `DatadogInterceptor.Builder`에 제공하여 추적되는 각 네트워크 요청에 사용자 지정 속성을 추가합니다.

예를 들어, OkHttp 요청 태그를 리소스의 사용자 지정 속성으로 표시하려면 다음과 같이 구현을 생성합니다.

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

## 네트워크 요청 수동 추적 {% #manually-track-network-requests %}

특정 사용자 지정 리소스(예: 네트워크 요청 및 타사 제공업체 API)를 추적하려면 리소스 로드가 시작될 때 메서드(예: `GET` 및 `POST`)와 함께 `RumMonitor#startResource`를 호출합니다. 리소스가 완전히 로드되면 `RumMonitor#stopResource`로 추적을 중지하고, 리소스를 로드하는 동안 오류가 발생하면 `RumMonitor#stopResourceWithError`를 호출합니다.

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

### 로컬 에셋을 리소스로 추적 {% #track-local-assets-as-resources %}

`getAssetAsRumResource` 확장 메서드를 사용하여 에셋 액세스를 추적할 수 있습니다.

```kotlin
val inputStream = context.getAssetAsRumResource(fileName)
```

로컬 리소스 사용량을 추적하려면 `getRawResAsRumResource` 확장 메서드를 사용하세요.

```kotlin
val inputStream = context.getRawResAsRumResource(id)
```

수집된 속성에 대한 자세한 내용은 [수집된 데이터][7]를 참조하세요.

[1]: /ko/tracing/trace_collection/dd_libraries/android/
[2]: https://square.github.io/okhttp/features/interceptors/
[3]: /ko/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views
[4]: /ko/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android
[5]: https://square.github.io/okhttp/features/interceptors/#network-interceptors
[6]: https://square.github.io/okhttp/features/events/
[7]: /ko/real_user_monitoring/setup/data_collected/?platform=android#resource-attributes
