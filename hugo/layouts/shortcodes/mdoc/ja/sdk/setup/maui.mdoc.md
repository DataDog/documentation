<!--
This partial contains setup instructions for the .NET MAUI SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

このページでは、Datadog .NET MAUI SDK を使用して .NET MAUI アプリケーションをインスツルメントする方法について説明します。

.NET MAUI SDK は、[Real User Monitoring (RUM)][1]、[Error Tracking][2]、[Session Replay][5]、および [Product Analytics][6] をサポートしており、iOS 15.0 以降および Android API レベル 23 以降の .NET 9.0 および .NET 10.0 で動作します。

## セットアップ {% #setup %}

{% stepper %}

{% step title="依存関係の追加" %}
MAUI プロジェクトの `.csproj` ファイル内の [`Datadog.Maui`][3] に `PackageReference` を追加します: 

```xml
<PackageReference Include="Datadog.Maui" Version="<latest_version>" />
```
{% /step %}

{% step title="SDKの初期化" %}

SDK には 2 つの初期化パターンがあります。アプリのホスティングスタイルに合うパターンを選択します。EU ユーザー向けに GDPR に準拠するには、**追跡同意の設定 (GDPR コンプライアンス)**のステップを参照し、ライブラリの初期化については [その他の設定オプション][4] を参照します。

#### パターン 1: ビルダー拡張機能 (推奨) {% #pattern-1-builder-extensions-recommended %}

`MauiProgram.CreateMauiApp` で `MauiAppBuilder` に `UseDatadog*` 拡張機能をチェーンします: 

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
            TrackingConsent = TrackingConsent.Granted,
            Service = "<SERVICE_NAME>",{% region-param key="maui_site_config" /%}
            NativeCrashReportEnabled = true,
            FirstPartyHosts = new List<FirstPartyHost>
            {
                new() { Match = "api.example.com", HeaderTypes = new List<TracingHeaderType> { TracingHeaderType.Datadog, TracingHeaderType.TraceContext } }
            },
        })
        .UseDatadogLogs()
        .UseDatadogTrace()
        .UseDatadogRum(new DdRumConfiguration
        {
            ApplicationId = "<APPLICATION_ID>",
            SessionSampleRate = 100.0,
        });

    return builder.Build();
}
```

#### パターン 2: スタンドアロン呼び出し {% #pattern-2-standalone-calls %}

カスタムホストパイプラインを既に使用しているアプリや、必要になったときに機能を有効にしたいアプリの場合は、静的 API を直接呼び出します。自動ページ追跡機能とアクション追跡機能が MAUI の `Application` イベントをサブスクライブできるように、ページコンストラクターから (または `Application.Current` が設定された後の任意のタイミングで) `DdRum.Enable` を呼び出します。

```csharp
using Datadog.Maui;
using Datadog.Maui.Configuration;

public static MauiApp CreateMauiApp()
{
    var builder = MauiApp.CreateBuilder();
    builder.UseMauiApp<App>();

    DdSdk.Initialize(new DdSdkConfiguration
    {
        ClientToken = "<CLIENT_TOKEN>",
        Environment = "<ENV_NAME>",
        TrackingConsent = TrackingConsent.Granted,
        // ...
    });

    return builder.Build();
}

public partial class MainPage : ContentPage
{
    public MainPage()
    {
        InitializeComponent();

        DdLogs.Enable();
        DdTrace.Enable();
        DdRum.Enable(new DdRumConfiguration { ApplicationId = "<APPLICATION_ID>" });
    }
}
```

#### ファイルベースの設定{% #file-based-configuration %}

実行時に JSON ファイルから SDK 設定を読み込むこともできます: 

```json
{
  "ClientToken": "<CLIENT_TOKEN>",
  "Environment": "<ENV_NAME>",
  "Site": "Us1",
  "Service": "<SERVICE_NAME>",
  "TrackingConsent": "Granted",
  "FirstPartyHosts": [
    { "Match": "api.example.com", "HeaderTypes": ["Datadog", "TraceContext"] }
  ]
}
```

```csharp
string json = File.ReadAllText("appsettings.json");
var config = FileBasedConfiguration.ParseJsonConfig(json);
DdSdk.Initialize(config);
```

セッションのサンプルレートを調整することは可能ですが、Datadog では保持するデータ量を制御するために [保持フィルター][7] を使用することを推奨しています。
{% /step %}

{% step title="追跡同意の設定 (GDPR コンプライアンス)" %}

GDPR に準拠するため、SDK は初期化時に追跡同意の値を必要とします。追跡同意には、以下のいずれかの値を指定できます: 

- `TrackingConsent.Pending`: SDK はデータの収集とバッチ処理を開始しますが、収集エンドポイントには送信しません。SDK は、新しい追跡同意の値が設定されるのを待ってから、バッチ処理されたデータの扱いを決定します。
- `TrackingConsent.Granted`: SDK はデータの収集を開始し、データ収集エンドポイントに送信します。
- `TrackingConsent.NotGranted`: SDK はデータを収集しません。ログ、トレース、または RUM イベントを手動で送信することはできません。

SDK の初期化後に追跡同意を更新するには、`DdSdk.SetTrackingConsent(<NEW_CONSENT>)` を呼び出します。SDK は新しい同意内容に従って動作を変更します。例えば、現在の追跡同意が `TrackingConsent.Pending` で、それを以下のように更新した場合: 

- `TrackingConsent.Granted`: SDK は、現在バッチ処理されているすべてのデータと今後のデータを、データ収集エンドポイントに直接送信します。
- `TrackingConsent.NotGranted`: SDK はすべてのバッチデータを消去し、以降のデータは収集しません。

```csharp
// For example, after the user accepts a consent dialog:
DdSdk.SetTrackingConsent(TrackingConsent.Granted);
```
{% /step %}

{% step title="RUM を有効にしてデータの送信を開始する" %}

RUM を有効にしてデータの送信を開始する方法については、[Datadog RUM モジュールの有効化](/real_user_monitoring/setup/enable_rum/?platform=maui)を参照します。
{% /step %}

{% /stepper %}

## デバイスがオフライン時のデータ送信 {% #sending-data-when-device-is-offline %}

RUM は、ユーザーのデバイスがオフラインの時でもデータの可用性を確保するのに役立ちます。ネットワーク環境が悪い場合やデバイスのバッテリー残量が少なすぎる場合は、すべての RUM イベントがまずローカルデバイスにバッチとして保存されます。

各バッチはインテーク仕様に従います。Datadog SDK がエンドユーザーのエクスペリエンスに影響を与えないよう、ネットワークが利用可能になり、バッテリー残量が十分になるとすぐに送信されます。アプリケーションがフォアグラウンドにある間にネットワークが利用できない場合、またはデータのアップロードに失敗した場合は、正常に送信できるまでバッチが保持されます。

つまり、ユーザーがオフライン中にアプリケーションを開いた場合でも、データが失われることはありません。SDK がディスク容量を過度に使用しないように、古くなったデータはディスクから自動的に破棄されます。

[1]: /ja/real_user_monitoring/
[2]: /ja/error_tracking/frontend/mobile/maui/
[3]: https://www.nuget.org/packages/Datadog.Maui
[4]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui
[5]: /ja/session_replay/
[6]: /ja/product_analytics/
[7]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
