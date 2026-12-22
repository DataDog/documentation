## 自動リソース収集 {% #automated-resource-collection %}

デフォルトでは、SDK は HTTP リクエストを `DiagnosticListener` を通じてリソースとして追跡します。これは、サードパーティライブラリによって発行されたものを含む、すべての `HttpClient` リクエストを対象とします。

リソースの自動追跡を無効にする場合、または自動追跡されたリソースをフィルタリングまたは変更する場合は、`DdRumConfiguration` を設定します:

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

## 手動リソース収集 {% #manual-resource-collection %}

サードパーティプロバイダーの API などのカスタムリソースを追跡するには、ロードの開始時に追跡を開始し、終了時に停止します。開始時に安定したリソースキー、HTTP メソッド、URL を指定し、停止時にステータスコード、種類、サイズを指定します。

```csharp
DdRum.StartResource("api-call-1", RumResourceMethod.Get, "https://api.example.com/users");
// ... fetch the resource ...
DdRum.StopResource("api-call-1", 200, RumResourceKind.Xhr, 2048);
```

収集される属性については、[収集データ][1] を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=maui
