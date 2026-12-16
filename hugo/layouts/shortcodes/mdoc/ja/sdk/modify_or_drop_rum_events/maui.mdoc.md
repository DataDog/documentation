## RUM イベントの変更 {% #modify-rum-events %}

RUM イベントが Datadog に送信される前にその属性を変更するには、RUM を有効にする際に `DdRumConfiguration` でイベントマッパーを設定します。.NET MAUI SDK は、エラー、アクション、およびリソースイベント用のマッパーを提供します。各マッパーはイベントを受け取り、自動的に追跡されるイベントと手動で追跡されるイベントの両方に適用されます。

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

## RUM イベントの破棄 {% #drop-rum-events %}

イベントを完全に破棄するには、そのイベントマッパーから `null` を返します: 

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

エラー、アクション、およびリソースイベントを破棄できます。.NET MAUI SDK にはビューイベント用のマッパーがないため、ビューイベントを変更または破棄することはできません。

## 変更可能な属性{% #modifiable-attributes %}

| イベントタイプ| マッパー| プロパティ|
|---|---|---|
| エラー| `ErrorEventMapper` | `Message`、`Source`、`Stacktrace`、`Context`、`TimestampMs` |
| アクション| `ActionEventMapper` | `Name` |
| リソース| `ResourceEventMapper` | `Url` |
