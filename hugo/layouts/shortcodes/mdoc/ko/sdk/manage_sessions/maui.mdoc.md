## 세션 샘플링 비율 구성 {% #configure-the-session-sample-rate %}

세션 샘플링 비율은 Datadog으로 전송되는 RUM 세션의 비율을 제어합니다. RUM을 활성화할 때 `SessionSampleRate`을 0에서 100 사이의 값으로 설정합니다. 기본값은 `100.0`이며, 모든 세션을 유지합니다.

```csharp
.UseDatadogRum(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    SessionSampleRate = 100.0,
})
```

세션 샘플링 비율을 조정할 수 있지만, Datadog은 [보존 필터][1]를 사용하여 보존되는 데이터 양을 제어할 것을 권장합니다.

## 세션 ID 가져오기 {% #retrieve-the-session-id %}

RUM 세션 ID를 검색하면 문제 해결에 도움이 될 수 있습니다. 예를 들어, 지원 요청, 이메일 또는 버그 보고서에 세션 ID를 첨부하면, 지원팀이 나중에 Datadog에서 사용자 세션을 찾을 수 있습니다.

런타임에 RUM 세션 ID에 액세스하려면 `DdRum.GetCurrentSessionId()`을 사용합니다(.NET MAUI SDK v0.2.0 이상 필요). 활성 세션이 아직 없으면 `null`을 반환합니다.

```csharp
string? sessionId = DdRum.GetCurrentSessionId();
```

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
