추적 동의를 구성하려면 [Datadog SDK 설치][1]의 **추적 동의 구성(GDPR 규정 준수)** 단계를 참조하세요.

### 현재 세션 중지 {% #stop-the-current-session %}

`DdRum.StopSession`을 호출하여 현재 RUM 세션을 종료합니다. 다음에 이벤트가 기록될 때(예: 새 뷰 또는 탭) 새 세션이 생성됩니다.

```csharp
DdRum.StopSession();
```

[1]: /ko/real_user_monitoring/setup/install/?platform=maui
