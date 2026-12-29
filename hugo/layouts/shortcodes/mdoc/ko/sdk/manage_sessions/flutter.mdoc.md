## 세션 샘플링 비율 설정 {% #configure-the-session-sample-rate %}

`DatadogRumConfiguration`의 `sessionSamplingRate` 매개변수를 사용하여 SDK가 Datadog으로 전송하는 세션의 비율을 `0.0`에서 `100.0` 사이로 설정합니다. 기본값은 `100.0`(모든 세션)입니다.

```dart
final configuration = DatadogConfiguration(
    // other configuration...
    rumConfiguration: DatadogRumConfiguration(
        applicationId: '<YOUR_APPLICATION_ID>',
        sessionSamplingRate: 100.0,
    ),
);
```

세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터][1]를 사용하여 보존되는 데이터 양을 제어할 것을 권장합니다. 전체 매개변수 참조는 [초기화 매개변수][2]를 참조하세요.

## 세션 ID 조회 {% #retrieve-the-session-id %}

RUM 세션 ID를 검색하면 문제 해결에 도움이 될 수 있습니다. 예를 들어, 지원 요청, 이메일 또는 버그 보고서에 세션 ID를 첨부하면, 지원팀이 나중에 Datadog에서 사용자 세션을 찾을 수 있습니다.

`sessionStarted` 이벤트를 기다리지 않고 런타임 중에 RUM 세션 ID에 액세스할 수 있습니다.

```dart
final sessionId = await DatadogSdk.instance.rum?.getCurrentSessionId();
```

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter#initialization-parameters
