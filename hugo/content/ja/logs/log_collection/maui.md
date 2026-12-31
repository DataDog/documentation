---
description: .NET MAUI アプリケーションからログを収集します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-maui
  tag: ソースコード
  text: dd-sdk-maui source code
- link: logs/explorer
  tag: ドキュメント
  text: ログの調査方法を学ぶ
title: .NET MAUI ログ収集
---
## 概要 {#overview}

[Datadog の `Datadog.Maui` クライアントサイドロギングライブラリ][1] を使用して、.NET MAUI で構築された iOS および Android アプリケーションから Datadog にログを送信し、以下の機能を利用します: 

* Datadog に JSON 形式でネイティブにログを記録します。
* マネージド C# の例外を転送します。
* 実際のクライアント IP アドレスと User-Agent を記録します。
* 自動的な一括送信でネットワーク使用量を最適化します。
* グローバル属性、ユーザー情報、アカウント情報をログに追加します。

## セットアップ {#setup}

1. ログを送信する前に、[.NET MAUI セットアップドキュメント][2] に従って Datadog SDK を初期化します。`DdSdk.Initialize` (または `.UseDatadog(...)` ビルダー拡張機能) が `DdLogs.Enable()` の前に実行されることを確認してください。

2. ログ機能を有効にします。

   ビルダー拡張機能を使用する場合: 

   ```csharp
   using Datadog.Maui;
   using Datadog.Maui.Configuration;
   using Datadog.Maui.Hosting;

   public static MauiApp CreateMauiApp()
   {
       var builder = MauiApp.CreateBuilder();
       builder
           .UseMauiApp<App>()
           .UseDatadog(new DdSdkConfiguration
           {
               ClientToken = "<CLIENT_TOKEN>",
               Environment = "<ENV_NAME>",
               TrackingConsent = TrackingConsent.Granted,{% region-param key="maui_site_config" /%}
           })
           .UseDatadogLogs();

       return builder.Build();
   }
   ```

   またはスタンドアロン API を使用する場合は、`DdSdk.Initialize` の後に `DdLogs.Enable()` を呼び出します: 

   ```csharp
   using Datadog.Maui;

   DdLogs.Enable();
   ```

3. 次のいずれかのメソッドを使用してログエントリを送信します: 

   ```csharp
   DdLogs.Debug("A debug message.");
   DdLogs.Info("Some relevant information?");
   DdLogs.Warn("An important warning...");
   DdLogs.Error("An error was met!");
   ```

   ログメッセージは Datadog の [Log Explorer][3] に送信され、SDK の初期化時に設定したサービス名の下に表示されます。

## ログのエンリッチメント {#enrich-your-logs}

ログは、コア SDK ですでに設定されているコンテキストを継承します。すべての呼び出しに同じメタデータを添付する必要はありません。一度設定すれば、出力されるすべてのログにそれが含まれます。

### グローバル属性 {#global-attributes}

`DdSdk.AddAttribute` (または `DdSdk.AddAttributes`) で追加された属性は、呼び出し後に出力されるすべてのログ、RUM イベント、およびトレースに添付されます。機能フラグ、実験 ID、リリースチャネルなど、横断的なコンテキストに使用します。

```csharp
DdSdk.AddAttribute("plan", "premium");
DdSdk.AddAttribute("experiment", "new-checkout-flow");

// Remove when the context no longer applies
DdSdk.RemoveAttribute("experiment");
```

### ユーザー情報 {#user-information}

`DdSdk.SetUserInfo` を使用して、現在のユーザーの識別情報をすべてのログ行に添付します。これにより、サポートチケットを調査する際に、特定のユーザーに関連するログのトリアージが容易になります。

```csharp
DdSdk.SetUserInfo("user-123", "Jane Doe", "jane@example.com",
    new Dictionary<string, object> { { "plan", "premium" } });
```

属性の完全なリファレンスについては、[Track user sessions][4] を参照します。

### アカウント情報 {#account-information}

B2B アプリケーションでは、`DdSdk.SetAccountInfo` がすべてのログにアカウント識別情報を付与します。ユーザー情報の代わりに使用せず、ユーザー情報と併用します。

```csharp
DdSdk.SetAccountInfo("acct-456", "Acme Corp",
    new Dictionary<string, object> { { "tier", "enterprise" } });
```

## カスタムエンドポイント {#custom-endpoint}

ローカルのモックサーバー、オンプレミスの Datadog デプロイメント、または企業プロキシに対してテストを行う場合は、ログを有効にする際に `CustomEndpoint` を渡します: 

```csharp
DdLogs.Enable(new DdLogsConfiguration
{
    CustomEndpoint = "https://logs-proxy.example.com/v1/input"
});
```

SDK の他のトラフィックもプロキシ経由でルーティングする必要がある場合は、SDK 自体で `ProxyConfiguration` を設定します。[Advanced Configuration > Proxy configuration][5] を参照します。

## バッチ収集 {#batch-collection}

すべてのログは、まずローカルデバイスにバッチで保存されます。各バッチは、取り込み仕様に従います。バッチは、ネットワークが利用可能になり、Datadog SDK がエンドユーザーの体験に影響を与えない程度にバッテリー残量が十分になり次第、送信されます。アプリケーションがフォアグラウンドにあるときにネットワークが利用できない場合、またはデータのアップロードが失敗した場合、そのバッチは正常に送信できるようになるまで保持されます。

つまり、ユーザーがオフライン中にアプリケーションを開いたとしても、データが失われることはありません。

ディスク上のデータは、古くなりすぎると自動的に破棄されます。これにより、SDK がディスク容量を過度に使用しないようにします。

データは Datadog にアップロードされる前、アプリケーションのキャッシュディレクトリにクリアテキストで保存されます。

## 参考情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-maui
[2]: /ja/real_user_monitoring/setup/install/?platform=maui
[3]: /ja/logs/explorer
[4]: /ja/real_user_monitoring/enrich_rum_data/track_user_ids/?platform=maui#set-user-information
[5]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui#proxy-configuration