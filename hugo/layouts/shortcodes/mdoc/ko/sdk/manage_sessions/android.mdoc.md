## 세션 샘플링 비율 구성 {% #configure-the-session-sample-rate %}

RUM 세션 샘플링 비율을 설정하려면 RUM 구성에서 `setSessionSampleRate(<sampleRate>)`을 사용하세요. 샘플링 비율은 0에서 100 사이의 백분율로, `0`은 RUM 이벤트가 전송되지 않음을 의미하고 `100` (기본값)는 모든 세션이 유지됨을 의미합니다.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .setSessionSampleRate(100.0f)
    .build()
Rum.enable(rumConfig)
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder(applicationId)
    .setSessionSampleRate(100.0f)
    .build();
Rum.enable(rumConfig);
```

{% /tab %}
{% /tabs %}

세션 샘플링 비율을 조정할 수 있지만, Datadog은 유지되는 볼륨을 제어하기 위해 [보존 필터][1]를 사용할 것을 권장합니다. 전체 매개변수 참조는 [초기화 매개변수][2]를 참조하세요.

## 세션 ID 검색 {% #retrieve-the-session-id %}

RUM 세션 ID를 검색하면 문제 해결에 도움이 될 수 있습니다. 예를 들어, 지원 요청, 이메일 또는 버그 보고서에 세션 ID를 첨부하면, 지원팀이 나중에 Datadog에서 사용자 세션을 찾을 수 있습니다.

`sessionStarted` 이벤트를 기다리지 않고 런타임 중에 RUM 세션 ID에 액세스할 수 있습니다.

```kotlin
GlobalRumMonitor.get().getCurrentSessionId { sessionId ->
  currentSessionId = sessionId
}
```

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[2]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
