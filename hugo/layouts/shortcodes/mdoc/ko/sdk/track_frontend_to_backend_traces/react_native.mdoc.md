### 설정 {% #setup %}

**참고**: RUM 및 트레이스를 구성하면 RUM에서 APM 유료 데이터를 사용하며, 이 때문에 APM 청구액에 영향이 발생할 수 있습니다.

1. [RUM React Native 모니터링][1]을 설정합니다.

2. `rumConfiguration`에서 `firstPartyHosts`을 설정하여 React Native 애플리케이션이 호출하는 내부 자사 출처 목록을 정의합니다. 각 항목은 일치시킬 호스트와 주입할 트레이싱 헤더 유형을 설정합니다.
    ```javascript
    const config = new DatadogProviderConfiguration(
        '<CLIENT_TOKEN>',
        '<ENVIRONMENT_NAME>',
        TrackingConsent.GRANTED,
        {
            rumConfiguration: {
                applicationId: '<APPLICATION_ID>',
                firstPartyHosts: [
                    { match: 'example.com', propagatorTypes: [PropagatorType.DATADOG] },
                    { match: 'api.yourdomain.com', propagatorTypes: [PropagatorType.DATADOG] }
                ]
            }
        }
    );
    ```

    By default, all subdomains of listed hosts are traced. For instance, if you add `example.com`, you also enable tracing for `api.example.com` and `foo.example.com`.

3. _(선택 사항)_ `rumConfiguration`에서 `resourceTraceSampleRate`을 설정하여 백엔드 트레이스의 지정된 비율을 유지합니다. 이것이 설정되어 있지 않으면 애플리케이션 요청에서 유입되는 트레이스의 100%가 Datadog으로 전송됩니다.

     백엔드 트레이스의 20%를 유지하려면:
    ```javascript
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>',
        firstPartyHosts: [/* ... */],
        resourceTraceSampleRate: 20
    }
    ```

    **Note**: `resourceTraceSampleRate` **does not** impact RUM sessions sampling. Only backend traces are sampled out.

### 설정 확인 {% #verifying-setup %}

1. Xcode(iOS) 또는 Android Studio(Android)에서 애플리케이션을 실행합니다.
2. 애플리케이션의 화면으로 이동합니다.
3. Xcode의 [Network Connections and HTTP Traffic 계측 도구][2] 또는 Android Studio의 [Network Inspector][3]를 엽니다.
4. RUM 리소스의 요청 헤더를 검사하고 [필수 헤더가 SDK에 의해 설정되었는지](#how-rum-resources-are-linked-to-traces) 확인합니다.

### OpenTelemetry 지원 {% #opentelemetry-support %}

1. RUM이 [APM과 연결](#setup)되도록 설정합니다.

2. 다음과 같이 RUM SDK를 내부, 퍼스트 파티 출처 목록 및 사용할 트레이싱 헤더 유형으로 구성합니다.
    ```javascript
    rumConfiguration: {
        applicationId: '<APPLICATION_ID>',
        firstPartyHosts: [{
            match: 'example.com',
            propagatorTypes: [
                PropagatorType.TRACECONTEXT,
                PropagatorType.DATADOG
            ]
        }]
    }
    ```

    `PropagatorType` is an enum representing the following tracing header types:
      - `PropagatorType.DATADOG`: Datadog's propagator (`x-datadog-*`)
      - `PropagatorType.TRACECONTEXT`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `PropagatorType.B3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `PropagatorType.B3MULTI`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

[1]: /ko/real_user_monitoring/setup/install/?platform=react_native
[2]: https://developer.apple.com/documentation/foundation/url_loading_system/analyzing_http_traffic_with_instruments
[3]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
