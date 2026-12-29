<!--
This partial contains setup instructions for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

このページでは、Datadog iOS SDK を使用して Apple プラットフォームのアプリケーションをインスツルメントする方法について説明します。

iOS SDK は、iOS、iPadOS、macOS、tvOS、watchOS、visionOS を含む Apple エコシステムをサポートしています。[Real User Monitoring (RUM)][1]、[Error Tracking][2]、[Product Analytics][3]、[Session Replay][4] をサポートしています。プラットフォームごとのサポート対象バージョンについては、[サポートされているバージョン](#supported-versions) を参照します。

## 前提条件{% #prerequisites %}

開始する前に、以下が必要です。
- Xcode 26 以降
- サポートされている Apple プラットフォームのデプロイメントターゲット (プラットフォームごとの最小 OS バージョンについては、[サポートされているバージョン](#supported-versions) を参照)
- RUM または Error Tracking が有効な Datadog アカウント

## セットアップ{% #setup %}

**セットアップ方法を選択します:**

- **[Agentic Onboarding (プレビュー版)][5]**: AI コーディングエージェント (Cursor、Claude Code) を使用して、1 つのプロンプトで iOS アプリケーションを自動的にインスツルメントします。エージェントがプロジェクト構造を検出し、RUM SDK を自動的に設定します。
- **手動セットアップ** (以下): 手順に従って、iOS アプリケーションに RUM SDK を手動で追加および設定します。

### 手動セットアップ{% #manual-setup %}

Apple プラットフォームのアプリケーションから Datadog に RUM データを送信するには、以下の手順を実行します。

{% stepper level="h4" %}

{% step title="依存関係の追加" %}
任意のパッケージマネージャーを使用して、iOS SDK をプロジェクトに追加します。Datadog では、Swift Package Manager (SPM) の使用を推奨しています。

**注**: macOS アプリの場合は、SDK バージョン 3.23.0 以降で Swift Package Manager を使用します。macOS では CocoaPods と Carthage はサポートされていません。

{% tabs %}
{% tab label="Swift Package Manager (SPM)" %}

Apple の Swift Package Manager を使用して統合するには、以下を `Package.swift` の依存関係として追加します:

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.17.0"))
```

プロジェクトで、以下のライブラリをリンクします:

```
DatadogCore
DatadogRUM
```

{% /tab %}
{% tab label="CocoaPods" %}

[CocoaPods][20] を使用して `dd-sdk-ios` をインストールできます:

```
pod 'DatadogCore'
pod 'DatadogRUM'
```


{% /tab %}
{% tab label="Carthage" %}

[Carthage][21] を使用して `dd-sdk-ios` をインストできます:

```
github "DataDog/dd-sdk-ios"
```

{% alert level="info" %}
Datadog は、ビルド済みの Carthage バイナリを提供していません。つまり、Carthage はソースから SDK をビルドします。
{% /alert %}

SDK をビルドして統合するには、以下を実行します:

```
carthage bootstrap --use-xcframeworks --no-use-binaries
```

ビルド後、以下の XCFramework を Xcode プロジェクトの [Frameworks, Libraries, and Embedded Content] (フレームワーク、ライブラリ、埋め込みコンテンツ) セクションに追加します:

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogRUM.xcframework
```


{% /tab %}
{% /tabs %}
{% /step %}

{% step title="SDK の初期化" %}

初期化スニペットで、環境名、サービス名、クライアントトークンを設定します。

SDK は、アプリのライフサイクルのなるべく早い段階、具体的には `AppDelegate` の `application(_:didFinishLaunchingWithOptions:)` コールバックで初期化する必要があります。`AppDelegate` は、アプリのライフサイクルイベントを処理するアプリのメインエントリポイントです。

ここで初期化することで、SDK はアプリケーションの起動時間を含むすべての測定値を正しく取得できます。SwiftUI で構築されたアプリの場合、`@UIApplicationDelegateAdaptor` を使用して `AppDelegate` にフックできます。

**注**: macOS では、`applicationWillFinishLaunching(_:)` など、なるべく早い段階で `NSApplicationDelegate` で SDK を初期化します。SwiftUI で構築されたアプリの場合は、`@NSApplicationDelegateAdaptor` を使用します。

{% alert level="warning" %}
SDK を他の場所 (例えば、後の段階でビューを読み込む際など) で初期化すると、特にアプリ起動時のパフォーマンスに関して、テレメトリが不正確になったり、欠落したりする可能性があります。
{% /alert %}

アプリケーションの新しいバージョンをデプロイせずに Datadog からサポートされている SDK 設定を管理するには、オプションの `remoteConfiguration` パラメータにリモート構成 ID を設定します。詳細については、[リモート構成][9] を参照します。

クライアントトークンを使用して、データを保護します。[Datadog API キー][6] のみを使用して `dd-sdk-ios` ライブラリを構成すると、iOS アプリケーションのバイトコード内でクライアント側にキーが公開されます。クライアントトークンの設定方法の詳細については、[クライアントトークンのドキュメント][7] を参照します。

{% site-region region="us" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

// Initialize Datadog SDK with your configuration
Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",  // From Datadog UI
    env: "<environment>",             // for example, "production", "staging"
    service: "<service name>",        // Your app's service name
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent  // GDPR compliance setting
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

// Initialize Datadog SDK with your configuration
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";  // Your app's service name
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];  // GDPR compliance setting
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .eu1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us3" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us3,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us5,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us1_fed,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us2_fed,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap2,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="uk1" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .uk1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

iOS SDK は、SDK の初期化時に指定したオプションに基づいて、ユーザーセッションを自動的に追跡します。その他の初期化パラメータについては、[高度な構成][10] を参照します。

`sessionSampleRate` パラメータを使用してセッションのサンプリングレートを調整できますが、Datadog では保持するデータ量を制御するために [保持フィルター][18] を使用することを推奨しています。詳細については、[セッションの管理][19] を参照します。

{% /step %}

{% step title="トラッキングへの同意の設定 (GDPR 準拠)" %}

GDPR 規制 (ヨーロッパのユーザーを対象とするアプリで必須) に準拠するため、iOS SDK では初期化時にトラッキングへの同意の値が必要です。

`trackingConsent` 設定には、次のいずれかの値を指定できます:

1. `.pending`: iOS SDK はデータの収集とバッチ処理を開始しますが、Datadog には送信しません。iOS SDK は、バッチ処理されたデータの取り扱いを決定するために、新しいトラッキングへの同意の値を待機します。
2. `.granted`: iOS SDK はデータの収集を開始し、Datadog に送信します。
3. `.notGranted`: iOS SDK はデータを一切収集しません。ログ、トレース、イベントは Datadog に送信されません。

iOS SDK の初期化後に **トラッキングへの同意の値を変更する** には、`Datadog.set(trackingConsent:)` API 呼び出しを使用します。iOS SDK は、新しい値に応じて動作を変更します。

例えば、現在のトラッキングへの同意の値が `.pending` の場合:

- 値を `.granted` に変更すると、iOS SDK は現在および将来のすべてのデータを Datadog に送信します。
- 値を `.notGranted` に変更すると、iOS SDK は現在のすべてのデータを消去し、将来のデータを収集しません。
{% /step %}

{% step title="RUM の有効化とデータ送信の開始" %}

RUM を構成して開始するには、[Datadog RUM モジュールの有効化](/real_user_monitoring/setup/enable_rum/?platform=ios) を参照します。
{% /step %}

{% /stepper %}

## デバイスのオフライン時のデータ送信{% #sending-data-when-device-is-offline %}

iOS SDK は、ユーザーのデバイスがオフラインのときでもデータの可用性を維持します。ネットワーク環境が悪い場合やバッテリー残量が少ない場合、すべてのイベントはまずローカルデバイスにバッチとして保存されます。バッチは、ネットワークが利用可能で、バッテリー残量が十分な場合に送信されます。ネットワーク経由のアップロードに失敗した場合、そのバッチは正常に送信できるようになるまで保持されます。

つまり、ユーザーがオフライン中にアプリケーションを開いた場合でも、データが失われることはありません。

**注**: ディスク上のデータは、古くなりすぎると自動的に破棄され、iOS SDK によるディスク容量の過度な使用を防ぎます。

## サポートされているバージョン{% #supported-versions %}

Datadog iOS SDK は、iOS、iPadOS、macOS、tvOS、watchOS、visionOS のすべての Apple プラットフォームで Real User Monitoring をインスツルメントするための単一の SDK です。このセクションで、各プラットフォームの最小 OS バージョン、利用可能な依存関係マネージャー、および Datadog モジュールを確認します。

RUM iOS SDK は、以下のプラットフォームとバージョンをサポートしています: 

| プラットフォーム | サポート対象 | バージョン | 備考 |
|--------|-------------|---------|-------|
| iOS | {% x/ %} | 15+ | |
| iPadOS | {% x/ %} | 15+ | |
| tvOS | {% x/ %} | 15+ | |
| visionOS | {% x/ %} | 1.0+ | |
| watchOS | {% x/ %} | 9+ | |
| macOS (iPad 向けに設計) | {% x/ %} | 15+ | |
| macOS (Catalyst) | 部分的にサポート | 12+ | Catalyst はビルドモードでのみサポートされます。つまり、macOS ターゲットはビルドできますが、SDK の機能はこのターゲットでは動作しない可能性があります。|
| macOS | {% x/ %} | 12+ | プレビュー段階です。SDK 3.23.0 以降と Swift Package Manager が必要です。[macOS サポート](#macos-support)のセクションを参照します。|
| Linux | | 該当なし | |

### プラットフォーム別のモジュールサポート {% #module-support-by-platform %}

| モジュール | iOS | macOS | tvOS | watchOS | visionOS | 備考 |
|--------|-----|-------|------|---------|----------|-------|
| DatadogCore | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogLogs | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogTrace | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogCrashReporting | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogRUM | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | watchOS: 自動ビュー/アクション追跡、フレームレート監視、メモリ警告検出は利用できません。macOS: 違いについては、[macOS サポート](#macos-support)のセクションを参照します。|
| DatadogFlags | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogProfiling | {% x/ %} | | {% x/ %} | | {% x/ %} | watchOS と macOS では利用できません。|
| DatadogSessionReplay | {% x/ %} | | | | | macOS、tvOS、watchOS、visionOS では利用できません。|
| DatadogWebViewTracking | {% x/ %} | {% x/ %} | | | {% x/ %} | tvOS と watchOS では利用できません。WebViewTracking には、これらのプラットフォームでは利用できないブラウザレンダリング機能が必要です。|

### macOS support {% #macos-support %}

{% alert level="info" %}
macOS サポートはプレビュー段階です。
{% /alert %}

iOS SDK は、SDK バージョン 3.23.0 以降、AppKit または SwiftUI で構築されたネイティブ macOS アプリをサポートしています。ほとんどの機能は iOS と同じように動作します。主な違いは以下のとおりです: 

- Swift Package Manager を使用して SDK をインストールします。macOS では CocoaPods と Carthage はサポートされていません。
- Session Replay と Profiling は利用できません。
- ビューとアクションを自動的に追跡するには、RUM を有効にする際に `appKitViewsPredicate` と `macOSActionsPredicate` を設定します。詳細については、[Track Navigation][23] と [Track User Interactions][24] を参照します。
- 自動的に追跡されるアクションは、`tap` ではなく `click` タイプとして報告されます。
- 最初のビューが開始された後、ビューがアクティブでない間に追跡されたエラー、リソース、アクションなどのイベントは、`NoActiveView` という名前のビューに保持されます。`trackBackgroundEvents` オプションは macOS には存在しません。詳細については、[Track Background Events][25] を参照します。
- Watchdog による終了、メモリ警告、低速フレーム、バックグラウンドアップロードタスクは利用できません。
- AppKit がキャッチする例外は、クラッシュとして報告されません。詳細については、[Crash and app hang reporting on macOS][26] を参照します。

これらのオプションは macOS には存在しません: 

- `uiKitViewsPredicate`
- `uiKitActionsPredicate`
- `swiftUIActionsPredicate`
- `trackBackgroundEvents`
- `trackWatchdogTerminations`
- `trackMemoryWarnings`
- `trackSlowFrames`
- `backgroundTasksEnabled`

macOS 向けにもビルドされるコードでこれらを使用すると、ビルドは失敗します。Swift では引数リスト内で `#if` を使用できないため、イニシャライザに渡す代わりに、`#if !os(macOS)` ブロック内でこれらのオプションをプロパティとして設定します。例: `configuration.trackBackgroundEvents = true`。

**注**: Mac Catalyst アプリと Mac 上で動作する iPad アプリは、ネイティブ macOS サポートではなく、上記の表の macOS (Catalyst) と macOS (Designed for iPad) の行に該当します。

### Xcode {% #xcode %}

この SDK は [Xcode][11] の最新バージョンを使用してビルドされていますが、App Store への提出に対応する [サポート対象の Xcode の最低バージョン][12] との後方互換性も常に維持しています。

### 依存関係マネージャー {% #dependency-managers %}

iOS SDK は、以下の依存関係マネージャーをサポートしています: 

- Swift Package Manager
- CocoaPods
- Carthage

**注**: macOS では、Swift Package Manager のみがサポートされています。

### 言語 {% #languages %}

| 言語 | バージョン |
|----------|---------|
| Swift | 6 |
| Objective-C | 2.0 |

### UI フレームワークのインストゥルメンテーション {% #ui-framework-instrumentation %}

| フレームワーク | 自動 | 手動 |
|--------|-------|-------|
| UIKit | {% x/ %} | {% x/ %} |
| AppKit (macOS) | {% x/ %} | {% x/ %} |
| SwiftUI | {% x/ %} | {% x/ %} |

### ネットワークの互換性 {% #network-compatibility %}

| フレームワーク | 自動 | 手動 |
|--------|-------|-------|
| URLSession | {% x/ %} | {% x/ %} |
| [Alamofire][13] | {% x/ %} | {% x/ %} |
| [Apollo GraphQL][14] | {% x/ %} | {% x/ %} |
| [SDWebImage][15] | {% x/ %} | {% x/ %} |
| [OpenAPI Generator][16] | {% x/ %} | {% x/ %} |
| SwiftNIO | | |

### 依存関係 {% #dependencies %}

Datadog iOS SDK は、以下のサードパーティライブラリに依存しています。

- [KSCrash][17] 2.5.1 (`DatadogCrashReporting` で使用)
- [opentelemetry-swift-core][22] 2.5.0 (`DatadogTrace` で使用)

[1]: /ja/real_user_monitoring/
[2]: /ja/error_tracking/
[3]: /ja/product_analytics/
[4]: /ja/session_replay/
[5]: /ja/agentic_onboarding/?tab=realusermonitoring
[6]: /ja/account_management/api-app-keys/#api-keys
[7]: /ja/account_management/api-app-keys/#client-tokens
[9]: /ja/real_user_monitoring/remote_configuration/
[10]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#initialization-parameters
[11]: https://developer.apple.com/xcode/
[12]: https://developer.apple.com/news/?id=fxu2qp7b
[13]: /ja/real_user_monitoring/setup/additional_plugins/?platform=ios#alamofire
[14]: /ja/real_user_monitoring/setup/additional_plugins/?platform=ios#apollo-graphql
[15]: /ja/real_user_monitoring/setup/additional_plugins/?platform=ios#sdwebimage
[16]: /ja/real_user_monitoring/setup/additional_plugins/?platform=ios#openapi-generator
[17]: https://github.com/kstenerud/KSCrash
[18]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[19]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[20]: https://cocoapods.org/
[21]: https://github.com/Carthage/Carthage
[22]: https://github.com/open-telemetry/opentelemetry-swift-core
[23]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#appkit
[24]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#appkit
[25]: /ja/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios
[26]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#crash-and-app-hang-reporting-on-macos
