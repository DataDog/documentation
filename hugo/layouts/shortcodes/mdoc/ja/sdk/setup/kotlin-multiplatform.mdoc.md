<!--
This partial contains setup instructions for the Kotlin Multiplatform SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

このページでは、Datadog Kotlin Multiplatform SDK を使用してアプリケーションをインスツルメントする方法について説明します。

Kotlin Multiplatform SDK は、[Real User Monitoring (RUM)][1]、[Error Tracking][2]、[Session Replay][3]、[Product Analytics][4] をサポートしており、Android 5.0 以降 (API レベル 21) および iOS v12 以降で動作します。

## セットアップ {% #setup %}

{% stepper level="h4" %}

{% step title="依存関係の追加" %}
Kotlin Multiplatform モジュールの `build.gradle.kts` ファイルで、[`dd-sdk-kotlin-multiplatform-rum`][5] を共通ソースセットの依存関係として宣言します。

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

次に、iOS 用のネイティブ依存関係を追加します。

{% alert level="info" %}
iOS でクラッシュ追跡が有効になっている場合は、Kotlin 2.0.20 以降が必要です。そうでない場合、`PLCrashReporter` との互換性の問題により、クラッシュ追跡が有効になっているとアプリケーションがハングアップする可能性があります。
{% /alert %}

リンクの手順に必要な、以下の Datadog iOS SDK の依存関係を追加します: 

* `DatadogCore`
* `DatadogRUM`
* `DatadogCrashReporting`

**注**: これらの依存関係のバージョンは、Datadog Kotlin Multiplatform SDK 自体で使用されているバージョンと一致させる必要があります。各 Kotlin Multiplatform SDK リリースの iOS SDK バージョンの完全なマッピングは、[バージョン互換性ガイド][7]で確認できます。Kotlin Multiplatform SDK バージョン 1.3.0 以下を使用している場合は、`DatadogCore` および `DatadogRUM` の代わりに `DatadogObjc` の依存関係を追加します。

##### CocoaPods プラグインを使用したネイティブ iOS 依存関係の追加 {% #add-native-ios-dependencies-using-the-cocoapods-plugin %}

Kotlin Multiplatform ライブラリを iOS アプリケーションの CocoaPods 依存関係として使用している場合は、次のように依存関係を追加できます: 

```kotlin
cocoapods {
   // ...

   framework {
     baseName = "sharedLib"
   }

   pod("DatadogCore") {
     linkOnly = true
     version = x.x.x
   }

   pod("DatadogRUM") {
     linkOnly = true
     version = x.x.x
   }

   pod("DatadogCrashReporting") {
     linkOnly = true
     version = x.x.x
   }
}
```

##### Xcode を使用したネイティブ iOS 依存関係の追加 {% #add-native-ios-dependencies-using-xcode %}

Xcode ビルドの一部として `embedAndSignAppleFrameworkForXcode` Gradle タスクを使用し、Kotlin Multiplatform ライブラリをフレームワークとして統合している場合は、次のように必要な依存関係を Xcode で直接追加できます: 

1. Xcode でプロジェクトをクリックし、[{% ui %}Package Dependencies{% /ui %}](パッケージの依存関係) タブに移動します。
2. パッケージ URL として `https://github.com/DataDog/dd-sdk-ios.git` を追加し、iOS SDK パッケージの依存関係を追加します。
3. [バージョン互換性ガイド][7]で、Kotlin Multiplatform SDK のバージョンと一致するバージョンを選択します。
4. 必要なアプリケーションターゲットをクリックし、[{% ui %}General{% /ui %}](一般) タブを開きます。
5. 下にスクロールして [{% ui %}Frameworks, Libraries, and Embedded Content{% /ui %}](フレームワーク、ライブラリ、埋め込みコンテンツ) セクションに移動し、前述の依存関係を追加します。
{% /step %}

{% step title="SDK の初期化" %}

初期化スニペットで、環境名を設定します。Android の場合は、バリアント名が存在すれば設定します。詳細については、[タグの使用][6]を参照してください。ライブラリを初期化するための[その他の設定オプション][8]を参照してください。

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
    ){% region-param key="kotlin_multiplatform_site_config" /%}
        .build()

    Datadog.initialize(context, configuration, trackingConsent)
}
```

`setSessionSampleRate` を使用してセッションのサンプリングレートを調整できますが、Datadog では保持するデータ量を制御するために[保持フィルター][10]を使用することを推奨しています。詳細については、[セッションの管理][11]を参照してください。

{% /step %}

{% step title="トラッキング同意の設定 (GDPR 準拠)" %}

GDPR に準拠するため、SDK は初期化時にトラッキング同意の値を必要とします。
トラッキング同意には、以下のいずれかの値を指定できます。

- `TrackingConsent.PENDING`: (デフォルト) SDK はデータの収集とバッチ処理を開始しますが、データを
 収集エンドポイントに送信しません。SDK は、バッチ処理されたデータの取り扱いを決定するために、新しいトラッキング同意の値を待ちます。
- `TrackingConsent.GRANTED`: SDK はデータの収集を開始し、データ収集エンドポイントに送信します。
- `TrackingConsent.NOT_GRANTED`: SDK はデータを一切収集しません。ログやトレース、または
 RUM イベントを手動で送信することはできません。

SDK の初期化後にトラッキング同意を更新するには、`Datadog.setTrackingConsent(<NEW CONSENT>)` を呼び出します。SDK は、新しい同意に基づいて動作を変更します。例えば、現在のトラッキング同意が `TrackingConsent.PENDING` で、それを次のように更新した場合: 

- `TrackingConsent.GRANTED`: SDK は、現在バッチ処理されているすべてのデータと今後のデータを、データ収集エンドポイントに直接送信します。
- `TrackingConsent.NOT_GRANTED`: SDK はバッチ処理されているすべてのデータを消去し、今後のデータは一切収集しません。
{% /step %}

{% step title="RUM の有効化とデータ送信の開始" %}

RUM データの送信を開始するには、[Datadog RUM モジュールの有効化][9]を参照してください。
{% /step %}

{% /stepper %}

## デバイスがオフラインのときのデータ送信 {% #sending-data-when-device-is-offline %}

RUM は、ユーザーのデバイスがオフラインのときでもデータを利用可能な状態に保ちます。ネットワーク環境が悪い場合やデバイスのバッテリー残量が少なすぎる場合、すべての RUM イベントはまずローカルデバイスにバッチとして保存されます。

各バッチはインテーク仕様に従います。データはネットワークが利用可能になり、Datadog SDK がエンドユーザーの体験に影響を与えない程度にバッテリー残量が十分になった時点で送信されます。アプリケーションがフォアグラウンドにある間にネットワークが利用できない場合、またはデータのアップロードが失敗した場合、そのバッチは正常に送信されるまで保持されます。
 
つまり、ユーザーがオフライン中にアプリケーションを開いたとしても、データが失われることはありません。SDK がディスク容量を過度に使用しないように、ディスク上のデータは古くなりすぎると自動的に破棄されます。

[1]: /ja/real_user_monitoring/
[2]: /ja/error_tracking/frontend/mobile/kotlin-multiplatform/
[3]: /ja/session_replay/mobile/
[4]: /ja/product_analytics/
[5]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/features/rum
[6]: /ja/getting_started/tagging/using_tags/
[7]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/blob/develop/NATIVE_SDK_VERSIONS.md
[8]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform#initialization-parameters
[9]: /ja/real_user_monitoring/setup/enable_rum/?platform=kotlin_multiplatform
[10]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[11]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=kotlin_multiplatform
