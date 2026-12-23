## エラーの自動報告 {% #automated-error-reporting %}

RUM を有効にすると、Android SDK はキャッチされない例外やクラッシュを自動的に報告します。

**ANRs** (Application Not Responding エラー) も報告するには、RUM の設定に `trackNonFatalAnrs(true)` を追加します:

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .build()
Rum.enable(rumConfig)
```

致命的な ANR は、Android 30 以降ではデフォルトで報告されます。致命的でない ANR は、Android 30 以降ではノイズを減らすためにデフォルトで無効ですが、Android 29 以下ではデフォルトで有効です。

Android NDK を通じて発生したネイティブクラッシュも報告するには、Datadog NDK ライブラリを追加し、SDK の初期化後に有効にします。

```kotlin
NdkCrashReports.enable()
```

## エラーの手動報告 {% #manually-report-errors %}

特定のエラーを追跡するには、エラーが発生したときに、メッセージ、ソース、例外、および追加の属性を指定してモニターに通知します。

```kotlin
GlobalRumMonitor.get().addError(message, source, throwable, attributes)
```

### `Closeable` の使用状況の監視 {% #monitor-closeable-usage %}

`Closeable` インスタンスの使用状況は、エラーを Datadog に報告してからリソースを閉じる `useMonitored` 拡張メソッドで監視できます:

```kotlin
val closeable: Closeable = ...
closeable.useMonitored {
    // Your code here
}
```

収集される属性については、[収集されるデータ][1] を参照してください。

## デバッグシンボルのアップロードによる難読化を解除したスタックトレースの取得 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Android アプリを本番環境用にビルドする場合、コードは通常 ProGuard または R8 で難読化されるため、スタックトレースが読み取れなくなります。Datadog がスタックトレースの難読化を解除できるように、マッピングファイル(ネイティブコードを使用している場合は NDK シンボルファイル)をアップロードします。Datadog は、各ビルドで生成されたビルド ID を使用して、スタックトレースと正しいマッピングファイルを照合します。

1. [Datadog Android Gradle plugin][2] を Gradle プロジェクトに追加します:

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [専用の Datadog API キーを作成][3] し、`DD_API_KEY` または `DATADOG_API_KEY` という名前の環境変数としてエクスポートします。または、タスクプロパティとして渡すか、プロジェクトのルートにある `datadog-ci.json` ファイルに `apiKey` プロパティを設定します。
3. 組織が US1 サイトを使用していない場合は、アプリの `build.gradle` スクリプトで、使用するサイトをプラグインに設定します。例: 

   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. 難読化された APK のビルド後に、アップロードタスクを実行します:

   ```bash
   ./gradlew uploadMappingRelease
   ```

5. アプリでネイティブコードを実行する場合は、NDK シンボルファイルもアップロードします:

   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

プロジェクトで追加のフレーバーを使用している場合、プラグインは難読化が有効な各バリアントに対してアップロードタスクを提供します。この場合、一致するバリアント名で Android SDK を初期化します。

ビルド ID の照合、ファイルサイズの制限、およびアップロードされたマッピングファイルの一覧表示方法については、[Android Crash Reporting and Error Tracking][4] を参照してください。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=android#error-attributes
[2]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: /ja/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
