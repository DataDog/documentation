### 설정 {% #setup %}

**참고**: RUM 및 트레이스를 구성하면 RUM에서 APM 유료 데이터를 사용하며, 이 때문에 APM 청구액에 영향이 발생할 수 있습니다.

1. [RUM Android 모니터링][1]을 설정합니다.
2. [Android 트레이스 수집][2]을 설정합니다.
3. 모듈 수준 `build.gradle` 파일의 `dd-sdk-android-okhttp` 라이브러리에 Gradle 종속성을 추가합니다.

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    }
    ```

4. Android 애플리케이션이 호출한 내부, 퍼스트 파티 출처 목록을 사용해 `OkHttpClient` 인터셉터를 구성합니다.
    ```kotlin
    val tracedHosts = listOf("example.com", "example.eu")

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(DatadogInterceptor.Builder(tracedHosts).build())
        .addNetworkInterceptor(TracingInterceptor.Builder(tracedHosts).build())
        .eventListenerFactory(DatadogEventListener.Factory())
        .build()
    ```

    By default, all subdomains of listed hosts are traced. For instance, if you add `example.com`, you also enable the tracing for `api.example.com` and `foo.example.com`.

5. _(선택 사항)_ `traceSampleRate` 파라미터를 구성하여 백엔드 트레이스의 지정된 비율을 유지하세요. 이것이 설정되어 있지 않으면 애플리케이션 요청에서 유입되는 트레이스의 100%가 Datadog으로 전송됩니다. 백엔드 트레이스의 20%를 유지하려면:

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

**참고**:
* `traceSampleRate`는 RUM 세션 샘플링에 영향을 **미치지 않습니다**. 백엔드 트레이스만 샘플링 아웃됩니다.
* Datadog 구성에서 사용자 지정 트레이싱 헤더 유형을 정의하고 `GlobalTracer`에 등록된 트레이서를 사용 중인 경우, 사용 중인 SDK에도 동일한 트레이싱 헤더 유형을 설정하세요.

### 설정 확인 {% #verifying-setup %}

1. Android Studio에서 애플리케이션을 실행합니다.
2. 애플리케이션 내 화면으로 이동합니다.
3. Android Studio의 [Network Inspector][3]를 엽니다.
4. RUM 리소스의 요청 헤더를 확인하고 [SDK가 필수 헤더를 설정했는지](#how-rum-resources-are-linked-to-traces) 확인합니다.

### OpenTelemetry 지원 {% #opentelemetry-support %}

1. 위에 설명된 것과 같이 RUM을 APM과 연결하도록 설정합니다.

2. 다음과 같이 `OkHttpClient` 인터셉터를 내부, 퍼스트 파티 출처 목록 및 사용할 트레이싱 헤더 유형으로 구성합니다.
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

[1]: /ko/real_user_monitoring/setup/install/?platform=android
[2]: /ko/tracing/trace_collection/dd_libraries/android/?tab=kotlin
[3]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
