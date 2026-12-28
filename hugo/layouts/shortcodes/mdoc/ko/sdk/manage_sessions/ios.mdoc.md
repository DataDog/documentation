## 세션 샘플링 비율 구성 {% #configure-the-session-sample-rate %}

Datadog으로 전송되는 RUM 세션의 비율을 제어하려면 `RUM.Configuration`에서 `sessionSampleRate` 매개변수를 사용합니다. 값은 `0.0`와 `100.0` 사이여야 합니다. `0.0` 값은 세션이 전송되지 않음을 의미하며, `100.0`(기본값)은 모든 세션이 전송됨을 의미합니다. 전체 매개변수에 대한 설명은 [초기화 매개변수][1]를 참조하세요.

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogRUM

RUM.enable(
  with: RUM.Configuration(
    applicationID: "<rum application id>",
    sessionSampleRate: 100
  )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogRUM;

DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<rum application id>"];
configuration.sessionSampleRate = 100;

[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

세션 샘플링 비율을 조정할 수 있지만, Datadog은 데이터 보존량을 제어하려면 [보존 필터][2]를 사용할 것을 권장합니다.

## 세션 ID 가져오기 {% #retrieve-the-session-id %}

RUM 세션 ID를 검색하면 문제 해결에 도움이 될 수 있습니다. 예를 들어, 지원 요청, 이메일 또는 버그 보고서에 세션 ID를 첨부하면, 지원팀이 나중에 Datadog에서 사용자 세션을 찾을 수 있습니다.

`RUM.Configuration.onSessionStart` 콜백을 기다리지 않고 런타임 중에 RUM 세션 ID에 액세스할 수 있습니다.

```swift
RUMMonitor.shared().currentSessionID(completion: { sessionId in
  currentSessionId = sessionId
})
```

[1]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#initialization-parameters
[2]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
