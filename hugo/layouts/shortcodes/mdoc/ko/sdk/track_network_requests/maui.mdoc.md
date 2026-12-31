## 자동 리소스 수집 {% #automated-resource-collection %}

기본적으로 SDK는 `DiagnosticListener`을 통해 HTTP 요청을 리소스로 추적합니다. 이는 타사 라이브러리에서 발행한 요청을 포함하여 모든 `HttpClient` 요청에 적용됩니다.

자동 리소스 추적을 비활성화하거나 자동으로 추적되는 리소스를 필터링 또는 수정하려면 `DdRumConfiguration`을 구성하세요.

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",

    // Disable automatic resource tracking
    AutomaticResourceTracking = false,

    // Or filter or modify auto-tracked resources
    ResourceEventMapper = (resource) =>
    {
        if (resource.Url.Contains("analytics")) return null;  // drop
        return resource;
    },
});
```

## 수동 리소스 수집 {% #manual-resource-collection %}

타사 공급자 API와 같은 사용자 지정 리소스를 추적하려면 로드 전후에 시작하고 중지하세요. 시작할 때 안정적인 리소스 키, HTTP 메서드, URL을 제공하고, 중지할 때 상태 코드, 종류, 크기를 제공하세요.

```csharp
DdRum.StartResource("api-call-1", RumResourceMethod.Get, "https://api.example.com/users");
// ... fetch the resource ...
DdRum.StopResource("api-call-1", 200, RumResourceKind.Xhr, 2048);
```

수집된 속성에 대해서는 [수집된 데이터][1]를 참조하세요.

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=maui
