{% alert level="info" %}
백그라운드 이벤트를 추적하면 추가 세션이 발생할 수 있으며, 이는 청구에 영향을 줄 수 있습니다. 질문이 있는 경우 [Datadog 지원팀에 문의][1]하세요.
{% /alert %}

애플리케이션이 백그라운드에 있을 때(예를 들어 활성 조회를 사용할 수 없을 때) 충돌 및 네트워크 요청과 같은 이벤트를 추적할 수 있습니다. 백그라운드 이벤트를 추적하면 뷰가 표시되기 전이나 사용자가 앱을 백그라운드로 전환한 후 발생하는 크래시를 보고하는 데도 도움이 됩니다.

백그라운드 이벤트를 추적하려면 RUM을 활성화할 때 `TrackBackgroundEvents` 값을 `true` 값으로 설정하세요.

```csharp
.UseDatadogRum(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    TrackBackgroundEvents = true,
})
```

[1]: /ko/help/
