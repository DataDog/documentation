---
aliases:
- /ja/real_user_monitoring/application_monitoring/kotlin_multiplatform/error_tracking
- /ja/real_user_monitoring/mobile_and_tv_monitoring/kotlin-multiplatform/error_tracking
- /ja/error_tracking/frontend/mobile/kotlin_multiplatform/
code_lang: kotlin-multiplatform
code_lang_weight: 50
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking を始める
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: ドキュメント
  text: '[Explorer](エクスプローラー) で Error Tracking データを可視化する'
title: Kotlin Multiplatform Crash Reporting and Error Tracking
type: multi-code-lang
---
## 概要 {#overview}

Error Tracking は、Kotlin Multiplatform SDK (ソフトウェア開発キット) から収集されたエラーを処理します。

Kotlin Multiplatform Crash Reporting and Error Tracking を有効にして、包括的なクラッシュレポートとエラーの傾向を取得します。この機能を使用すると、以下にアクセスできます。

- 集計された Kotlin Multiplatform のクラッシュダッシュボードと属性
- 難読化を解除した Kotlin Multiplatform (iOS および Android) のクラッシュレポート
- Kotlin Multiplatform の Error Tracking による傾向分析

クラッシュレポートは [**Error Tracking**][1] に表示されます。

## セットアップ {#setup}

Kotlin Multiplatform SDK をまだセットアップしていない場合は、[アプリ内のセットアップ手順][2]に従うか、[Kotlin Multiplatform のセットアップドキュメント][3]を参照します。次に、このページの手順に従って、Kotlin Multiplatform Crash Reporting and Error Tracking を有効にします。

**注**: 任意のエラーについて、関連するスタックトレースの各フレームのファイルパス、行番号、コードスニペットにアクセスできます。


### ステップ 1 - Kotlin Multiplatform SDK を依存関係として宣言する {#step-1-declare-the-kotlin-multiplatform-sdk-as-a-dependency}

Kotlin Multiplatform モジュールの `build.gradle.kts` ファイルで、[`dd-sdk-kotlin-multiplatform-rum`][4] を共通ソースセットの依存関係として宣言します。

```kotlin
kotlin {
  // declare targets
  // ...

  sourceSets {
    // ...
    commonMain.dependencies {
      implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-rum:<latest_version>")
    }
  }
}
```

### ステップ2 - ネイティブの依存関係を追加する {#step-2-add-native-dependencies}

{{< tabs >}}
{{% tab "Android" %}}
クラッシュに至るすべての捕捉されない例外と ANR (アプリケーション応答なし) は、Kotlin Multiplatform SDK によって報告されます ([制限事項](#limitations)を参照)。これらのクラッシュに加え、NDK (Native Development Kit) のクラッシュを報告するように SDK を設定し、致命的ではない ANR の報告を制御できます。

#### NDK のクラッシュ報告を追加する {#add-ndk-crash-reporting}

Android アプリケーションは、パフォーマンスやコードの再利用性のためにネイティブコード (C/C++) を実行している場合があります。NDK のクラッシュ報告を有効にするには、Datadog NDK ライブラリを使用します。

1. ライブラリを `build.gradle.kts` ファイルの依存関係として宣言し、Android ソースセットに Gradle の依存関係を追加します: 

```kotlin
kotlin {
  sourceSets {
    androidMain.dependencies {
      implementation("com.datadoghq:dd-sdk-android-ndk:x.x.x")
    }
  }
}
```

2. SDK の初期化後に NDK のクラッシュ収集を有効にします。

``` kotlin
// in Android source set
NdkCrashReports.enable()

```

An "Application Not Responding" ([ANR][101]) is an Android-specific type of error that gets triggered when the application is unresponsive for too long.

For any Android version, you can override the default setting for reporting non-fatal ANRs by setting `trackNonFatalAnrs` (available from Android source set only) to `true` or `false` when initializing the SDK. For more information, see [Android Crash Reporting and Error Tracking - Add ANR Reporting][102].


[101]: https://developer.android.com/topic/performance/vitals/anr
[102]: /ja/error_tracking/frontend/mobile/android/?tab=kotlin#step-5---add-anr-reporting

{{% /tab %}}

{{% tab "iOS" %}}

Kotlin 2.0.20 or higher is required if crash tracking is enabled on iOS. Otherwise, due to the compatibility with `PLCrashReporter`, the application may hang if crash tracking is enabled. 

All uncaught exceptions resulting in a crash are reported by the Kotlin Multiplatform SDK.

Add the following Datadog iOS SDK dependencies, which are needed for the linking step:

* `DatadogObjc`
* `DatadogCrashReporting`

**Note**: Versions of these dependencies should be aligned with the version used by the Datadog Kotlin Multiplatform SDK itself. You can find the complete mapping of iOS SDK versions for each Kotlin Multiplatform SDK release in the [version compatibility guide][101].


#### Adding native iOS dependencies using the CocoaPods plugin

If you are using Kotlin Multiplatform library as a CocoaPods dependency for your iOS application, you can add dependencies as follows:

```kotlin
cocoapods {
   // ...

   framework {
     baseName = "sharedLib"
   }

   pod("DatadogObjc") {
     linkOnly = true
     version = "x.x.x"
   }

   pod("DatadogCrashReporting") {
     linkOnly = true
     version = "x.x.x"
   }
}
```

#### Adding native iOS dependencies using Xcode 

If you are integrating Kotlin Multiplatform library as a framework with an `embedAndSignAppleFrameworkForXcode` Gradle task as a part of your Xcode build, you can add the necessary dependencies directly in Xcode as follows:

1. Click on your project in Xcode and go to the **Package Dependencies** tab.
2. Add the iOS SDK package dependency by adding `https://github.com/DataDog/dd-sdk-ios.git` as a package URL.
3. Select the version that matches the Kotlin Multiplatform SDK version you're using (see the [version compatibility guide][101]).
4. Click on the necessary application target and open the **General** tab.
5. Scroll down to the **Frameworks, Libraries, and Embedded Content** section and add the dependencies (`DatadogObjc` and `DatadogCrashReporting`).

#### Add app hang reporting 

App hangs are an iOS-specific type of error that happens when the application is unresponsive for too long.

By default, app hang reporting is **disabled**, but you can enable it and set your own threshold to monitor app hangs that last for more than a specified duration by using the `setAppHangThreshold` (available from iOS source set only) initialization method. For more information, see [iOS Crash Reporting and Error Tracking - Add App Hang Reporting][102].

[101]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/blob/develop/NATIVE_SDK_VERSIONS.md
[102]: /ja/error_tracking/frontend/mobile/ios/#step-5---add-app-hang-reporting
{{% /tab %}}
{{< /tabs >}}

### ステップ 3 - UI でアプリケーションの詳細を指定する {#step-3-specify-application-details-in-the-ui}

1. [**Error Tracking** > **Settings** > **Browser and Mobile**][5] に移動し、[**Set Up Manually**](手動でセットアップ) を選択します。
2. アプリケーションタイプとして [**Kotlin Multiplatform**] を選択し、[**Application Name**](アプリケーション名) を入力して、一意の Datadog アプリケーション ID とクライアントトークンを生成します。
3. クライアント IP (インターネットプロトコル) または地理位置情報データの自動収集を無効にするには、該当する設定のチェックボックスをオフにします。詳細については、[Kotlin Multiplatform で収集されるデータ][6]を参照してください。

データの安全性を確保するため、クライアントトークンを使用する必要があります。クライアントトークンの設定について詳しくは、[クライアントトークンのドキュメント][7]を参照してください。


### ステップ 4 - Datadog SDK を初期化する {#step-4-initialize-the-datadog-sdk}

初期化スニペットで、環境名を設定します。Androidの場合、バリアント名が存在する場合はそれを設定します。詳細については、[タグの使用][8]を参照してください。

初期化時には、[Error Tracking の高度な機能](#advanced-error-tracking-features)で説明されているように、GDPR (一般データ保護規則) に準拠するためのトラッキングへの同意も設定できます。

{{< site-region region="us" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="eu" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.EU1)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="us3" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.US3)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="us5" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.US5)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="gov" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.US1_FED)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="gov2" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.US2_FED)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="ap1" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.AP1)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}
{{< site-region region="ap2" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.AP2)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}

{{< site-region region="uk1" >}}

```kotlin
// in common source set
fun initializeDatadog(context: Any? = null) {
    // context should be application context on Android and can be null on iOS
    val appClientToken = <CLIENT_TOKEN>
    val appEnvironment = <ENV_NAME>
    val appVariantName = <APP_VARIANT_NAME>

    val configuration = Configuration.Builder(
            clientToken = appClientToken,
            env = appEnvironment,
            variant = appVariantName
    )
        .useSite(DatadogSite.UK1)
        .trackCrashes(true)
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```
{{< /site-region >}}


## 難読化解除されたスタックトレースを取得する {#get-deobfuscated-stack-traces}

マッピングファイルはスタックトレースの難読化を解除するために使用され、エラーのデバッグに役立ちます。生成された一意のビルド ID を使用して、Datadog はスタックトレースを対応するマッピングファイルと自動的に照合します。これにより、マッピングファイルがいつアップロードされたか (プリプロダクションビルド時かプロダクションビルド時か) に関係なく、Datadog で報告されたクラッシュやエラーを確認する際に、効率的な QA (品質保証) プロセスに必要な情報を利用できます。

マッピングファイル (Android) または dSYM (iOS) を Datadog にアップロードする方法については、次のガイドを参照します: [Android][9]、[iOS][10]。


## 制限事項 {#limitations}

### ファイルサイズ{#file-sizing}

マッピングファイルのサイズはそれぞれ **800 MB** まで、dSYM ファイルはそれぞれ **2 GB** まで (非圧縮時) に制限され、zip アップロードのサイズは最大 **800 MB** です。

### 収集{#collection}

SDKは、以下の動作でクラッシュレポートを処理します。

- クラッシュは、SDK が初期化された後にのみ検出されます。そのため、Datadog はアプリケーション内で可能な限り早く SDK を初期化することを推奨します。
- Kotlin Multiplatform SDK は RUM (リアルユーザーモニタリング) モジュールを使用してクラッシュを収集するため、各クラッシュをセッションビューに関連付ける必要があります。ビューが表示される前、またはエンドユーザーがアプリから離れてバックグラウンドに移行した後にクラッシュが発生した場合、そのクラッシュはミュートされ、収集のために報告されません。これを軽減するには、`trackBackgroundEvents()` [メソッド][11]を `RumConfiguration` ビルダーで使用します。
- サンプリングされたセッションで発生したクラッシュのみが保持されます。

## 実装のテスト {#test-your-implementation}

Kotlin Multiplatform Crash Reporting and Error Tracking の設定を確認するには、アプリケーションでクラッシュを発生させ、そのエラーが Datadog に表示されることを確認する必要があります。

実装をテストするには、次の手順を実行します。

1. Kotlin Multiplatform エミュレーターまたは実機でアプリケーションを実行します。
2. エラーまたはクラッシュを含むコードを実行します。例：

   ```kotlin
   fun onEvent() {
       throw RuntimeException("Crash the app")
   }
   ```

3. クラッシュが発生した後、アプリケーションを再起動し、Kotlin Multiplatform SDK が [**Error Tracking**][1] にクラッシュレポートをアップロードするまで待ちます。


## Error Tracking の高度な機能 {#advanced-error-tracking-features}
{{% collapse-content title="デバイスがオフラインの時のデータ送信" level="h3" %}}

Datadog SDKは、ユーザーのデバイスがオフラインの時でもデータの可用性を確保します。ネットワーク環境が悪い場合やデバイスのバッテリー残量が少ない場合、すべてのイベントはまずローカルデバイスにバッチとして保存されます。

各バッチはインテーク仕様に従います。ネットワークが利用可能になり、Datadog SDKがエンドユーザーの体験に影響を与えないだけのバッテリー残量が確保され次第、データが送信されます。アプリケーションがフォアグラウンドにある時にネットワークが利用できない場合、またはデータのアップロードに失敗した場合、そのバッチは正常に送信できるまで保持されます。
 
つまり、ユーザーがオフライン中にアプリケーションを開いたとしても、データが失われることはありません。SDKがディスク容量を過度に使用しないよう、ディスク上のデータは古くなりすぎると自動的に破棄されます。
{{% /collapse-content %}}


{{% collapse-content title="トラッキングへの同意の設定 (GDPR 準拠)" level="h3" %}}

GDPR に準拠するため、SDK の初期化時にトラッキングへの同意の値を指定する必要があります。
トラッキングへの同意には、以下のいずれかの値を指定できます。

- `TrackingConsent.PENDING`: (デフォルト) SDK はデータの収集とバッチ処理を開始しますが、収集エンドポイントには送信しません。SDK は、バッチ処理されたデータの扱いを決めるため、新しいトラッキングへの同意の値を待ちます。
- `TrackingConsent.GRANTED`: SDK はデータの収集を開始し、データ収集エンドポイントに送信します。
- `TrackingConsent.NOT_GRANTED`: SDK はデータを一切収集しません。ログ、トレース、イベントを手動で送信することはできません。

SDK の初期化後にトラッキング同意の値を更新するには、`Datadog.setTrackingConsent(<NEW CONSENT>)` を呼び出します。SDK は新しい同意内容に応じて動作を変更します。例えば、現在のトラッキング同意の値が `TrackingConsent.PENDING` で、それを次のいずれかに更新した場合: 

- `TrackingConsent.GRANTED`: SDK は、現在バッチに蓄積されているすべてのデータと今後のデータを、データ収集エンドポイントに直接送信します。
- `TrackingConsent.NOT_GRANTED`: SDK は、バッチに蓄積されているすべてのデータを消去し、今後のデータは一切収集しません。

{{% /collapse-content %}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ja/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[4]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/features/rum
[5]: https://app.datadoghq.com/error-tracking/settings/setup/client
[6]: /ja/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
[7]: /ja/account_management/api-app-keys/#client-tokens
[8]: /ja/getting_started/tagging/using_tags/
[9]: /ja/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
[10]: /ja/error_tracking/frontend/mobile/ios/#step-6---get-deobfuscated-stack-traces
[11]: /ja/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform