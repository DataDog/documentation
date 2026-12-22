## エラーの自動報告 {% #automated-error-reporting %}

共通ソースセットで SDK (ソフトウェア開発キット) を初期化する際に、クラッシュレポートを有効にします:

```kotlin
val configuration = Configuration.Builder(
        clientToken = appClientToken,
        env = appEnvironment,
        variant = appVariantName
    )
    .trackCrashes(true)
    .build()

Datadog.initialize(context, configuration, trackingConsent)
```

これにより、Android と iOS の両方で、クラッシュにつながる捕捉されなかった例外と ANR (アプリケーション応答なし) が報告されます。

- **Android** では、[NDK (ネイティブ開発キット) のクラッシュレポート][1]を有効にし、デフォルトの致命的ではない ANR の報告を `trackNonFatalAnrs` でオーバーライドすることもできます (Android ソースセットでのみ利用可能)。
- **iOS** では、`setAppHangThreshold` を使用して [App Hang の報告][2]を有効にすることもできます (iOS ソースセットでのみ利用可能)。

## エラーの手動報告 {% #manually-report-errors %}

特定のエラーを追跡するには、エラーが発生したときに、メッセージ、ソース、例外、追加の属性とともにモニターにエラーを通知します:

```kotlin
GlobalRumMonitor.get().addError(message, source, throwable, attributes)
```

`NSError` を受け取る `addError` オーバーロードも、iOS ソースセットから利用できます。

収集される属性については、[収集されるデータ][3]を参照します。

## デバッグシンボルのアップロードによる難読化を解除したスタックトレースの取得 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Datadog がスタックトレースの難読化解除とシンボル化を行えるように、Android のマッピングファイルと iOS の `.dSYM` ファイルをアップロードします。Datadog は、各ビルドで生成されたビルド ID を使用して、スタックトレースと正しいファイルを照合します。

### マッピングファイルのアップロード (Android) {% #upload-mapping-files-android %}

1. [Datadog Android Gradle プラグイン][4]を Android アプリケーションモジュールに追加します:

   ```kotlin
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [専用の Datadog API キーを作成][5]し、`DD_API_KEY` または `DATADOG_API_KEY` という名前の環境変数としてエクスポートします。
3. 組織が US1 サイトを利用していない場合は、プラグインの構成でサイトを設定します (例: `datadog { site = "EU1" }`)。
4. 難読化された APK をビルドした後に、アップロードタスクを実行します:

   ```bash
   ./gradlew uploadMappingRelease
   ```

### dSYM ファイルのアップロード (iOS) {% #upload-dsym-files-ios %}

[@datadog/datadog-ci][6] コマンドラインツールを使用して、`.dSYM` ファイルを zip アーカイブまたはフォルダーとしてアップロードします:

```bash
export DATADOG_API_KEY="<API KEY>"
npx @datadog/datadog-ci dsyms upload appDsyms.zip
```

組織が US1 サイトを利用していない場合は、`DATADOG_SITE` 環境変数も設定します。

マッピングファイルは、それぞれ 800 MB までに制限されています。dSYM ファイルは非圧縮時にそれぞれ 2 GB までで、800 MB 以下の zip アーカイブでアップロードします。その他のオプションについては、[Android][7] と [iOS][8] の Error Tracking ドキュメントを参照します。

[1]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#automated-error-reporting
[2]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#automatically-report-errors
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
[4]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://www.npmjs.com/package/@datadog/datadog-ci
[7]: /ja/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
[8]: /ja/error_tracking/frontend/mobile/ios/#step-6---get-deobfuscated-stack-traces
