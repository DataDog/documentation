---
aliases:
- /ja/feature_flags/setup/android/
description: OpenFeature 標準 API を使用して、Android および Android TV アプリケーション向けに Datadog Feature
  Flags を設定します。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドのフィーチャーフラグ
- link: https://openfeature.dev/docs/reference/technologies/client/kotlin/
  tag: 外部
  text: OpenFeature Kotlin SDK
- link: /real_user_monitoring/android/
  tag: ドキュメント
  text: Android および Android TV のモニタリング
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: ガイド
  text: Feature Flag SDK トラフィックのプロキシ
title: Android および Android TV のフィーチャーフラグ
---
## 概要 {#overview}

このページでは、Datadog Feature Flags SDK を使用して Android または Android TV アプリケーションを計測する方法を説明します。Datadog のフィーチャーフラグを使用すると、アプリ内の機能の提供を一元的にリモート制御し、安全に実験を行い、安心して新しい体験を提供できます。

Android 向け Datadog Feature Flags SDK は、フィーチャーフラグ管理のオープン標準である [OpenFeature][1] に基づいています。このガイドでは、SDK のインストール、Datadog プロバイダーの設定、アプリケーションでのフラグ評価の方法を説明します。

<div class="alert alert-info">ほとんどのアプリケーションでは、OpenFeature API の使用を推奨します。同じアプリケーション内で複数の独立した評価コンテキストが必要な場合は、<a href="#direct-flagsclient-integration-advanced">FlagsClient の直接統合</a>を参照します。</div>

## はじめに {#getting-started}

Android アプリでフィーチャーフラグを使用するための最小限の例を次に示します。

```kotlin
// 1. Add dependencies (see Installation section)

// 2. Initialize the Datadog Android SDK (in Application.onCreate)
val configuration = Configuration.Builder(
    clientToken = "<CLIENT_TOKEN>",
    env = "<ENV_NAME>",
    variant = "<APP_VARIANT_NAME>"
)
    .useSite(DatadogSite.{{< region-param key="dd_site_name" code="true" >}})
    .build()
Datadog.initialize(this, configuration, TrackingConsent.GRANTED)

// 3. Enable Feature Flags with a bounded initialization timeout
Flags.enable(
    FlagsConfiguration.Builder()
        .initializationTimeout(2_000L)
        .build()
)

// 4. Create and set up the OpenFeature provider
val provider = FlagsClient.Builder().build().asOpenFeatureProvider()
OpenFeatureAPI.setProviderAndWait(provider)

// 5. Set evaluation context (who is the user)
OpenFeatureAPI.setEvaluationContext(
    ImmutableContext(
        targetingKey = "user-123",
        attributes = mapOf("tier" to Value.String("premium"))
    )
)

// 6. Evaluate flags anywhere in your app
val client = OpenFeatureAPI.getClient()
val isEnabled = client.getBooleanValue("my-feature", false)
```

このガイドの残りの部分では、各ステップについて詳しく説明します。

## インストール {#installation}

アプリケーションモジュールの `build.gradle` ファイルに、Datadog Feature Flags SDK と OpenFeature Provider を Gradle の依存関係として追加します。

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-flags:<latest-version>"
    implementation "com.datadoghq:dd-sdk-android-flags-openfeature:<latest-version>"

    // Recommended: RUM integration drives analysis and enriches RUM session data
    implementation "com.datadoghq:dd-sdk-android-rum:<latest-version>"
}
{{< /code-block >}}

## SDK の初期化 {#initialize-the-sdk}

アプリのライフサイクルのできるだけ早い段階、通常は `Application` クラスの `onCreate()` メソッドで Datadog を初期化します。これにより、すべてのフィーチャーフラグの評価とテレメトリが正しくキャプチャされるようになります。クライアントトークンを作成するには、[クライアントトークン][2] を参照します。

```kotlin
val configuration = Configuration.Builder(
    clientToken = "<CLIENT_TOKEN>",
    env = "<ENV_NAME>",
    variant = "<APP_VARIANT_NAME>"
)
    .useSite(DatadogSite.{{< region-param key="dd_site_name" code="true" >}})
    .build()

Datadog.initialize(this, configuration, TrackingConsent.GRANTED)
```

## フラグの有効化 {#enable-flags}

Datadog を初期化した後、`Flags` を有効にして現在の Datadog Android SDK インスタンスに接続し、プロバイダーの作成とフラグ評価に備えます。

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.Flags
Flags.enable()
{{< /code-block >}}

設定オブジェクトを渡すこともできます。[高度な設定](#advanced-configuration)を参照します。

## プロバイダーの作成と設定 {#create-and-configure-the-provider}

`FlagsClient` を作成し、`asOpenFeatureProvider()` 拡張機能を使用して OpenFeature プロバイダーに変換します。アプリの起動時に 1 回だけ実行します。

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.openfeature.asOpenFeatureProvider
import dev.openfeature.kotlin.sdk.OpenFeatureAPI

// Create and configure the provider
val provider = FlagsClient.Builder().build().asOpenFeatureProvider()

// Set it as the OpenFeature provider
OpenFeatureAPI.setProviderAndWait(provider)
{{< /code-block >}}

<div class="alert alert-info">OpenFeature プロバイダーは Datadog をラップします <code>FlagsClient</code> 。これは実装上の詳細です。設定後は、標準の OpenFeature API のみを使用します。</div>

<div class="alert alert-warning">OpenFeature Kotlin SDK は、単一のグローバルプロバイダーと評価コンテキストを使用します。同じアプリ内で複数の独立した評価コンテキストが必要な場合(マルチユーザーアプリで異なるユーザーを対象とする場合など)は、<a href="#direct-flagsclient-integration-advanced">FlagsClient の直接統合</a>を参照します。</div>

## 評価コンテキストの設定 {#set-the-evaluation-context}

`ImmutableContext` を使用して、フラグ評価の対象となる人やものを定義します。評価コンテキストには、どのフラグバリエーションを返すかを決定するために使用されるユーザー情報やセッション情報が含まれます。適切にターゲティングできるよう、フラグを評価する前に評価コンテキストを設定します。

<div class="alert alert-warning">Datadog Feature Flags では、評価コンテキスト属性に文字列、数値、ブール値などのフラットなプリミティブ値を使用する必要があります。ネストされたオブジェクトや配列は渡さないでください。これらはサポートされておらず、エクスポージャーデータが破棄される原因となる可能性があります。その他の制限については、<a href="/feature_flags/concepts/evaluation_context/#attribute-limits">属性の制限</a>を参照します。</div>

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.ImmutableContext
import dev.openfeature.kotlin.sdk.Value

OpenFeatureAPI.setEvaluationContext(
    ImmutableContext(
        targetingKey = "user-123",
        attributes = mapOf(
            "email" to Value.String("user@example.com"),
            "tier" to Value.String("premium")
        )
    )
)
{{< /code-block >}}

<div class="alert alert-info">OpenFeature 属性には、次のようなフラットな <code>Value</code> プリミティブ値を使用する必要があります。例えば、 <code>Value.String()</code>,<code>Value.Integer()</code>,<code>Value.Double()</code>, または <code>Value.Boolean()</code>。ターゲティングキーは、セッション間で一貫したフラグ評価を確実に行えるよう、同じユーザーに対して一貫性を持たせる必要があります。匿名ユーザーには、例えば次の場所に保存した永続的な UUID を使用します:  <code>SharedPreferences</code>.</div>

## フラグの評価 {#evaluate-flags}

プロバイダーと評価コンテキストを設定した後、アプリ全体でフラグ値を読み取ることができます。フラグの評価は _ローカルで即座に行われます_。SDK はローカルにキャッシュされたデータを使用するため、フラグの評価時にネットワークリクエストは発生しません。そのため、メインスレッドで安全に評価を実行できます。

各フラグは _キー_ (一意の文字列)で識別され、期待される型の値を返す型付きメソッドで評価できます。フラグが存在しない場合や評価できない場合、SDK は指定されたデフォルト値を返します。

まず、OpenFeature クライアントを取得します: 

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.OpenFeatureAPI

val client = OpenFeatureAPI.getClient()
{{< /code-block >}}

### ブール値フラグ {#boolean-flags}

ブール値フラグは、オン/オフまたは真/偽の条件を表します。

{{< code-block lang="kotlin" >}}
val isNewCheckoutEnabled = client.getBooleanValue(
    key = "checkout.new",
    defaultValue = false
)

if (isNewCheckoutEnabled) {
    showNewCheckoutFlow()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### 文字列フラグ {#string-flags}

文字列フラグは、複数のバリアントまたは設定文字列から 1 つを選択します。

{{< code-block lang="kotlin" >}}
val theme = client.getStringValue(
    key = "ui.theme",
    defaultValue = "light"
)

when (theme) {
    "light" -> setLightTheme()
    "dark" -> setDarkTheme()
    else -> setLightTheme()
}
{{< /code-block >}}

### 整数および double フラグ {#integer-and-double-flags}

数値フラグは、制限、パーセンテージ、乗数などの数値パラメーターに機能が依存する場合に適しています。

{{< code-block lang="kotlin" >}}
val maxItems = client.getIntegerValue(
    key = "cart.items.max",
    defaultValue = 20
)

val priceMultiplier = client.getDoubleValue(
    key = "pricing.multiplier",
    defaultValue = 1.0
)
{{< /code-block >}}

### 構造化フラグ {#structured-flags}

構造化フラグは、複数のプロパティを JSON に似たデータとしてまとめて提供する必要があるリモート設定に役立ちます。

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.Value

val config = client.getObjectValue(
    key = "ui.config",
    defaultValue = Value.Structure(mapOf(
        "color" to Value.String("#00A3FF"),
        "fontSize" to Value.Integer(14)
    ))
)

// Access nested values
val color = config.asStructure()?.get("color")?.asString()
val fontSize = config.asStructure()?.get("fontSize")?.asInteger()
{{< /code-block >}}

### フラグ評価の詳細 {#flag-evaluation-details}

フラグ値以上の情報が必要な場合は、評価された値、バリアント名、理由、エラーコードなど、詳細な評価メタデータを取得できます。

{{< code-block lang="kotlin" >}}
val details = client.getStringDetails(
    key = "paywall.layout",
    defaultValue = "control"
)

print(details.value)      // Evaluated value (for example: "A", "B", or "control")
print(details.variant)    // Variant name, if applicable
print(details.reason)     // Reason for this value (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.errorCode)  // Error code, if any
{{< /code-block >}}

同様の詳細メソッドは、他の型にもあります: `getBooleanDetails()`、`getIntegerDetails()`、`getDoubleDetails()`、`getObjectDetails()`。

フラグの詳細は、評価の動作をデバッグし、なぜユーザーが特定の値を受け取ったのかを理解するのに役立ちます。

## 独自のデータストアへのエクスポージャーの記録 {#record-exposures-in-your-own-data-store}

`dd-sdk-android-flags-openfeature` の `ExposureHook` を使用して、独自のデータストアまたは分析パイプラインにエクスポージャーを記録します。各フラグの評価後に、プロバイダーがDatadog向けに使用するものと同じエクスポージャーの判定結果を渡して、コードを呼び出します。Datadog へのエクスポージャーの送信を停止するには、`Flags.enable()` に渡す `FlagsConfiguration` で `trackExposures(false)` を設定します。SDK の最低要件などの詳細については、[独自のデータストアへのフィーチャーフラグのエクスポージャーの記録][5]を参照します。

## プロバイダーイベントの監視 {#observe-provider-events}

<div class="alert alert-info">プロバイダーイベントの監視は <code>dd-sdk-android-flags-openfeature</code> 3.6.0 以降で利用できます。同じバージョンを使用します <code>dd-sdk-android-flags</code>.</div>

`OpenFeatureAPI.observe()` を使用して、プロバイダーの状態変化に対応します。Datadog OpenFeature プロバイダーは、基盤となる `FlagsClient` の状態に基づいて、`ProviderReady`、`ProviderStale`、`ProviderError` を発行します。

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import dev.openfeature.kotlin.sdk.events.OpenFeatureProviderEvents
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

val stateJob = lifecycleScope.launch {
    OpenFeatureAPI.observe<OpenFeatureProviderEvents>()
        .catch {
            // Handle Flow collection errors.
        }
        .collect { event ->
            when (event) {
                is OpenFeatureProviderEvents.ProviderReady -> {
                    // The provider is ready to evaluate flags.
                }
                is OpenFeatureProviderEvents.ProviderStale -> {
                    // Cached assignments are available, but they may be out of date.
                }
                is OpenFeatureProviderEvents.ProviderError -> {
                    // The provider cannot evaluate flags.
                }
                is OpenFeatureProviderEvents.ProviderConfigurationChanged -> {
                    // The provider configuration changed.
                }
                else -> {
                    // Handle other OpenFeature provider events as needed.
                }
            }
        }
}
{{< /code-block >}}

監視コンポーネントが停止したときに、収集ジョブをキャンセルします。例えば、Android の `Activity` または `Fragment` 内の `lifecycleScope` から、あるいは `ViewModel` 内の `viewModelScope` から収集します。

## フラグ評価テレメトリと実験への参加の制御 {#control-flag-evaluation-telemetry-and-experiment-participation}

フラグ評価テレメトリのオプトアウトには、バージョン `3.16.0` 以降が必要です。実験のオプトアウトには、バージョン `3.17.0` 以降が必要です。`dd-sdk-android-flags` と `dd-sdk-android-flags-openfeature` には同じバージョンを使用します。この 2 つの制御機能は互いに独立しており、デフォルトでは無効です。共通の概念については、[フラグ評価と実験のオプトアウト][4]を参照します。

### フラグ評価テレメトリの制御{#control-flag-evaluation-telemetry}

バージョン `3.16.0` 以降では、基盤となるクライアントでテレメトリのオプトアウトを有効にします。ユーザーの基本設定を、OpenFeature コンテキストで型指定されたブール値として提供します: 

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.openfeature.asOpenFeatureProvider
import dev.openfeature.kotlin.sdk.ImmutableContext
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import dev.openfeature.kotlin.sdk.Value

val provider = FlagsClient.Builder()
    .enableEvaluationTelemetryOptOutParameter(true)
    .build()
    .asOpenFeatureProvider()
val initialContext = ImmutableContext(
    targetingKey = "user-123",
    attributes = mapOf("dd_evaluation_telemetry_opt_out" to Value.Boolean(true))
)
OpenFeatureAPI.setProviderAndWait(provider, initialContext = initialContext)
{{< /code-block >}}

コルーチンから `setProviderAndWait` を実行します。ターゲティングキーやその他の属性を保持したまま、`OpenFeatureAPI.setEvaluationContext` で基本設定を更新します。最新の基本設定は、割り当ての更新が保留中または失敗した場合を含め、直ちにテレメトリを抑制します。

ネイティブの Flags クライアントでは、文字列のコンテキスト属性ではなく、型指定されたセッターを使用します: 

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.setEvaluationTelemetryOptOut

val flagsClient = FlagsClient.Builder()
    .enableEvaluationTelemetryOptOutParameter(true)
    .build()
flagsClient.setEvaluationTelemetryOptOut(true)
{{< /code-block >}}

テレメトリを再開するには、`setEvaluationTelemetryOptOut(false)` を呼び出します。ユーザーまたは基本設定が変わったら、この決定を更新します。ネイティブのターゲティングコンテキストには文字列が含まれます。文字列の `"true"` では抑制は有効になりません。

### プロバイダーの設定{#configure-the-provider}

Datadog を初期化し、Flags を有効にした後、クライアントを構築する前に両方の制御を設定します。以下の例では、バージョン `3.17.0` 以降が必要です。フラグ評価テレメトリを抑制し、ユーザーを実験の割り当てから直ちに除外します: 

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.ExperimentationOptOutMode
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.openfeature.asOpenFeatureProvider
import dev.openfeature.kotlin.sdk.ImmutableContext
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import dev.openfeature.kotlin.sdk.Value

val provider = FlagsClient.Builder()
    .enableEvaluationTelemetryOptOutParameter(true)
    .experimentationOptOutMode(ExperimentationOptOutMode.IMMEDIATE)
    .build()
    .asOpenFeatureProvider()

val preferenceTimestamp = "2026-10-30T12:00:00Z" // Use the user's stored preference.
val attributes = mapOf(
    "tier" to Value.String("premium"),
    "dd_evaluation_telemetry_opt_out" to Value.Boolean(true),
    "dd_experimentation_opt_out_at" to Value.String(preferenceTimestamp)
)
OpenFeatureAPI.setProviderAndWait(
    provider,
    initialContext = ImmutableContext(targetingKey = "user-123", attributes = attributes)
)
{{< /code-block >}}

コルーチンから `setProviderAndWait` を実行します。クライアントは最初に作成した箇所で設定します。これらのオプションを変更するために、同じ名前の別のクライアントを作成しないようにします。

有効にすると、フラグ評価のオプトアウトにより、新しい評価イベント、集計カウント、および自動 RUM フラグ注釈が抑制されます。文字列の `"true"` ではなく、`Value.Boolean(true)` を使用します。フラグ値の変更や実験エクスポージャーの抑制は行われず、以前に記録されたテレメトリも削除されません。

### 実験ポリシーの選択{#choose-an-experimentation-policy}

| モード | 有効なオプトアウトタイムスタンプがある場合の動作|
| --- | --- |
| `ExperimentationOptOutMode.DISABLED` | タイムスタンプの無視これがデフォルトです。|
| `ExperimentationOptOutMode.IMMEDIATE` | すべての実験割り当ての除外通常の機能割り当ては引き続き利用可能です。|
| `ExperimentationOptOutMode.FUTURE_EXPERIMENTS_ONLY` | タイムスタンプ以降に有効化された割り当て、または有効化メタデータのない割り当ての除外それ以前の割り当ては引き続き対象となります。|

将来の実験のみのモードでは、以前の登録状況ではなく、割り当ての有効化時刻を確認します。古い割り当てであっても、ユーザーを初めて割り当てることがあります。有効化された 2 つのモードはどちらも直ちに適用されます。将来のタイムスタンプを指定しても、その時点で基本設定が変更されるように予約されるわけではありません。

ユーザーがオプトアウトを選択したときのタイムスタンプを保存します。アプリケーションの再起動後や、基本設定を共有するクライアント間で再利用します。`2026-10-30T12:00:00Z` のように、タイムゾーンを含む有効なタイムスタンプを使用します。有効なモードで無効なタイムスタンプが指定されると、割り当てリクエストが阻止され、評価は無効なコンテキストエラーとともにアプリケーションのデフォルト値を返します。

有効化された実験モードには、選択したポリシーに対するバックエンドのサポートが必要です。コンテキストの変更中、一致する割り当てが利用可能になるまで、評価はアプリケーションのデフォルト値を返します。これは、コンテキストにオプトアウトのタイムスタンプがない場合にも適用されます。

バージョン`3.17.0`では`ErrorCode.INVALID_CONTEXT`が追加されます。アップグレード時には、網羅的な Kotlin `when` 式を更新します。

### 基本設定の更新{#update-the-preference}

別のクライアントを作成するのではなく、既存のクライアントでコンテキストを更新します。ターゲティングキーとその他のアプリケーション属性を保持します。フラグ評価テレメトリを再開するには、`dd_evaluation_telemetry_opt_out` をブール値の `false` に設定します。実験を再度許可するには、`dd_experimentation_opt_out_at` を削除します。

{{< code-block lang="kotlin" >}}
val updatedAttributes = attributes.toMutableMap()
updatedAttributes["dd_evaluation_telemetry_opt_out"] = Value.Boolean(false)
updatedAttributes.remove("dd_experimentation_opt_out_at")
OpenFeatureAPI.setEvaluationContext(
    ImmutableContext(targetingKey = "user-123", attributes = updatedAttributes)
)
{{< /code-block >}}

これらのコントロールは、アプリケーションの同意システムに代わるものではありません。割り当てリクエストや、許可された実験のエクスポージャーには、引き続きユーザーデータが含まれる可能性があります。

## 後の評価でのエクスポージャーの記録{#record-the-exposure-at-a-later-evaluation}

一部のアプリケーションでは、対象者が体験する前にバリアントを割り当てます。例えば、アプリケーションが通知のどのバージョンを表示するかを選択し、対象者が通知を開いたときにそのバージョンが表示される場合などです。後の評価でのみエクスポージャーを記録するには、エクスポージャーと評価テレメトリをオフにした 2 つ目のクライアントを作成します。その他のすべての評価には、デフォルトのクライアントを使用します: 

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.model.EvaluationContext

val flagsClient = FlagsClient.Builder().build()
val noExposuresClient = FlagsClient.Builder("no-exposures")
    .trackExposures(false)
    .trackEvaluations(false)
    .build()

val context = EvaluationContext(targetingKey = "user-123")
flagsClient.setEvaluationContext(context)
noExposuresClient.setEvaluationContext(context)

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
val planned = noExposuresClient.resolveStringValue(flagKey = "notification-copy", defaultValue = "control")

// When the subject opens the notification: the same variant, and the exposure.
val seen = flagsClient.resolveStringValue(flagKey = "notification-copy", defaultValue = "control")
{{< /code-block >}}

`trackExposures(false)`
: このクライアントを介した評価はエクスポージャーにはなりません。これらの評価はエクスポージャーイベントを送信せず、重複排除のためにも記録されません。OpenFeature プロバイダーを使用する場合、`ExposureHook` は `isExposure` を `false` に設定して、これらの評価を報告します。別のクライアントを介して同じフラグと対象者を後で評価した場合でも、エクスポージャーイベントは送信されます。

`trackEvaluations(false)`
: このクライアントを介した評価では、評価テレメトリは送信されず、RUM に機能フラグの評価は追加されません。

どちらのオプションもデフォルトで `true` になり、それらを使用して構築したクライアントにのみ適用されます。これらのオプションは、グローバルな `trackExposures()`、`trackEvaluations()`、`rumIntegrationEnabled()` の設定による追跡範囲を狭めることしかできず、追跡を再び有効にすることはできません。どちらのオプションも、フラグの値や割り当てを変更することはありません。

- OpenFeature Kotlin SDK は単一のグローバルプロバイダーを使用するため、この例では `FlagsClient` を直接使用しています。[FlagsClient の直接統合](#direct-flagsclient-integration-advanced)を参照します。
- 各クライアントは独自の割り当てをフェッチします。両方のクライアントに同じ評価コンテキストを設定し、同じバリアントが返されるようにします。2回のフェッチの間に割り当てが変更された場合、クライアントは異なるバリアントを返す可能性があります。
- 実験結果には、記録されたエクスポージャーのみがカウントされます。対象者がデフォルトのクライアントを介した評価なしにバリアントを目にした場合、その対象者は結果に含まれません。エクスポージャーを記録する評価より前に行う評価にのみ、2 つ目のクライアントを使用します。

## 高度な設定 {#advanced-configuration}

### グローバル設定 {#global-configuration}

`Flags.enable()` API では、以下のオプションを指定して任意の設定を行えます。これらの設定は、すべてのプロバイダーにグローバルに適用されます。

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    .initializationTimeout(2_000L)
    // configure additional options here
    .build()

Flags.enable(config)
{{< /code-block >}}

`initializationTimeout(timeoutMs)`
: 最初の評価コンテキストが準備完了になるまで待機する最大時間 (ms 単位)。このタイムアウトには、キャッシュされたデータの読み込み、割り当てのフェッチ、応答の読み取りとデコード、割り当ての保存、および準備完了状態の公開が含まれます。これは、HTTP クライアントのタイムアウトを変更するものではありません。割り当て操作はタイムアウト後も継続し、完了するとクライアントが `Ready` に移行することがあります。

タイムアウトは最初の `setEvaluationContext` 呼び出しにのみ適用されます。その呼び出しは、操作が失敗した場合や開始されなかった場合でも、タイムアウトを消費します。以降の呼び出しには初期化タイマーはありません。デフォルトは `5_000` ms です。タイムアウトを無効にするには、0 または負の値に設定します。タイムアウトが経過すると、一致するキャッシュ済みの割り当てが利用可能な場合、クライアントは `Stale` になります。それ以外の場合は、`Error` になります。

<div class="alert alert-info"><code>initializationTimeout</code> は <code>dd-sdk-android-flags</code> 3.14.0 以降で利用できます。</div>

`trackExposures()`
: `true` (デフォルト) の場合、SDK はフラグが評価されると自動的に _エクスポージャーイベント_を記録します。これらのイベントには、どのフラグにアクセスされたか、どのバリアントが提供されたか、どのようなコンテキストであったかに関するメタデータが含まれます。これらは Datadog に送信されるため、後で機能の採用状況を分析できます。テレメトリなしでローカル評価のみが必要な場合は、: `trackExposures(false)` で無効にできます。

`rumIntegrationEnabled()`
: `true` (デフォルト) の場合、フラグの評価は RUM で追跡され、ユーザーセッションと関連付けることができます。これにより、_「バリアント B のユーザーはより多くのエラーを経験しているか？」_ といった分析が可能になります。アプリで RUM(リアルユーザーモニタリング)を使用していない場合、このフラグは影響せず、デフォルト値のままにしても問題ありません。RUM 統合を無効にするには、`rumIntegrationEnabled(false)` を使用します。

`gracefulModeEnabled()`
: SDK が API の誤った使用をどのように処理するかを制御します。たとえば、`Flags.enable()` の呼び出し前にクライアントを作成する、同じ名前のクライアントを重複して作成する、まだ作成されていないクライアントを取得する場合などです。

  Graceful Mode の具体的な動作は、ビルド構成によって異なります: 

  * **リリースビルド**: SDK は常に Graceful Mode を適用し、誤用があっても、`Datadog.setVerbosity()` が設定されている場合にのみ内部でログに記録します。
  * **デバッグビルド**で `gracefulModeEnabled = true` を使用する場合(デフォルト): SDK は常にコンソールに警告を記録します。
  * **デバッグビルド**で `gracefulModeEnabled = false` を使用する場合: SDK は不適切な API の使用に対して `IllegalStateException` を発生させ、設定ミスの早期発見に役立つフェイルファストのアプローチを適用します。

  開発フェーズや QA(品質保証)フェーズに応じて `gracefulModeEnabled()` を調整できます。

### プロバイダーごとの設定 {#per-provider-configuration}

個々のプロバイダーを作成する前に、カスタムエンドポイントで設定できます。

{{< code-block lang="kotlin" >}}
val provider = FlagsClient.Builder()
    .useCustomFlagEndpoint("https://your-proxy.example.com/flags")
    .useCustomExposureEndpoint("https://your-proxy.example.com/exposure")
    .useCustomEvaluationEndpoint("https://your-proxy.example.com/evaluations")
    .build()
    .asOpenFeatureProvider()

OpenFeatureAPI.setProviderAndWait(provider)
{{< /code-block >}}

## FlagsClient との直接統合(高度) {#direct-flagsclient-integration-advanced}

ほとんどのアプリケーションでは、前述の OpenFeature API を使用することを推奨します。ただし、OpenFeature の抽象化では対応できない特定の要件がある場合は、Datadog `FlagsClient` を直接使用できます。

**FlagsClient を直接使用するのは、次の場合のみです:**

- 同じアプリ内で**複数の独立した評価コンテキスト**が必要な場合(たとえば、マルチユーザーアプリでユーザーごとに異なるコンテキストが必要な場合)
- **ネイティブ Kotlin 型**を直接扱いたい場合(`Value.Structure` の代わりに `JSONObject` を使用する場合)
- クライアントのライフサイクルとインスタンスごとの設定に対して**きめ細かな制御**が必要な場合

### インストール(FlagsClient) {#installation-flagsclient}

直接 API のみが必要な場合は、OpenFeature の依存関係を省略できます。

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-flags:<latest-version>"

    // Recommended: RUM integration drives analysis and enriches RUM session data
    implementation "com.datadoghq:dd-sdk-android-rum:<latest-version>"
}
{{< /code-block >}}

### クライアントの作成と取得(FlagsClient) {#create-and-retrieve-a-client-flagsclient}

通常はアプリの起動時に、クライアントを一度作成します。

{{< code-block lang="kotlin" >}}
FlagsClient.Builder().build() // Creates the default client
{{< /code-block >}}

アプリ内のどこからでも同じクライアントを取得します。

{{< code-block lang="kotlin" >}}
val flagsClient = FlagsClient.get() // Retrieves the "default" client
{{< /code-block >}}

`name` パラメータを指定することで、複数のクライアントを作成して取得することもできます。

{{< code-block lang="kotlin" >}}
FlagsClient.Builder("checkout").build()
val flagsClient = FlagsClient.get("checkout")
{{< /code-block >}}

<div class="alert alert-info">指定された名前のクライアントが既に存在する場合は、既存のインスタンスが再利用されます。</div>

### 評価コンテキストの設定(FlagsClient) {#set-the-evaluation-context-flagsclient}

{{< code-block lang="kotlin" >}}
flagsClient.setEvaluationContext(
    EvaluationContext(
        targetingKey = "user-123",
        attributes = mapOf(
            "email" to "user@example.com",
            "tier" to "premium"
        )
    )
)
{{< /code-block >}}

このメソッドは、バックグラウンドでサーバーからフラグの割り当てを非同期に取得します。この操作はノンブロッキングであり、スレッドセーフです。バックグラウンド処理が完了すると、更新されたフラグを以降の評価で利用できます。

### 直接利用するクライアントの状態変化の監視 {#observe-direct-client-state-changes}

<div class="alert alert-info">を使用した直接クライアントの状態監視 <code>flagsClient.state</code> は <code>dd-sdk-android-flags</code> 3.4.0以降で利用できます。</div>

`flagsClient.state`を使用して現在の直接クライアントの状態を確認するか、状態変化のリスナーを登録します：

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsStateListener
import com.datadog.android.flags.model.FlagsClientState

val listener = object : FlagsStateListener {
    override fun onStateChanged(newState: FlagsClientState) {
        when (newState) {
            FlagsClientState.NotReady -> {
                // The client has not loaded assignments yet.
            }
            FlagsClientState.Reconciling -> {
                // The client is fetching assignments for a context change.
            }
            FlagsClientState.Ready -> {
                // Assignments are loaded and available for evaluation.
            }
            FlagsClientState.Stale -> {
                // Cached assignments are available, but the latest fetch failed.
            }
            is FlagsClientState.Error -> {
                // No assignments are available for evaluation.
            }
        }
    }
}

flagsClient.state.addListener(listener)

val currentState = flagsClient.state.getCurrentState()
{{< /code-block >}}

リスナーは登録時に現在の状態を受け取り、その後に発生する状態変化も受け取ります。コールバックは短時間で完了させ、時間のかかる処理は別のスレッドに振り分けます。監視コンポーネントが停止する際に `flagsClient.state.removeListener(listener)` を呼び出します。

### フラグの評価(FlagsClient) {#evaluate-flags-flagsclient}

{{% collapse-content title="ブール型フラグ" level="h4" %}}
{{< code-block lang="kotlin" >}}
val isNewCheckoutEnabled = flagsClient.resolveBooleanValue(
    flagKey = "checkout.new",
    defaultValue = false
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="文字列型フラグ" level="h4" %}}
{{< code-block lang="kotlin" >}}
val theme = flagsClient.resolveStringValue(
    flagKey = "ui.theme",
    defaultValue = "light"
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="整数型および倍精度浮動小数点型フラグ" level="h4" %}}
{{< code-block lang="kotlin" >}}
val maxItems = flagsClient.resolveIntValue(
    flagKey = "cart.items.max",
    defaultValue = 20
)

val priceMultiplier = flagsClient.resolveDoubleValue(
    flagKey = "pricing.multiplier",
    defaultValue = 1.0
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="構造化フラグ" level="h4" %}}
{{< code-block lang="kotlin" >}}
import org.json.JSONObject

val config = flagsClient.resolveStructureValue(
    flagKey = "ui.config",
    defaultValue = JSONObject().apply {
        put("color", "#00A3FF")
        put("fontSize", 14)
    }
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="フラグ評価の詳細" level="h4" %}}
{{< code-block lang="kotlin" >}}
val details = flagsClient.resolve(
    flagKey = "paywall.layout",
    defaultValue = "control"
)

print(details.value)      // Evaluated value (for example: "A", "B", or "control")
print(details.variant)    // Variant name, if applicable
print(details.reason)     // Description of why this value was chosen
print(details.errorCode)  // The error that occurred during evaluation, if any
{{< /code-block >}}
{{% /collapse-content %}}

### API の比較 {#api-comparison}

この表では、OpenFeature と `FlagsClient` の API の主な違いを示し、要件に合う統合方法を選ぶ際の参考にします。

| Feature | **OpenFeature** | **FlagsClient** |
|---------|----------------|-----------------|
| **API 標準** | OpenFeature(ベンダー中立) | Datadog 固有 |
| **評価コンテキスト** | グローバル/静的 | クライアントインスタンスごと |
| **構造化フラグ** | `Value.Structure` | `JSONObject` |
| **型安全性** | OpenFeature `Value` 型 | Kotlin ネイティブ型 |
| **ベンダーロックイン** | 低(ベンダー中立) | 高(Datadog 固有) |
| **状態管理** | Flow ベースの監視 | 手動でのリスナー登録 |

## テスト{#testing}

実際の Datadog プロバイダーを使用して専用の Datadog テスト環境でテストするか、インメモリの `FeatureProvider` に置き換えてテストコード内でフラグ値を直接制御できます。このセクションでは、テストを外部環境に依存させず、オフラインで実行できるインメモリのアプローチを紹介します。アップストリームの OpenFeature Kotlin SDK には [`InMemoryProvider`][3] が同梱されていないため、テストでは小規模なカスタム `FeatureProvider` を使用します。以下の例では `OpenFeatureAPI` のプロバイダーを置き換えていますが、本番コードで Datadog `FlagsClient` ラッパーを直接使用している場合は、`FlagsClient` ではなく、ラッパーが使用するのと同じ `OpenFeatureAPI` クライアントを通じて検証します。

テスト構成に `kotlinx-coroutines-test` を追加します(SDK の `initialize` は `suspend` 関数です): 

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    testImplementation 'org.jetbrains.kotlinx:kotlinx-coroutines-test:1.8.1'
}
{{< /code-block >}}

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.*
import dev.openfeature.kotlin.sdk.events.OpenFeatureProviderEvents
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.test.runTest
import org.junit.Before
import org.junit.Test
import kotlin.test.assertTrue

class FakeProvider(private val flags: Map<String, Any>) : FeatureProvider {
    override val hooks = emptyList<Hook<*>>()
    override val metadata = object : ProviderMetadata { override val name = "fake" }
    private val events = MutableSharedFlow<OpenFeatureProviderEvents>(replay = 1)

    override suspend fun initialize(initialContext: EvaluationContext?) {
        // No-op. The SDK emits ProviderReady after initialize returns.
    }
    override fun shutdown() {}
    override suspend fun onContextSet(old: EvaluationContext?, new: EvaluationContext) {}

    override fun getBooleanEvaluation(key: String, defaultValue: Boolean, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Boolean) ?: defaultValue)
    override fun getStringEvaluation(key: String, defaultValue: String, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? String) ?: defaultValue)
    override fun getIntegerEvaluation(key: String, defaultValue: Int, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Int) ?: defaultValue)
    override fun getDoubleEvaluation(key: String, defaultValue: Double, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Double) ?: defaultValue)
    override fun getObjectEvaluation(key: String, defaultValue: Value, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Value) ?: defaultValue)

    override fun observe(): Flow<OpenFeatureProviderEvents> = events
}

class CheckoutFlagsTest {
    private lateinit var client: Client

    @Before
    fun setUp() = runTest {
        OpenFeatureAPI.setProviderAndWait(
            FakeProvider(mapOf("new-checkout-flow" to true))
        )
        client = OpenFeatureAPI.getClient()
    }

    @Test
    fun newCheckoutEnabled() {
        assertTrue(client.getBooleanValue("new-checkout-flow", false))
    }
}
{{< /code-block >}}

`OpenFeatureAPI` はプロセス全体で共有されるシングルトンのため、テストで JVM を共有する場合は、テストクラス間でリセットします。`setProviderAndWait` を `runTest { ... }` でラップするのは、`suspend` であるため通常の `@Before` メソッドから呼び出せないからです。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /ja/account_management/api-app-keys/#client-tokens
[3]: https://github.com/open-feature/kotlin-sdk/pull/226

[4]: /ja/feature_flags/concepts/opt_out/
[5]: /ja/feature_flags/guide/record_exposures_in_your_own_data_store/