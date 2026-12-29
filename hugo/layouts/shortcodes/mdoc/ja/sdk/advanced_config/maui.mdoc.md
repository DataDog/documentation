<!--
This partial contains advanced configuration instructions for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

まだ SDK (ソフトウェア開発キット) をセットアップしていない場合は、[アプリ内セットアップ手順][1]に従うか、[.NET MAUI RUM セットアップドキュメント][2]を参照します。

## 操作の追跡 {% #track-operations %}

操作 API を使用して、チェックアウト、ファイルアップロード、オンボーディングシーケンスなどの複数ステップのフローを追跡します。操作は複数のビューにまたがります。

```csharp
// Start the operation
DdRum.StartOperation(
    "checkout",
    operationKey: "op-1",
    new Dictionary<string, object> { { "step", "payment" } });

// On success
DdRum.SucceedOperation("checkout", operationKey: "op-1");

// On failure
DdRum.FailOperation(
    "checkout",
    OperationFailure.Error,
    operationKey: "op-1",
    new Dictionary<string, object> { { "error_code", 500 } });
```

詳細については、[重要な操作の追跡][3]を参照してください。

## プロキシ設定 {% #proxy-configuration %}

すべての SDK トラフィックをプロキシ経由でルーティングするには、SDK の初期化時に `ProxyConfiguration` を渡します: 

```csharp
DdSdk.Initialize(new DdSdkConfiguration
{
    ClientToken = "<CLIENT_TOKEN>",
    Environment = "<ENV_NAME>",
    TrackingConsent = TrackingConsent.Granted,
    ProxyConfiguration = new ProxyConfiguration
    {
        Type = ProxyType.Http,
        Address = "proxy.example.com",
        Port = 8080,
        Username = "user",       // optional, HTTP/HTTPS only
        Password = "password"    // optional, HTTP/HTTPS only
    }
});
```

サポートされているプロキシタイプ: `Http`、`Https`、`Socks`。認証は HTTP (ハイパーテキスト転送プロトコル) および HTTPS (Hypertext Transfer Protocol Secure) プロキシでのみサポートされています。

同じ設定を JSON (JavaScript Object Notation) ファイルから読み込むこともできます: 

```json
{
  "ClientToken": "<CLIENT_TOKEN>",
  "Environment": "<ENV_NAME>",
  "ProxyConfiguration": {
    "Type": "Http",
    "Address": "proxy.example.com",
    "Port": 8080,
    "Username": "user",
    "Password": "password"
  }
}
```

## カスタムエンドポイント {% #custom-endpoints %}

ローカルのモックサーバー、オンプレミスの Datadog デプロイメント、または企業プロキシに対してテストを行う場合、Logs および Traces 機能では、有効化時にカスタムエンドポイントを指定できます: 

```csharp
DdLogs.Enable(new DdLogsConfiguration
{
    CustomEndpoint = "https://logs-proxy.example.com/v1/input"
});

DdTrace.Enable(new DdTraceConfiguration
{
    CustomEndpoint = "https://traces-proxy.example.com/v1/input"
});
```

## RUM データのエンリッチメント {% #enrich-rum-data %}

RUM (リアルユーザーモニタリング) イベントにカスタムコンテキストやユーザー情報などを追加するには、[RUM データのエンリッチメント][4]を参照します。

[1]: https://app.datadoghq.com/rum/application/create
[2]: /ja/real_user_monitoring/setup/install/?platform=maui
[3]: /ja/real_user_monitoring/track_critical_operations/
[4]: /ja/real_user_monitoring/enrich_rum_data/
