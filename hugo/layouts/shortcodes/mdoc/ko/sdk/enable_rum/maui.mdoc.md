<!--
This partial contains instructions for enabling RUM with the .NET MAUI SDK.
-->

[.NET MAUI SDK를 초기화](/real_user_monitoring/setup/install/)한 후, `DdRum.Enable`를 호출하거나 `UseDatadogRum` 빌더 확장을 사용하여 RUM 모듈을 활성화하고 데이터 전송을 시작합니다.

```csharp
DdRum.Enable(new DdRumConfiguration { ApplicationId = "<APPLICATION_ID>" });
```

RUM이 활성화되면 SDK는 뷰, 사용자 상호 작용, 네트워크 요청 및 오류를 자동으로 추적합니다.
