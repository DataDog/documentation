### 설정 {% #setup %}

**참고**: RUM 및 트레이스를 구성하면 RUM에서 APM 유료 데이터를 사용하며, 이 때문에 APM 청구액에 영향이 발생할 수 있습니다.

1. [RUM Kotlin Multiplatform 모니터링][1]을 설정합니다.
2. [Ktor 계측][2]을 설정합니다.

3. Datadog Ktor Plugin 구성에서 `tracedHosts` 초기화 파라미터를 설정하여 Kotlin Multiplatform 애플리케이션이 호출하는 내부, 퍼스트 파티 출처 목록을 정의합니다.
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

4. _(선택 사항)_ Datadog Ktor 플러그인 구성에서 `traceSampleRate` 매개변수를 설정하여 정의된 비율의 백엔드 트레이스를 유지합니다. 설정하지 않으면 Datadog Ktor 플러그인은 애플리케이션 요청에서 발생하는 트레이스의 20%를 Datadog으로 전송합니다. 이 기본값은 Android 및 iOS SDK 기본값보다 낮습니다.

     백엔드 트레이스의 100%를 유지하려면:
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

### 설정 확인 {% #verifying-setup %}

1. Xcode(iOS) 또는 Android Studio(Android)에서 애플리케이션을 실행합니다.
2. 애플리케이션의 화면으로 이동합니다.
3. Xcode의 [Network Connections and HTTP Traffic instrument][3] 또는 Android Studio의 [Network Inspector][4]를 엽니다.
4. RUM 리소스의 요청 헤더를 확인하고 [SDK가 필수 헤더를 설정했는지](#how-rum-resources-are-linked-to-traces) 확인합니다.

### OpenTelemetry 지원 {% #opentelemetry-support %}

1. RUM이 [APM과 연결되도록](#setup) 설정합니다.

2. 다음과 같이 RUM SDK를 내부, 퍼스트 파티 출처 목록 및 사용할 트레이싱 헤더 유형으로 구성합니다.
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

[1]: /ko/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=kotlin_multiplatform
[3]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
[4]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
