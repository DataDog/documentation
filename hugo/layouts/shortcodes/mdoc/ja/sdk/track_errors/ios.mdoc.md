[iOS Crash Reporting and Error Tracking][1] には、アプリケーション内のあらゆる問題と、利用可能な最新のエラーが表示されます。[RUM Explorer][3] で、JSON を含むエラーの詳細や属性を表示できます。

## エラーの自動レポート{% #automatically-report-errors %}

致命的なクラッシュをレポートするには、Crash Reporting モジュールを追加し、SDK の初期化後に有効にします。

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore
import DatadogCrashReporting

Datadog.initialize(...)

CrashReporting.enable()
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;
@import DatadogCrashReporting;

[DDDatadog initializeWithConfiguration:configuration trackingConsent:trackingConsent];

[DDCrashReporter enable];
```

{% /tab %}
{% /tabs %}

**App Hangs** (アプリが長時間応答しなくなる状態) もレポートするには、Crash Reporting を有効にし、`appHangThreshold` を秒単位で設定します。

{% tabs %}
{% tab label="Swift" %}

```swift
RUM.enable(
    with: RUM.Configuration(
        applicationID: "<application id>",
        appHangThreshold: 0.25
    )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<application id>"];
configuration.appHangThreshold = 0.25;
[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

**Watchdog Terminations** (アプリが応答しない、または過剰なリソースを使用しているために OS がアプリを強制終了する状態) もレポートするには、Crash Reporting を有効にし、`trackWatchdogTerminations` を設定します。

{% tabs %}
{% tab label="Swift" %}

```swift
RUM.enable(
    with: RUM.Configuration(
        applicationID: "<application id>",
        trackWatchdogTerminations: true
    )
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
DDRUMConfiguration *configuration = [[DDRUMConfiguration alloc] initWithApplicationID:@"<application id>"];
configuration.trackWatchdogTerminations = YES;
[DDRUM enableWith:configuration];
```

{% /tab %}
{% /tabs %}

**注**: App Hangs と Watchdog Terminations はメインアプリでのみ監視され、アプリ拡張機能やウィジェットでは監視されません。

### macOS でのクラッシュおよびアプリハングのレポート{% #crash-and-app-hang-reporting-on-macos %}

macOS では、Crash Reporting と App Hangs は iOS と同様に機能しますが、以下の違いがあります。

- Watchdog Terminations は利用できず、`trackWatchdogTerminations` オプションは存在しません。
- AppKit がメインスレッドでキャッチする Objective-C 例外 (`NSException`) は、AppKit がそれらをログに記録してアプリの実行を継続するため、レポートされません。`NSApplicationCrashOnExceptions` ユーザーデフォルトを `YES` に設定すると、代わりにアプリがクラッシュし、そのクラッシュは例外名や理由を含まない `SIGTRAP` シグナルとしてレポートされます。

### ログからのエラーのレポート{% #report-errors-from-logs %}

`Logger` で送信された「Error」および「critical」のログは、自動的に RUM エラーとしてレポートされ、現在の RUM ビューにリンクされます。これには Logs 機能が有効になっている必要があり、実際に送信されたログにのみ適用されるため、`remoteSampleRate` または `remoteLogThreshold` によって破棄されたログはレポートされません。

{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogLogs

let logger = Logger.create()

logger.error("message")
logger.critical("message")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogLogs;

DDLogger *logger = [DDLogger createWith:[DDLoggerConfiguration new]];
[logger error:@"message"];
[logger critical:@"message"];
```

{% /tab %}
{% /tabs %}

## エラーの手動レポート{% #manually-report-errors %}

特定のエラーを追跡するには、エラーが発生した際に以下のいずれかのメソッドを使用して `RUMMonitor.shared()` に通知します。

- `.addError(message:)`
- `.addError(error:)`

{% tabs %}
{% tab label="Swift" %}

```swift
let rum = RUMMonitor.shared()
rum.addError(message: "error message.")
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
[[DDRUMMonitor shared] addErrorWithMessage:@"error message." stack:nil source:DDRUMErrorSourceCustom attributes:@{}];
```

{% /tab %}
{% /tabs %}

詳細および利用可能なオプションについては、[GitHub の `RUMMonitorProtocol`][2] を参照します。

収集される属性については、[収集データ](/real_user_monitoring/setup/data_collected/?platform=ios#error-attributes) を参照します。

## デバッグシンボルのアップロードによる難読化を解除したスタックトレースの取得{% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

クラッシュレポートは未加工の形式で収集され、主にメモリアドレスが含まれています。これらのアドレスを読み取り可能なシンボル情報にマッピングする (シンボリケーションと呼ばれるプロセス) には、アプリケーションのビルドまたは配布プロセスで生成された `.dSYM` ファイルをアップロードします。Datadog は、`uuid` フィールドを使用してスタックトレースとシンボルファイルを照合します。

Xcode は、アプリケーションのビルド終了時に `.dSYM` ファイルを `$DWARF_DSYM_FOLDER_PATH` にエクスポートします。`DEBUG_INFORMATION_FORMAT` ビルド設定が {% ui %}DWARF with dSYM File{% /ui %} に設定されていることを確認してください。Bitcode が有効な場合は、ビルドの処理が完了した後、[App Store Connect][4] から `.dSYM` ファイルをダウンロードします。

以下のいずれかのツールを使用して、`.dSYM` ファイルをアップロードします。同じアプリケーションバージョンの `.dSYM` ファイルを再アップロードしても、既存のファイルは上書きされません。

{% tabs %}
{% tab label="Datadog CI" %}

[`@datadog/datadog-ci`][5] コマンドラインツールを使用します。

```sh
export DATADOG_API_KEY="<API KEY>"

# if you have a zip file containing dSYM files
npx @datadog/datadog-ci dsyms upload appDsyms.zip

# if you have a folder containing dSYM files
npx @datadog/datadog-ci dsyms upload /path/to/appDsyms/
```

US1 以外の Datadog サイトにアップロードするには、`DATADOG_SITE` 環境変数を設定します (例: `datadoghq.eu`)。

{% /tab %}
{% tab label="Fastlane" %}

1. プロジェクトに [`fastlane-plugin-datadog`][6] を追加します。

   ```sh
   fastlane add_plugin datadog
   ```

2. シンボルをアップロードするように Fastlane を設定します。

   ```ruby
   # download_dsyms action feeds dsym_paths automatically
   lane :upload_dsym_with_download_dsyms do
     download_dsyms
     upload_symbols_to_datadog(api_key: "datadog-api-key")
   end
   ```

{% /tab %}
{% tab label="GitHub Actions" %}

GitHub Action ジョブで [Datadog Upload dSYMs GitHub Action][7] を使用します。

```yaml
- name: Upload dSYMs to Datadog
  uses: DataDog/upload-dsyms-github-action@v1
  with:
    api_key: ${{ secrets.DATADOG_API_KEY }}
    site: datadoghq.com
    dsym_paths: |
      path/to/dsyms/folder
      path/to/zip/dsyms.zip
```

{% /tab %}
{% /tabs %}

`.dSYM` ファイルは非圧縮時に 1 ファイルあたり最大 2 GB、zip 形式のアップロードでは最大 800 MB に制限され、シミュレーター上でのクラッシュにはシンボルを利用できません。これらの制限やその他のオプションについては、[iOS Crash Reporting and Error Tracking][1] を参照します。

[1]: /ja/error_tracking/frontend/mobile/ios/
[2]: https://github.com/DataDog/dd-sdk-ios/blob/master/DatadogRUM/Sources/RUMMonitorProtocol.swift
[3]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[4]: https://appstoreconnect.apple.com/
[5]: https://www.npmjs.com/package/@datadog/datadog-ci
[6]: https://github.com/DataDog/datadog-fastlane-plugin
[7]: https://github.com/marketplace/actions/datadog-upload-dsyms
