## RUM 이벤트 수정 {% #modify-rum-events %}

Datadog으로 전송되기 전에 RUM 이벤트의 속성을 수정하려면 RUM을 활성화할 때 `DdRumConfiguration`에 이벤트 매퍼를 설정합니다. .NET MAUI SDK는 오류, 작업 및 리소스 이벤트를 위한 매퍼를 제공합니다. 각 매퍼는 이벤트를 수신하며, 자동으로 추적되는 이벤트와 수동으로 추적되는 이벤트 모두에 적용됩니다.

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    ErrorEventMapper = errorEvent =>
    {
        // Attach extra context to every error
        errorEvent.Context["team"] = "mobile";

        // Modify the message
        errorEvent.Message = "[MyApp] " + errorEvent.Message;

        return errorEvent;
    },
    ActionEventMapper = action => action,
    ResourceEventMapper = resource => resource,
});
```

## RUM 이벤트 버리기 {% #drop-rum-events %}

이벤트를 완전히 버리려면 해당 이벤트 매퍼에서 `null`을 반환합니다.

```csharp
DdRum.Enable(new DdRumConfiguration
{
    ApplicationId = "<APPLICATION_ID>",
    ErrorEventMapper = errorEvent =>
        errorEvent.Message.Contains("ignore-this") ? null : errorEvent,
    ActionEventMapper = action =>
        action.Name.Contains("Debug") ? null : action,
    ResourceEventMapper = resource =>
        resource.Url.Contains("analytics") ? null : resource,
});
```

오류, 작업 및 리소스 이벤트를 버릴 수 있습니다. .NET MAUI SDK에는 뷰 이벤트를 위한 매퍼가 없으므로 뷰 이벤트는 수정하거나 버릴 수 없습니다.

## 수정 가능한 속성 {% #modifiable-attributes %}

| 이벤트 유형 | 매퍼 | 속성 |
|---|---|---|
| 오류 | `ErrorEventMapper` | `Message`, `Source`, `Stacktrace`, `Context`, `TimestampMs` |
| 작업 | `ActionEventMapper` | `Name` |
| 리소스 | `ResourceEventMapper` | `Url` |
