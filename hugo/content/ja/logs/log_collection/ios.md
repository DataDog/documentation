---
description: iOS アプリケーションからログを収集します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-ios
  tag: ソースコード
  text: dd-sdk-ios ソースコード
- link: logs/explorer
  tag: ドキュメント
  text: ログの調査方法を学ぶ
title: iOS ログ収集
---
## 概要 {#overview}

[Datadog の `dd-sdk-ios` クライアントサイドロギングライブラリ][1]を使用して、iOS アプリケーションから Datadog にログを送信し、以下の機能を活用します。

* JSON 形式で Datadog にネイティブにログを送信します。
* 送信する各ログにデフォルトの属性を使用し、カスタム属性を追加します。
* 実際のクライアント IP アドレスと User-Agent を記録します。
* 自動一括送信により、最適化されたネットワーク利用を実現します。

`dd-sdk-ios`ライブラリは iOS 15 以降をサポートしています。

**注**: このライブラリは、プレビュー版として macOS 12 以降もサポートしています。macOS では、Swift Package Manager を使用してインストールします。詳細については、[サポートされているバージョン][8]を参照してください。

## セットアップ {#setup}

1. パッケージマネージャーに応じて、ライブラリを依存関係として宣言します。Swift Package Manager の使用を推奨します。

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}

Apple の Swift Package Manager を使用して統合するには、`Package.swift` に以下を依存関係として追加します。

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "2.0.0"))
```

プロジェクトで、以下のライブラリをリンクします。

```
DatadogCore
DatadogLogs
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

[CocoaPods][6] を使用して `dd-sdk-ios` をインストールできます。

```
pod 'DatadogCore'
pod 'DatadogLogs'
```

[6]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}

[Carthage][7] を使用して `dd-sdk-ios` をインストールできます。

```
github "DataDog/dd-sdk-ios"
```

Xcode で、以下のフレームワークをリンクします。

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogLogs.xcframework
```

[7]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}

2. アプリケーションコンテキストと [Datadog クライアントトークン][2] を使用してライブラリを初期化します。セキュリティ上の理由からクライアントトークンを使用する必要があります。iOS アプリケーションの IPA バイトコード内でクライアント側に公開されるため、[Datadog API キー][3] を使用して `dd-sdk-ios` ライブラリを構成することはできません。

クライアントトークンの設定の詳細については、[クライアントトークンのドキュメント][2]を参照してください。

{{< site-region region="us" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .eu1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us3" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us3,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us5,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us1_fed,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us2_fed,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .ap1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .ap2,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="uk1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .uk1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

GDPR に準拠するため、SDK の初期化時に `trackingConsent` の値が必要です。
`trackingConsent` には、以下のいずれかの値を指定できます。

- `.pending`: SDK はデータの収集とバッチ処理を開始しますが、Datadog には送信しません。SDK は、バッチ処理されたデータの取り扱いを決定するために、新しいトラッキング同意値を待機します。
- `.granted`: SDK はデータの収集を開始し、Datadog に送信します。
- `.notGranted`: SDK はデータを一切収集せず、ログ、トレース、RUM イベントは Datadog に送信されません。

SDK の初期化後にトラッキング同意値を変更するには、`Datadog.set(trackingConsent:)` API 呼び出しを使用します。

SDK は新しい値に従って動作を変更します。例えば、現在のトラッキング同意が `.pending` の場合: 

- `.granted` に変更すると、SDK は現在および将来のすべてのデータを Datadog に送信します。
- `.notGranted` に変更すると、SDK は現在のすべてのデータを消去し、将来のデータの収集を停止します。

データが Datadog にアップロードされる前に、そのデータは[アプリケーションサンドボックス][6]のキャッシュディレクトリ (`Library/Caches`) にクリアテキストで保存されます。キャッシュディレクトリは、デバイスにインストールされている他のアプリからは読み取ることができません。

アプリケーションを作成する際は、開発ログを有効にして、指定されたレベル以上の優先度を持つ SDK 内のすべての内部メッセージをコンソールに記録します。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
Datadog.verbosityLevel = .debug
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDDatadog.verbosityLevel = DDSDKVerbosityLevelDebug;
```
{{% /tab %}}
{{< /tabs >}}

3. `Logger` を設定します: <br>
**注**: ロガーは `Logs.enable()` を呼び出した *後*に作成する必要があります。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
let logger = Logger.create(
	with: Logger.Configuration(
		name: "<logger name>",
		networkInfoEnabled: true,
		remoteLogThreshold: .info,
		consoleLogFormat: .shortWith(prefix: "[iOS App] ")
	)
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDLoggerConfiguration *configuration = [[DDLoggerConfiguration alloc] init];
configuration.networkInfoEnabled = YES;
configuration.remoteLogThreshold = [DDLogLevel info];
configuration.printLogsToConsole = YES;

DDLogger *logger = [DDLogger createWithConfiguration:configuration];
```
{{% /tab %}}
{{< /tabs >}}

4. 以下のいずれかのメソッドを使用して、カスタムログエントリを Datadog に直接送信します。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
logger.debug("A debug message.")
logger.info("Some relevant information?")
logger.notice("Have you noticed?")
logger.warn("An important warning…")
logger.error("An error was met!")
logger.critical("Something critical happened!")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger debug:@"A debug message."];
[logger info:@"Some relevant information?"];
[logger notice:@"Have you noticed?"];
[logger warn:@"An important warning…"];
[logger error:@"An error was met!"];
[logger critical:@"Something critical happened!"];
```
{{% /tab %}}
{{< /tabs >}}

**注:** 新しく作成された RUM ビューにカスタム iOS ログを追加するには、`viewDidAppear` メソッドを使用して適用します。ログが `viewDidAppear` より前 (`viewDidLoad` など) に適用されると、そのログは技術的にはまだアクティブな直前の RUM ビューに適用されます。

5. (オプション) ログメッセージとともに `attributes` のマップを指定して、出力されるログに属性を追加します。マップの各エントリは属性として追加されます。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
logger.info("Clicked OK", attributes: ["context": "onboarding flow"])
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger info:@"Clicked OK" attributes:@{@"context": @"onboarding flow"}];
```
{{% /tab %}}
{{< /tabs >}}

## 高度なロギング {#advanced-logging}

### 初期化 {#initialization}

`Logger.Configuration` の以下のメソッドを使用して、Datadog にログを送信するロガーを初期化できます。

| メソッド | 説明 |
|---|---|
| `Logger.Configuration.networkInfoEnabled` | すべてのログに `network.client.*` 属性を追加します。デフォルトでログに記録されるデータは、`reachability` (`yes`、`no`、`maybe`)、`available_interfaces` (`wifi`、`cellular` など)、`sim_carrier.name` (例: `AT&T - US`)、`sim_carrier.technology` (`3G`、`LTE` など)、および `sim_carrier.iso_country` (例: `US`) です。|
| `Logger.Configuration.service` | Datadog に送信されるすべてのログに添付される `service` [標準属性][4]の値を設定します。|
| `Logger.Configuration.consoleLogFormat` | デバッガーコンソールにログを送信します。|
| `Logger.Configuration.remoteSampleRate` | Datadog に送信されるログのサンプリングレートを設定します。|
| `Logger.Configuration.name` | Datadog に送信されるすべてのログに付加される `logger.name` 属性の値を設定します。|

### グローバル設定 {#global-configuration}

特定のロガーによって送信されるすべてのログにタグや属性を追加または削除するには、以下のメソッドを使用します。

#### グローバルタグ {#global-tags}

##### タグの追加 {#add-tags}

特定のロガーによって送信されるすべてのログにタグを追加するには、`addTag(withKey:value:)` メソッドを使用します。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds a tag "build_configuration:debug"
logger.addTag(withKey: "build_configuration", value: "debug")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger addTagWithKey:@"build_configuration" value:@"debug"];
```
{{% /tab %}}
{{< /tabs >}}

`<TAG_VALUE>` は `String` である必要があります。

##### タグの削除 {#remove-tags}

特定のロガーによって送信されるすべてのログからタグを削除するには、`removeTag(withKey:)` メソッドを使用します。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes any tag starting with "build_configuration"
logger.removeTag(withKey: "build_configuration")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger removeTagWithKey:@"build_configuration"];
```
{{% /tab %}}
{{< /tabs >}}

詳細については、[タグの使用開始][5]を参照してください。

#### グローバル属性 {#global-attributes}

##### 属性の追加 {#add-attributes}

デフォルトでは、ロガーによって送信されるすべてのログに以下の属性が追加されます。

* `http.useragent` およびそこから抽出された `device` と `OS` のプロパティ
* `network.client.ip` およびそこから抽出された地理的プロパティ (`country`、`city`)
* `logger.version`、Datadog SDK のバージョン
* `logger.thread_name`, (`main`, `background`)
* `version`、`Info.plist` から抽出されたクライアントのアプリバージョン
* `environment`、SDK の初期化に使用される環境名

`addAttribute(forKey:value:)` メソッドを使用して、特定のロガーから送信されるすべてのログにカスタム属性を追加します。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds an attribute "device-model" with a string value for this logger instance.
logger.addAttribute(forKey: "device-model", value: UIDevice.current.model)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger addAttributeForKey:@"device-model" value:UIDevice.currentDevice.model];
```
{{% /tab %}}
{{< /tabs >}}

以下を使用して、すべての Logs インスタンスに共通の属性を追加できます (例: サービス名、環境)。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds an attribute "device-model" with a string value in all Logs instances.
Logs.addAttribute(forKey: "device-model", value: UIDevice.current.model)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[Logs addAttributeForKey:@"device-model" value:UIDevice.currentDevice.model];
```
{{% /tab %}}
{{< /tabs >}}

`<ATTRIBUTE_VALUE>` は、`String`、`Date`、カスタム `Codable` データモデルなど、`Encodable` に準拠するものであれば何でも構いません。

##### 属性の削除 {#remove-attributes}

`removeAttribute(forKey:)` メソッドを使用して、特定のロガーから送信されるすべてのログからカスタム属性を削除します。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes the attribute "device-model" from all further logs sent from this logger instance.
logger.removeAttribute(forKey: "device-model")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger removeAttributeForKey:@"device-model"];
```
{{% /tab %}}
{{< /tabs >}}

すべての Logs インスタンスからグローバル属性を削除するには、以下を実行します。

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes the attribute "device-model" from all further logs sent from all logger instances.
Logs.removeAttribute(forKey: "device-model")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[Logs removeAttributeForKey:@"device-model"];
```
{{% /tab %}}
{{< /tabs >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-ios
[2]: /ja/account_management/api-app-keys/#client-tokens
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/logs/processing/attributes_naming_convention/
[5]: /ja/getting_started/tagging/
[6]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[8]: /ja/real_user_monitoring/setup/install/?platform=ios#supported-versions