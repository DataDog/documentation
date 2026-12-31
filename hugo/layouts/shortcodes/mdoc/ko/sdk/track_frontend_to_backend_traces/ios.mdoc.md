### 설정 {% #setup %}

**참고**: RUM 및 트레이스를 구성하면 RUM에서 APM 유료 데이터를 사용하며, 이 때문에 APM 청구액에 영향이 발생할 수 있습니다.

1. [RUM iOS 모니터링][1]을 설정합니다.

2. `urlSessionTracking` 구성 및 `firstPartyHostsTracing` 파라미터를 사용하여 `RUM` 및 URLSession 계측을 활성화합니다.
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

   기본적으로, 목록에 나열된 호스트의 모든 하위 도메인이 추적됩니다. 예를 들어, `example.com`을 추가하면 `api.example.com` 및 `foo.example.com`에 대한 추적도 활성화하게 됩니다.

3. _(선택 사항)_ 상세한 타이밍 분석(DNS 확인, SSL 핸드셰이크, 첫 번째 바이트까지 시간, 연결 시간, 다운로드 소요 시간 등)을 원하는 경우, `SessionDelegate` 유형에 맞는 `URLSessionInstrumentation`을 활성화하세요.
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

   **참고**: 분산 트레이싱은 자동으로 작동하지만, `URLSessionInstrumentation`을 활성화하고 나면 트레이스 타이밍이 좀 더 정확합니다.

4. _(선택 사항)_ `sampleRate` 파라미터를 설정하여 백엔드 트레이스의 정의된 비율을 유지하세요. 이것이 설정되어 있지 않으면 애플리케이션 요청에서 유입되는 트레이스의 100%가 Datadog으로 전송됩니다.

     백엔드 트레이스의 20%를 유지하려면:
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
**참고**: `sampleRate`는 RUM 세션 샘플링에 영향을 **미치지 않습니다**. 백엔드 트레이스만 샘플링 아웃됩니다.

### 설정 확인 {% #verifying-setup %}

1. Xcode에서 애플리케이션을 실행합니다.
2. 애플리케이션 내 화면으로 이동합니다.
3. Xcode의 [Network Connections and HTTP Traffic instrument][2]를 엽니다.
4. RUM 리소스의 요청 헤더를 검사하고 [필수 헤더를 SDK가 설정했는지](#how-rum-resources-are-linked-to-traces) 확인합니다.

### OpenTelemetry 지원 {% #opentelemetry-support %}

1. 위에 설명된 것과 같이 RUM을 APM과 연결하도록 설정합니다.

2. `.traceWithHeaders(hostsWithHeaders:sampleRate:)`를 `.trace(hosts:sampleRate:)` 대신 다음과 같이 사용합니다.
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

[1]: /ko/real_user_monitoring/setup/install/?platform=ios
[2]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
