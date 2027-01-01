---
aliases:
- /ja/feature_flags/setup/ios/
description: iOS および tvOS アプリケーション向けに Datadog Feature Flags をセットアップします。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドのフィーチャーフラグ
- link: /real_user_monitoring/ios/
  tag: ドキュメント
  text: iOS および tvOS のモニタリング
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: ガイド
  text: フィーチャーフラグ SDK トラフィックのプロキシ
title: iOS および tvOS のフィーチャーフラグ
---
## 概要 {#overview}

このページでは、Datadog Feature Flags SDK を使用して iOS または tvOS アプリケーションをインストルメント化する方法を説明します。Datadog のフィーチャーフラグを使用すると、アプリ内の機能の利用可否をリモートで制御し、安全に実験を行い、確信を持って新しい体験を提供できます。

このガイドでは、SDK のインストールと有効化、`FlagsClient` の作成と使用、高度なオプションの設定方法を説明します。

## インストール {#installation}

`DatadogFlags` をプロジェクトの依存関係として宣言します。推奨されるインストール方法は Swift Package Manager (SPM) です。

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}
Apple の Swift Package Manager を使用して Datadog Feature Flags SDK をインストールするには、以下を `Package.swift` ファイルの依存関係として追加します。

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
{{< /code-block >}}

プロジェクトで、以下のライブラリをリンクします。

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}
{{% /tab %}}

{{% tab "CocoaPods" %}}
[CocoaPods][1] を使用して Datadog Feature Flags SDK をインストールするには、`Podfile` で以下の Pod を宣言します。

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}

[1]: https://cocoapods.org/
{{% /tab %}}

{{% tab "Carthage" %}}
[Carthage][1] を使用して Datadog Feature Flags SDK をインストールするには、`dd-sdk-ios` を `Cartfile` に追加します。

{{< code-block lang="swift" >}}
github "DataDog/dd-sdk-ios"
{{< /code-block >}}

**注**: Datadog は Carthage 用のビルド済みバイナリを提供していません。つまり、Carthage はソースから SDK をビルドします。SDK をビルドして統合するには、以下を実行します。

{{< code-block lang="bash" >}}
carthage bootstrap --use-xcframeworks --no-use-binaries
{{< /code-block >}}

ビルド後、以下の XCFramework を Xcode プロジェクトの {{< ui >}}Frameworks, Libraries, and Embedded Content{{< /ui >}} セクションに追加します。

{{< code-block lang="swift" >}}
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogFlags.xcframework
{{< /code-block >}}

[1]: https://github.com/Carthage/Carthage
{{% /tab %}}
{{< /tabs >}}

## SDK の初期化{#initialize-the-sdk}

Datadog は、アプリのライフサイクルのできるだけ早い段階(通常は `application(_:didFinishLaunchingWithOptions:)`、SwiftUI アプリでは `@UIApplicationDelegateAdaptor`)で初期化します。これにより、すべてのフィーチャーフラグの評価とテレメトリが正しくキャプチャされます。[Client tokens][2] を参照してクライアントトークンを作成します。

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)
```

## フラグの有効化{#enable-flags}

Datadog を初期化した後、`Flags` を有効にして現在の Datadog iOS SDK インスタンスに接続し、クライアントの作成とフラグの評価に備えます。

{{< code-block lang="swift" >}}
import DatadogFlags

Flags.enable()
{{< /code-block >}}

設定オブジェクトを渡すこともできます。[高度な設定](#advanced-configuration) を参照します。

## クライアントの作成と取得{#create-and-retrieve-a-client}

通常、アプリの起動時にクライアントを一度作成します。

{{< code-block lang="swift" >}}
FlagsClient.create() // Creates the default client
{{< /code-block >}}

アプリ内のどこからでも同じクライアントを取得できます。

{{< code-block lang="swift" >}}
let flagsClient = FlagsClient.shared() // Retrieves the "default" client
{{< /code-block >}}

`name` パラメータを指定すると、複数のクライアントを作成して取得することもできます。

{{< code-block lang="swift" >}}
FlagsClient.create(name: "checkout")
let flagsClient = FlagsClient.shared(named: "checkout")
{{< /code-block >}}

<div class="alert alert-info">指定された名前のクライアントが既に存在する場合は、既存のインスタンスが再利用されます。</div>

## 評価コンテキストの設定{#set-the-evaluation-context}

`FlagsEvaluationContext` を使用して、フラグの評価対象を定義します。評価コンテキストには、どのフラグバリエーションを返すかを決定するために使用されるユーザー情報やセッション情報が含まれます。適切にターゲティングされるよう、フラグを評価する前にこのメソッドを呼び出します。

<div class="alert alert-warning">Datadog Feature Flags では、評価コンテキストの属性に文字列、数値、ブール値などのフラットなプリミティブ値を使用する必要があります。ネストされたオブジェクトや配列は渡さないでください。コンテキストにいずれかが含まれている場合、フラグ割り当てリクエストは失敗し、フラグはデフォルト値を返します。その他の制限については、<a href="/feature_flags/concepts/evaluation_context/#attribute-limits">属性の制限</a> を参照します。</div>

{{< code-block lang="swift" >}}
flagsClient.setEvaluationContext(
    FlagsEvaluationContext(
        targetingKey: "user-123",
        attributes: [
            "email": .string("user@example.com"),
            "tier":  .string("premium")
        ]
    )
)
{{< /code-block >}}

このメソッドは、サーバーからフラグの割り当てを非同期に取得します。オプションの完了コールバックを指定するか、async/await 版を使用すると、コンテキスト評価の結果を処理できます。

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(evaluationContext)
    // Context set successfully
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

## フラグの評価{#evaluate-flags}

`FlagsClient` を作成して評価コンテキストを設定した後、アプリ内のどこからでもフラグの値を読み取れます。フラグの評価は _ローカルかつ瞬時_ に行われます。SDK はローカルにキャッシュされたデータを使用するため、フラグの評価時にネットワークリクエストは発生しません。これにより、メインスレッドで安全に評価を実行できます。

各フラグは _キー_ (一意の文字列)で識別され、想定される型の値を返す _型付きゲッター_ で評価できます。フラグが存在しない場合や評価できない場合、SDK は指定されたデフォルト値を返します。

### ブール値フラグ{#boolean-flags}

オン/オフや真/偽の条件を表すフラグには、`getBooleanValue(key:defaultValue:)` を使用します。例:

{{< code-block lang="swift" >}}
let isNewCheckoutEnabled = flagsClient.getBooleanValue(
    key: "checkout.new",
    defaultValue: false
)

if isNewCheckoutEnabled {
    showNewCheckoutFlow()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### 文字列フラグ {#string-flags}

複数のバリアントや設定文字列から選択するフラグには、`getStringValue(key:defaultValue:)` を使用します。例:

{{< code-block lang="swift" >}}
let theme = flagsClient.getStringValue(
    key: "ui.theme",
    defaultValue: "light"
)

switch theme {
case "light":
    setLightTheme()
case "dark":
    setDarkTheme()
default:
    setLightTheme()
}
{{< /code-block >}}

### 整数および倍精度浮動小数点数フラグ {#integer-and-double-flags}

数値フラグには、`getIntegerValue(key:defaultValue:)` または `getDoubleValue(key:defaultValue:)` を使用します。これらは、機能が制限、パーセンテージ、乗数などの数値パラメータに依存する場合に適しています。

{{< code-block lang="swift" >}}
let maxItems = flagsClient.getIntegerValue(
    key: "cart.items.max",
    defaultValue: 20
)

let priceMultiplier = flagsClient.getDoubleValue(
    key: "pricing.multiplier",
    defaultValue: 1.0
)
{{< /code-block >}}

### オブジェクトフラグ {#object-flags}

構造化データや JSON に似たデータには、`getObjectValue(key:defaultValue:)` を使用します。このメソッドは `AnyValue` を返します。これは、プリミティブ値、配列、辞書を表すことができます。オブジェクトフラグは、複数のプロパティをまとめて提供する必要があるリモート構成のシナリオで役立ちます。例:

{{< code-block lang="swift" >}}
let config = flagsClient.getObjectValue(
    key: "ui.config",
    defaultValue: .dictionary([
        "color": .string("#00A3FF"),
        "fontSize": .integer(14)
    ])
)
{{< /code-block >}}

### フラグ評価の詳細 {#flag-evaluation-details}

フラグの値以外の情報が必要な場合は、`get<Type>Details` API を使用します。これらのメソッドは、評価された値と、その評価を説明するメタデータの両方を返します。

* `getBooleanDetails(key:defaultValue:) -> FlagDetails<Bool>`
* `getStringDetails(key:defaultValue:) -> FlagDetails<String>`
* `getIntegerDetails(key:defaultValue:) -> FlagDetails<Int>`
* `getDoubleDetails(key:defaultValue:) -> FlagDetails<Double>`
* `getObjectDetails(key:defaultValue:) -> FlagDetails<AnyValue>`

例:

{{< code-block lang="swift" >}}
let details = flagsClient.getStringDetails(
    key: "paywall.layout",
    defaultValue: "control"
)

print(details.value)    // Evaluated value (for example: "A", "B", or "control")
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Description of why this value was chosen (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.error)    // The error that occurred during evaluation, if any
{{< /code-block >}}

フラグの詳細は、評価の動作をデバッグし、なぜユーザーが特定の値を受け取ったのかを理解するのに役立ちます。

## 状態変化の監視 {#observe-state-changes}

<div class="alert alert-info">を使用した状態の監視 <code>FlagsClient.state</code> は、バージョン <code>dd-sdk-ios</code> 3.11.0 以降で利用できます。</div>

`flagsClient.state` を使用して、`FlagsClient` がフラグを評価できる状態かどうかを確認し、状態の変化に対応します。状態は、`setEvaluationContext` を呼び出して SDK がそのコンテキストの割り当てを取得すると変化します。

{{< code-block lang="swift" >}}
final class FeatureFlagStateObserver: FlagsStateListener {
    func flagsStateDidChange(_ newState: FlagsClientState) {
        switch newState {
        case .notReady:
            // The client has not loaded assignments yet.
            break
        case .reconciling:
            // The client is fetching assignments for a context change.
            break
        case .ready:
            // Assignments are loaded and available for evaluation.
            break
        case .stale:
            // Cached assignments are available, but the latest fetch failed.
            break
        case .error:
            // No assignments are available for evaluation.
            break
        }
    }
}

let observer = FeatureFlagStateObserver()
flagsClient.state.addListener(observer)

let currentState = flagsClient.state.currentState
{{< /code-block >}}

更新を受け取りたい間は、リスナーへの強参照を保持します。リスナーは登録時に現在の状態を受け取り、その後、将来の状態変化を受け取ります。

## OpenFeatureでの使用 {#use-with-openfeature}

上記の例では、Datadog の `FlagsClient` API を直接使用しています。[OpenFeature](https://openfeature.dev/) の標準 API を使用する場合は、Datadog が提供する iOS 向け OpenFeature プロバイダーを使用します。このプロバイダーは `FlagsClient` をラップし、`OpenFeatureAPI.shared` を通じて公開します。どちらのインターフェースでも同じフラグデータが提供されます。アプリに適した API を選択します。

<div class="alert alert-info">iOS 向け OpenFeature ブリッジ(<a href="https://github.com/DataDog/dd-openfeature-provider-swift"><code>dd-openfeature-provider-swift</code></a>) は、バージョン 1.0 より前のパッケージとして利用できます。1.0に達するまでは、バージョン更新に破壊的変更が含まれる可能性があります。このセクションを使用して OpenFeature 経由で統合します。最も安定した iOS API を使用するには、 <code>FlagsClient</code> を直接使用します。</div>

### OpenFeature プロバイダーのインストール{#install-the-openfeature-provider}

Swift Package Managerを使用してプロバイダーをインストールします。`dd-openfeature-provider-swift` を `Package.swift` に追加します:

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/DataDog/dd-openfeature-provider-swift.git", "0.4.0"..<"0.5.0")
{{< /code-block >}}

`DatadogOpenFeatureProvider` 製品をアプリのターゲットにリンクします。プロバイダー 0.4.0 は OpenFeature Swift SDK `>= 0.7.1, < 0.8.0` と Datadog SDK `>= 3.24.0, < 4.0.0` に依存し、Xcode 26 以降が必要です。アプリでもいずれかの SDK(ソフトウェア開発キット) を直接宣言している場合、そのバージョン要件はこれらの範囲と重複している必要があります。

CocoaPods でプロバイダーをインストールするには、プロバイダー 0.3.0 を使用し、[プロバイダー 0.3.0 インストールガイド][8]に従います。

### OpenFeature の初期化{#initialize-openfeature}

[SDK の初期化](#initialize-the-sdk)に示すように、Datadog を初期化して Flags を有効にします。次に、`DatadogProvider` を作成し、`OpenFeatureAPI.shared` に登録します:

```swift
import DatadogCore
import DatadogFlags
import DatadogOpenFeatureProvider
import OpenFeature

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)

let flagsConfiguration = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: flagsConfiguration)

let context = ImmutableContext(targetingKey: "user-123")
let provider = DatadogProvider()
await OpenFeatureAPI.shared.setProviderAndWait(provider: provider, initialContext: context)
```

`setProviderAndWait` は `async` であり、例外をスローしません。呼び出しが完了すると、プロバイダーが使用可能になり、フラグ評価にはキャッシュされた値が使用されます。

### 評価コンテキストの設定{#set-the-evaluation-context-1}

評価コンテキストは、フラグ評価が誰または何に適用されるかを識別します。上記のようにプロバイダーの登録時に渡すか、後で更新します:

{{< code-block lang="swift" >}}
let updatedContext = ImmutableContext(
    targetingKey: "user-123",
    structure: ImmutableStructure(attributes: [
        "email": Value.string("user@example.com"),
        "tier":  Value.string("premium")
    ])
)

await OpenFeatureAPI.shared.setEvaluationContextAndWait(evaluationContext: updatedContext)
{{< /code-block >}}

`targetingKey` はパーセンテージロールアウトのランダム化の対象であり、同じキーには特定のフラグについて常に同じバリアントが割り当てられます。

### フラグの評価{#evaluate-flags-1}

グローバルな OpenFeature クライアントを取得し、型に応じたゲッターを呼び出します:

{{< code-block lang="swift" >}}
let client = OpenFeatureAPI.shared.getClient()

let isNewCheckoutEnabled = client.getBooleanValue(key: "checkout.new", defaultValue: false)

let theme = client.getStringValue(key: "ui.theme", defaultValue: "light")

let maxItems = client.getIntegerValue(key: "cart.items.max", defaultValue: 20)

let priceMultiplier = client.getDoubleValue(key: "pricing.multiplier", defaultValue: 1.0)

let config = client.getObjectValue(
    key: "ui.config",
    defaultValue: Value.structure([
        "color": Value.string("#00A3FF"),
        "fontSize": Value.integer(14)
    ])
)
{{< /code-block >}}

評価は同期的に行われ、SDK のローカルキャッシュから読み取ってネットワークリクエストを行わないため、メインスレッドで安全に実行できます。`getIntegerValue` は `Int64` を返します。必要に応じて、呼び出し元で `Int` にキャストします。

### フラグ評価の詳細{#flag-evaluation-details-1}

値に加えて理由、バリアント、または評価エラーが必要な場合は、`get<Type>Details` メソッドを使用します:

{{< code-block lang="swift" >}}
let details = client.getStringDetails(key: "paywall.layout", defaultValue: "control")

print(details.value)    // Evaluated value
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Reason (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.errorCode) // Error code, if evaluation failed
{{< /code-block >}}

### プロバイダーイベントの監視{#observe-provider-events}

<div class="alert alert-info">Datadog OpenFeature プロバイダーのプロバイダーイベント監視は、 <code>dd-openfeature-provider-swift</code> 0.2.0以降で利用可能です。バージョン 0.2.0 は、 <code>dd-sdk-ios</code> 3.13.0以降に依存しています。</div>

OpenFeature プロバイダーイベントに対応するには、`OpenFeatureAPI.shared.observe()` を使用します。Datadog OpenFeature プロバイダーは、基盤となる `FlagsClient` の状態に基づいて、`.ready`、`.stale`、および `.error` を発行します。OpenFeature SDK は、評価コンテキストが変更されたときに、`.reconciling` や `.contextChanged` などのライフサイクルイベントを発行することもできます。

{{< code-block lang="swift" >}}
import Combine
import OpenFeature

final class FeatureFlagEventObserver {
    private var cancellable: AnyCancellable?

    func startObserving() {
        cancellable = OpenFeatureAPI.shared.observe().sink { event in
            switch event {
            case .ready:
                // The provider is ready to evaluate flags.
                break
            case .stale:
                // Cached assignments are available, but they may be out of date.
                break
            case .error:
                // The provider cannot evaluate flags.
                break
            case .reconciling:
                // The provider is reconciling after a context change.
                break
            case .contextChanged:
                // The context change completed.
                break
            case .configurationChanged:
                // The provider configuration changed.
                break
            }
        }
    }
}
{{< /code-block >}}

### 独自のデータストアにエクスポージャーを記録する{#record-exposures-in-your-own-data-store}

独自のデータストアまたは分析パイプラインにエクスポージャーを記録するには、`DatadogOpenFeatureProvider` の `ExposureHook` を使用します。これは各フラグ評価の後に、プロバイダーが Datadog に使用するものと同じエクスポージャーの判定を渡して、アプリケーションのコードを呼び出します。Datadog へのエクスポージャーの送信を停止するには、`Flags.enable(with:)` に渡す `Flags.Configuration` 内の `trackExposures` を `false` に設定します。SDK の最小要件やその他の詳細については、[独自のデータストアに機能フラグのエクスポージャーを記録する][7]を参照します。

## フラグ評価テレメトリおよび実験参加の制御{#control-flag-evaluation-telemetry-and-experiment-participation}

フラグ評価テレメトリのオプトアウトには、`dd-sdk-ios` バージョン `3.21.0` 以降が必要です。実験のオプトアウトには、バージョン `3.22.0` 以降が必要です。両方の制御は独立しており、デフォルトで無効になっています。共通の概念については、[フラグ評価および実験のオプトアウト][3]を参照します。

### フラグ評価テレメトリの制御{#control-flag-evaluation-telemetry}

バージョン `3.21.0` 以降では、クライアントの作成時にテレメトリのオプトアウトを有効にします。ユーザーの設定を Boolean `true` として指定します:

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true
))
let context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "dd_evaluation_telemetry_opt_out": .bool(true)
])
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

最新のコンテキスト更新により、保留中または失敗した割り当ての更新中を含め、テレメトリが直ちに抑制されます。この制御は、初期キャッシュポリシーが不明な間もテレメトリを抑制します。以前に記録されたイベントや RUM(リアルユーザーモニタリング) アノテーションは削除されません。

### クライアントの設定{#configure-the-client}

Datadog を初期化して Flags を有効にした後、クライアントを初めて作成する際に、両方の制御を設定します。以下の例では、バージョン `3.22.0` 以降が必要です。フラグ評価テレメトリを抑制し、実験の割り当てからユーザーを直ちに除外します:

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true,
    experimentationOptOutMode: .immediate
))

let preferenceTimestamp = "2026-10-30T12:00:00Z" // Use the user's stored preference.
var context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "tier": .string("premium"),
    "dd_evaluation_telemetry_opt_out": .bool(true),
    "dd_experimentation_opt_out_at": .string(preferenceTimestamp)
])

try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

非同期関数から非同期呼び出しを実行し、アプリケーションのデフォルトの動作を使用してエラーを処理します。既存のクライアントは最初に作成した場所で設定します。同じ名前で再度作成しても、元の設定が保持されます。

有効にすると、フラグ評価のオプトアウトにより、新しい評価イベント、集計カウント、および自動 RUM フラグアノテーションが抑制されます。Boolean `true` のみがコンテキスト属性をアクティブにします。フラグ値の変更や実験エクスポージャーの抑制は行われず、以前に記録されたテレメトリも削除されません。

バージョン `3.22.0` で `FlagsError.invalidContext` と `FlagEvaluationError.invalidContext` が追加されます。アップグレード時には、エラーを網羅的に処理する switch 文を更新します。

### 実験ポリシーの選択{#choose-an-experimentation-policy}

| モード | 有効なオプトアウトタイムスタンプがある場合の動作 |
| --- | --- |
| `.disabled` | タイムスタンプを無視デフォルトの設定|
| `.immediate` | すべての実験割り当てを除外通常の機能割り当ては引き続き利用可能です。|
| `.futureExperimentsOnly` | タイムスタンプ以降に有効化された割り当て、または有効化メタデータがない割り当てを除外それ以前の割り当ては引き続き対象となります。|

Future-experiments-only モードは、以前の登録ではなく、割り当ての有効化時刻を確認します。古い割り当てであっても、初めてユーザーを割り当てることができます。有効化されたどちらのモードも即座に適用され、将来のタイムスタンプを指定しても、ユーザーの設定変更は予約されません。

ユーザーがオプトアウトを選択したときのタイムスタンプを保存します。アプリケーションの再起動後や、その設定を共有するクライアント間で、そのタイムスタンプを再利用します。`2026-10-30T12:00:00Z` のような、タイムゾーンを含む有効なタイムスタンプを使用します。有効なモードで無効なタイムスタンプが指定されると、割り当てリクエストが阻止され、評価は無効なコンテキストエラーとともにアプリケーションのデフォルト値を返します。

有効な実験モードには、選択したポリシーに対するバックエンドのサポートが必要です。コンテキストの変更中、一致する割り当てが利用可能になるまで、評価はアプリケーションのデフォルト値を返します。これは、コンテキストにオプトアウトのタイムスタンプがない場合にも適用されます。

### 設定の更新{#update-the-preference}

別のクライアントを作成するのではなく、既存のクライアントのコンテキストを更新します。ターゲティングキーおよびその他のアプリケーション属性を保持します。フラグ評価テレメトリを再開するには、`dd_evaluation_telemetry_opt_out` をブール値の `false` に設定します。実験を再度許可するには、`dd_experimentation_opt_out_at` を削除します。

{{< code-block lang="swift" >}}
var updatedAttributes = context.attributes
updatedAttributes["dd_evaluation_telemetry_opt_out"] = .bool(false)
updatedAttributes.removeValue(forKey: "dd_experimentation_opt_out_at")
context = FlagsEvaluationContext(
    targetingKey: context.targetingKey,
    attributes: updatedAttributes
)
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

これらの制御は、アプリケーションの同意システムに代わるものではありません。割り当てリクエストおよび許可された実験のエクスポージャーには、引き続きユーザーデータが含まれる可能性があります。

## 後の評価でのエクスポージャーの記録{#record-the-exposure-at-a-later-evaluation}

一部のアプリケーションでは、対象者がバリアントを体験する前に、そのバリアントを割り当てます。例えば、アプリケーションが表示する通知のバージョンを選び、対象者が通知を開いたときにそのバージョンを見る場合です。後の評価でのみエクスポージャーを記録するには、エクスポージャーと評価テレメトリをオフにした 2 番目のクライアントを作成します。他のすべての評価にはデフォルトのクライアントを使用します:

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create()
let noExposuresClient = FlagsClient.create(
    configuration: .init(trackExposures: false, trackEvaluations: false),
    name: "no-exposures"
)

let context = FlagsEvaluationContext(targetingKey: "user-123")
try await flagsClient.setEvaluationContext(context)
try await noExposuresClient.setEvaluationContext(context)

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
let planned = noExposuresClient.getStringValue(key: "notification-copy", defaultValue: "control")

// When the subject opens the notification: the same variant, and the exposure.
let seen = flagsClient.getStringValue(key: "notification-copy", defaultValue: "control")
{{< /code-block >}}

`trackExposures`
: `false`の場合、そのクライアントを通じた評価はエクスポージャーになりません。クライアントはエクスポージャーイベントを送信せず、エクスポージャーキャッシュにも何も記録しません。また、Datadog OpenFeature プロバイダーの `ExposureHook` は、これらの評価に対するエクスポージャーを受け取りません。別のクライアントを通じて同じフラグと対象者を後で評価すると、引き続きエクスポージャーが送信されます。

`trackEvaluations`
: `false` の場合、このクライアントによる評価では評価イベントを送信せず、RUM に機能フラグの評価を追加しません。

どちらのオプションもデフォルトは `true` であり、それらを使用して作成したクライアントにのみ適用されます。これらは `Flags.Configuration` 設定の `trackExposures`、`trackEvaluations`、および `rumIntegrationEnabled` を制限することしかできず、追跡を再度オンにすることはできません。どちらのオプションも、フラグの値や割り当てを変更することはありません。

- 各クライアントは独自の割り当てを取得します。両方のクライアントで同じ評価コンテキストを設定し、同じバリアントが返されるようにします。2回のフェッチの間に割り当てが変更されると、クライアントが異なるバリアントを返す可能性があります。
- 同じ名前のクライアントが既に存在する場合、`create` はそのクライアントを元の構成のまま返し、警告をログに記録します。
- 実験結果には、記録されたエクスポージャーのみがカウントされます。デフォルトクライアントを介した評価なしでサブジェクトがバリアントを体験した場合、そのサブジェクトは結果から除外されます。2番目のクライアントは、エクスポージャーを記録する評価よりも前に行われる評価にのみ使用してください。

## 割り当てのダウンロードを認可する{#authorize-assignment-downloads}

サブジェクト認可を使用して、割り当てのダウンロードを認証済みのユーザーまたはアカウントに制限します。[サブジェクト認可][6] に従って OIDC (OpenID Connect) プロバイダーを登録し、環境を構成します。

`dd-sdk-ios` バージョン `3.23.0` 以降では、バックエンドから `FlagsEvaluationContext` の予約済み `dd_assignment_token` 属性に JWT (JSON Web Token) を渡します。

トークンは、空白を含まない印刷可能な ASCII 文字からなる空でない文字列である必要があります。その他の値は、割り当てリクエストから除外されます。

{{< code-block lang="swift" >}}
// Obtain this token from your authenticated backend session.
let assignmentToken = "<SUBJECT_JWT>"
let flagsClient = FlagsClient.shared()

do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string(assignmentToken)
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

トークンの `sub` は `targetingKey` と一致し、その `environment_id` は `Datadog.Configuration.env` によって選択された環境を識別する必要があります。SDK (ソフトウェア開発キット) は `DD-Assignment-Token` リクエストヘッダーでトークンを送信します。JWT クレームの解析やトークンの自動更新は行いません。

割り当てリクエストが `401 ASSIGNMENT_AUTHORIZATION_FAILED` を返した場合、`setEvaluationContext` は `FlagsError.assignmentAuthorizationFailed` をスローします。トークンとプロバイダーの確認については、[割り当てダウンロードのトラブルシューティング][5]を参照します。

### トークンの更新とサブジェクトの変更{#refresh-tokens-and-change-subjects}

有効期限が切れる前に、バックエンドから代替トークンを取得します。ターゲティングキーとターゲティング属性を含む完全なコンテキストを指定して、`setEvaluationContext` を再度呼び出します: 

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string("<REPLACEMENT_SUBJECT_JWT>")
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

別のサブジェクトについては、`targetingKey` を更新し、同じコンテキスト更新でそのサブジェクトに対して発行されたトークンを指定します。`dd_assignment_token` を省略するか、`.null` または空の文字列に設定すると、資格情報が削除されます。トークンを削除しても、環境での認可は無効になりません。トークンが更新されるたびに、割り当てのダウンロードがトリガーされます。トークンの有効期限が切れたり、トークンが削除されたりしても、SDK が既にダウンロードした割り当てはクリアされません。

### トークンの処理とプロキシ{#token-handling-and-proxies}

SDK は、ターゲティング属性、保存されたコンテキスト、および Datadog テレメトリから `dd_assignment_token` を除外します。トークンをアプリケーションログに含めず、署名用の秘密鍵をバックエンドに保持します。

[プロキシ][4]を使用する場合は、`DD-Assignment-Token` を転送し、リダイレクトを回避するために `customFlagsEndpoint` を最終的な HTTPS URL に設定します。評価コンテキストを通じて資格情報を設定します。SDK はカスタムの `DD-Assignment-Token` ヘッダーを無視します。

## 高度な設定{#advanced-configuration}

`Flags.enable()` API は、以下に示すオプションを含む任意の設定を受け付けます。

{{< code-block lang="swift" >}}
let config = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: config)
{{< /code-block >}}

`initializationTimeout`
: 最初の評価コンテキストが準備完了になるまで待機する最大時間(秒)。このタイムアウトには、キャッシュされたデータの読み込み、割り当ての取得、応答の読み取りとデコード、および準備完了状態の公開が含まれます。これは HTTP クライアントのタイムアウトを変更しません。割り当て操作はタイムアウト後も継続し、完了時にクライアントを `ready` に移行させることがあります。

タイムアウトは最初の `setEvaluationContext` 呼び出しにのみ適用されます。その呼び出しは、操作が失敗した場合や開始されなかった場合でも、タイムアウトを消費します。以降の呼び出しには初期化タイマーはありません。デフォルトは `5` 秒です。タイムアウトを無効にするには、`nil`、ゼロ、負の値、または非有限値を設定します。

<div class="alert alert-info"><code>initializationTimeout</code> は、 <code>dd-sdk-ios</code> 3.17.0 以降で利用可能です。</div>

`trackExposures`
: `true` (デフォルト)の場合、SDK はフラグが評価されると自動的に _エクスポージャーイベント_を記録します。これらのイベントには、どのフラグにアクセスされたか、どのバリアントが提供されたか、どのようなコンテキストで提供されたかに関するメタデータが含まれています。これらは Datadog に送信されるため、後で機能の採用状況を分析できます。テレメトリなしのローカル評価のみが必要な場合は、このオプションを無効にできます。

`rumIntegrationEnabled`
: `true` (デフォルト)の場合、フラグの評価は RUM で追跡され、ユーザーセッションと関連付けることができます。これにより、_「バリアント B のユーザーはより多くのエラーを経験しているか？」_といった分析が可能になります。アプリで RUM を使用していない場合、このフラグは影響せず、デフォルト値のままにできます。

`gracefulModeEnabled`
: SDK が `FlagsClient` API の誤った使用をどう処理するかを制御します。たとえば、`Flags.enable()` を呼び出す前のクライアント作成、同じ名前のクライアントの重複作成、未作成のクライアントの取得などが該当します。

  グレースフルモードの正確な動作は、ビルド構成によって異なります。

  * **リリースビルド**: SDK は常にグレースフルモードを適用し、: 誤用は `Datadog.verbosityLevel` が設定されている場合にのみ内部でログに記録されます。
  * **デバッグビルド**、`gracefulModeEnabled = true` (デフォルト)の場合: SDK は常にコンソールに警告を記録します。
  * **デバッグビルド**、`gracefulModeEnabled = false` の場合: SDK は API の誤った使用に対して `fatalError` を発生させ、設定ミスを早期に検出するためのフェイルファスト方式を適用します。

  開発フェーズや QA フェーズに応じて `gracefulModeEnabled` を調整できます。

`customFlagsEndpoint`
: フラグの割り当てを取得するためのカスタムサーバー URL を設定します。

`customExposureEndpoint`
: フラグのエクスポージャーデータを送信するためのカスタムサーバー URL を設定します。

`customEvaluationEndpoint`
: フラグ評価のテレメトリを送信するためのカスタムサーバー URL を設定します。

`customFlagsHeaders`
: `customFlagsEndpoint` へのリクエストに追加する HTTP ヘッダーを設定します。独自のフラグサービスを使用する場合、認証やルーティングに役立つことがあります。

## テスト {#testing}

上記の例では、Datadog の `FlagsClient` API を直接使用しています。[OpenFeature](https://openfeature.dev/) ブリッジを使用する場合や、OpenFeature API を使ったテストを作成する場合は、コードでフラグ値を制御するために、代わりにインメモリプロバイダーを使用します。

実際の `DatadogProvider` を使用して専用の Datadog テスト環境でテストするか、インメモリの `FeatureProvider` に置き換えてテストコード内で直接フラグ値を制御できます。このセクションでは、小さなカスタム `FeatureProvider` を使用したインメモリの方法を紹介します。これにより、テストを外部環境に依存させず、オフラインで実行できます。

{{< code-block lang="swift" >}}
import Combine
import OpenFeature
import XCTest
@testable import MyApp

// Minimal in-memory provider for tests. Copy into your test target.
final class InMemoryTestProvider: FeatureProvider {
    var hooks: [any Hook] = []
    var metadata: ProviderMetadata = Metadata(name: "in-memory-test")
    private let statusTracker = ProviderStatusTracker()
    private let bools: [String: Bool]
    private let strings: [String: String]

    init(bools: [String: Bool] = [:], strings: [String: String] = [:]) {
        self.bools = bools
        self.strings = strings
    }

    var status: ProviderStatus { statusTracker.status }

    func observe() -> AnyPublisher<ProviderEvent, Never> { statusTracker.observe() }

    func initialize(initialContext: EvaluationContext?) -> Future<Void, Never> {
        Future { promise in
            self.statusTracker.send(.ready(nil))
            promise(.success(()))
        }
    }

    func onContextSet(oldContext: EvaluationContext?, newContext: EvaluationContext) -> Future<Void, Never> {
        Future { promise in promise(.success(())) }
    }

    func getBooleanEvaluation(key: String, defaultValue: Bool, context: EvaluationContext?) throws -> ProviderEvaluation<Bool> {
        ProviderEvaluation(value: bools[key] ?? defaultValue, variant: bools[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getStringEvaluation(key: String, defaultValue: String, context: EvaluationContext?) throws -> ProviderEvaluation<String> {
        ProviderEvaluation(value: strings[key] ?? defaultValue, variant: strings[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getIntegerEvaluation(key: String, defaultValue: Int64, context: EvaluationContext?) throws -> ProviderEvaluation<Int64> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getDoubleEvaluation(key: String, defaultValue: Double, context: EvaluationContext?) throws -> ProviderEvaluation<Double> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getObjectEvaluation(key: String, defaultValue: Value, context: EvaluationContext?) throws -> ProviderEvaluation<Value> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    private struct Metadata: ProviderMetadata { var name: String? }
}

final class CheckoutFlagTests: XCTestCase {
    override func tearDown() {
        OpenFeatureAPI.shared.clearProvider()
    }

    func testNewCheckoutEnabled() async throws {
        let provider = InMemoryTestProvider(bools: ["new-checkout-flow": true])
        await OpenFeatureAPI.shared.setProviderAndWait(provider: provider)

        let client = OpenFeatureAPI.shared.getClient()
        XCTAssertTrue(client.getBooleanValue(key: "new-checkout-flow", defaultValue: false))
    }
}
{{< /code-block >}}

`OpenFeatureAPI.shared` はグローバルなシングルトンなので、あるテストのフラグが別のテストに持ち越されないように、`tearDown` で `clearProvider()` を呼び出します。`setProviderAndWait(provider:)` は `async` で、例外をスローしないため、`try` は不要です。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /ja/account_management/api-app-keys/#client-tokens
[3]: /ja/feature_flags/concepts/opt_out/
[4]: /ja/feature_flags/guide/proxy_sdk_traffic/
[5]: /ja/feature_flags/concepts/subject_authorization/#troubleshoot-assignment-downloads
[6]: /ja/feature_flags/concepts/subject_authorization/
[7]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: https://github.com/DataDog/dd-openfeature-provider-swift/blob/0.3.0/INSTALLATION.md