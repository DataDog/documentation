---
description: 複雑なアプリケーションアーキテクチャやマルチテナントシナリオ向けに、複数の名前付き RUM モバイル SDK インスタンスを設定および管理します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: Explorer で RUM データを可視化する
title: モバイル SDK の複数インスタンスを使用する
---
## 概要 {#overview}


<div class="alert alert-info">SDK の複数インスタンスを使用するには、バージョン <code>2.0.0</code> 以降を使用する必要があります。<a href="https://docs.datadoghq.com/real_user_monitoring/guide/mobile-sdk-upgrade">RUM モバイル SDK のアップグレード</a>ガイドを参照してください。</div>

このガイドに従って、SDK の複数の名前付きインスタンスを使用します。SDK の多くのメソッドは、引数として SDK インスタンスを任意で受け取ります。指定されない場合、その呼び出しはデフォルト (名前なし) の SDK インスタンスに関連付けられます。

**注**: SDK インスタンス名は、アプリケーションの実行間で一貫している必要があります。SDK イベントの保存パスは、SDK インスタンス名によって決まります。

**注**: Session Replay は、一度に 1 つのコアでしか実行できません。別のコアに切り替えるには、まず Session Replay が現在実行されているコアを停止します。

{{< tabs >}}
{{% tab "Android" %}}

```kotlin
val namedSdkInstance = Datadog.initialize("myInstance", context, configuration, trackingConsent)

val userInfo = UserInfo(...)
Datadog.setUserInfo(userInfo, sdkCore = namedSdkInstance)

Logs.enable(logsConfig, namedSdkInstance)
val logger = Logger.Builder(namedSdkInstance)
    // ...
    .build()

Trace.enable(traceConfig, namedSdkInstance)

// OpenTelemetry (recommended)
val tracer  = GlobalOpenTelemetry.get().getTracer("...")

// Datadog API
val tracer = DatadogTracing.newTracerBuilder(namedSdkInstance)
    // ...
    .build()

Rum.enable(rumConfig, namedSdkInstance)
GlobalRumMonitor.get(namedSdkInstance)

NdkCrashReports.enable(namedSdkInstance)

WebViewTracking.enable(webView, allowedHosts, namedSdkInstance)

SessionReplay.enable(sessionReplayConfig, namedSdkInstance)
```

**注**:
WebView コンポーネントでインストルメンテーションを機能させるには、WebView で JavaScript が有効になっていることが非常に重要です。有効にするには、次のコードスニペットを使用できます。

```kotlin
webView.settings.javaScriptEnabled = true
```

`Datadog.getInstance(<name>)` を呼び出して名前付き SDK インスタンスを取得し、`Datadog.isInitialized(<name>)` メソッドを使用してその SDK インスタンスが初期化されているかどうかを確認できます。

{{% /tab %}}
{{% tab "iOS" %}}

```swift
import DatadogCore
import DatadogRUM
import DatadogLogs
import DatadogTrace

let core = Datadog.initialize(
    with: configuration,
    trackingConsent: trackingConsent,
    instanceName: "my-instance"
)

RUM.enable(
    with: RUM.Configuration(applicationID: "<RUM Application ID>"),
    in: core
)

Logs.enable(in: core)

Trace.enable(in: core)

SessionReplay.enable(with: sessionReplayConfig, in: core)
```

名前付き SDK インスタンスが初期化されたら、`Datadog.sdkInstance(named: "<name>")` を呼び出して取得し、以下のように使用できます。

```swift
import DatadogCore

let core = Datadog.sdkInstance(named: "my-instance")
```

### ログ {#logs}

```swift
import DatadogLogs

let logger = Logger.create(in: core)
```

### トレース {#trace}

```swift
import DatadogRUM

let monitor = RUMMonitor.shared(in: core)
```

### RUM {#rum}

```swift
import DatadogRUM

let monitor = RUMMonitor.shared(in: core)
```

{{% /tab %}}
{{< /tabs >}}


## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}