## エラーの自動報告{% #automated-error-reporting %}

RUM (リアルユーザーモニタリング) を有効にした後、SDK (ソフトウェア開発キット) を `DatadogSdk.runApp` で初期化するか、[SDK の初期化][2] に示すように Flutter のエラーハンドラーを設定すると、キャッチされない Dart のエラーが自動的に報告されます。ネイティブの iOS または Android のコードに起因するクラッシュも報告するには、`DatadogConfiguration` で `nativeCrashReportEnabled` を `true` に設定します。

```dart
final configuration = DatadogConfiguration(
    // ...
    nativeCrashReportEnabled: true,
);
```

## カスタムエラーの追跡{% #track-custom-errors %}

特定のエラーを追跡するには、エラーが発生した際に、メッセージ、ソース、例外、および追加属性を指定して RUM に通知します。

```dart
DatadogSdk.instance.rum?.addError("This is an error message.");
```

ソースとスタックトレースを含むエラーを報告するには、`addErrorInfo` を使用します。

```dart
DatadogSdk.instance.rum?.addErrorInfo(
    e.toString(),
    RumErrorSource.source,
    stackTrace: st,
);
```

エラーに対して収集される属性については、[収集されるデータ][3] を参照してください。

## 難読化を解除したスタックトレースの取得に向けたデバッグシンボルのアップロード{% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

ネイティブ iOS のクラッシュレポートは未加工の形式で収集され、その内容の大部分はメモリアドレスです。Flutter の iOS および Android アプリケーションを `--split-debug-info` または `--obfuscate` オプションでビルドした場合、クラッシュレポートやエラーも未加工または難読化された状態となり、Flutter Web アプリケーションのエラーは JavaScript ファイルと行番号を参照します。これらを読み取り可能なシンボルにマッピングするには、ビルドによって生成された以下のファイルをアップロードします。

- iOS 用 dSYM ファイル
- Android 用 ProGuard マッピングファイル
- Dart シンボルファイル (`--split-debug-info` でビルドする場合)
- Flutter Web 用 JavaScript ソースマップ

Datadog は、`service`、`version`、`variant`、および `architecture` フィールドを使用して、スタックトレースとシンボルファイルを照合します。

1. [`@datadog/datadog-ci`][4] コマンドラインツールをインストールします。
2. プロジェクトのルートに `datadog-ci.json` ファイルを作成し、API (アプリケーションプログラミングインターフェース) キーと、必要に応じて Datadog サイトを記述します。このファイルには API キーが含まれているため、バージョン管理システムにはコミットしないでください。または、`DATADOG_API_KEY` および `DATADOG_SITE` 環境変数を設定します。

   ```json
   {
     "apiKey": "<YOUR_DATADOG_API_KEY>",
     "datadogSite": "datadoghq.com"
   }
   ```

3. シンボル化および難読化解除に必要なすべてのファイルを 1 つのコマンドでアップロードします:

   ```sh
   datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms
   ```

ファイルの再アップロードを行っても、バージョンが変更されていない場合は既存のファイルは上書きされません。マッピングファイルのサイズ制限は、それぞれ 800 MB です。dSYM ファイルは、非圧縮時はそれぞれ 2 GB、アップロードする ZIP ファイルは最大 800 MB に制限されています。

ビルドフレーバーやビルド番号を含むすべてのオプションについては、`datadog-ci` [Flutter シンボルに関するドキュメント][5] および [Flutter のクラッシュレポートとエラー追跡][1] を参照してください。アップロードされたシンボルを表示するには、[RUM Debug Symbols][6] ページを参照してください。

[1]: /ja/error_tracking/frontend/mobile/flutter/
[2]: /ja/real_user_monitoring/setup/install/?platform=flutter
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[6]: https://app.datadoghq.com/source-code/setup/rum
