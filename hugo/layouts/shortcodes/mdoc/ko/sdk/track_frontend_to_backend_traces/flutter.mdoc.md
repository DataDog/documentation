### 설정 {% #setup %}

**참고**: RUM 및 트레이스를 구성하면 RUM에서 APM 유료 데이터를 사용하며, 이 때문에 APM 청구액에 영향이 발생할 수 있습니다.

1. [RUM Flutter 모니터링][1]을 설정합니다.

2. [네트워크 요청 추적][2]의 지침을 따라 Datadog Tracking HTTP Client 패키지를 포함하고 HTTP 추적을 활성화합니다. 여기에 다음과 같은 변경 사항이 포함되어 있어 Flutter 애플리케이션이 호출하는 내부, 퍼스트 파티 출처 목록이 추가됩니다.
    ```dart
    final configuration = DatadogConfiguration(
      // ...
      // added configuration
      firstPartyHosts: ['example.com', 'api.yourdomain.com'],
    )..enableHttpTracking()
    ```

### 설정 확인 {% #verifying-setup %}

1. 선호하는 IDE 또는 `flutter run`을 사용하여 애플리케이션을 실행합니다.
2. 애플리케이션 내 화면으로 이동합니다.
3. Flutter의 [Dev Tools][3]를 열고 [Network View][4]로 이동합니다.
4. RUM 리소스의 요청 헤더를 검사하고 [필수 헤더가 SDK에 의해 설정되었는지](#how-rum-resources-are-linked-to-traces) 확인합니다.

### OpenTelemetry 지원 {% #opentelemetry-support %}

모든 Datadog 자동 네트워크 추적 패키지([Datadog Tracking HTTP Client][5], [gRPC Interceptor][6], [GQL Link][7] 및 [Dio Interceptor][8])는 자동 헤더 생성과 헤더 수집을 통해 분산 트레이스를 지원합니다.

1. 위에 설명된 것과 같이 RUM을 APM과 연결하도록 설정합니다.

2. 다음과 같이 `firstPartyHosts` 대신 `firstPartyHostsWithTracingHeaders`를 사용합니다.
    ```dart
    final configuration = DatadogConfiguration(
      // ...
      // added configuration
      firstPartyHostsWithTracingHeaders: {
        'example.com': { TracingHeaderType.tracecontext },
      },
    )..enableHttpTracking()
    ```

    `firstPartyHostsWithTracingHeaders` takes `Map<String, Set<TracingHeaderType>>` as a parameter, where the key is a host and the value is a list of supported tracing header types.

    `TracingHeaderType` in an enum representing the following tracing header types:
      - `TracingHeaderType.datadog`: Datadog's propagator (`x-datadog-*`)
      - `TracingHeaderType.tracecontext`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `TracingHeaderType.b3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `TracingHeaderType.b3multi`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

    You can specify different header types for different hosts. For example, to send `b3` headers to `example.com` and `tracecontext` headers to `myapi.names`:

    ```dart
    final configuration = DatadogConfiguration(
      // ...
      firstPartyHostsWithTracingHeaders: {
        'example.com': { TracingHeaderType.b3 },
        'myapi.names': { TracingHeaderType.tracecontext },
      },
    )..enableHttpTracking()
    ```

    This information is merged with any hosts set in `DatadogConfiguration.firstPartyHosts`. Hosts specified in `firstPartyHosts` generate Datadog tracing headers by default.

[1]: /ko/real_user_monitoring/setup/install/?platform=flutter
[2]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=flutter
[3]: https://docs.flutter.dev/tools/devtools/overview
[4]: https://docs.flutter.dev/tools/devtools/network
[5]: https://pub.dev/packages/datadog_tracking_http_client
[6]: https://pub.dev/packages/datadog_grpc_interceptor
[7]: https://pub.dev/packages/datadog_gql_link
[8]: https://pub.dev/packages/datadog_dio
