---
code_lang: flutter
code_lang_weight: 40
description: Error Tracking を使用して Flutter のエラーを追跡する方法を学びます。
further_reading:
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: ソースコード
  text: dd-sdk-flutter ソースコード
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: ドキュメント
  text: Error Tracking について学ぶ
title: Flutter のクラッシュレポートと Error Tracking
type: multi-code-lang
---
## 概要 {#overview}

クラッシュレポートと Error Tracking を有効にして、Real User Monitoring で包括的なクラッシュレポートとエラーの傾向を取得します。

クラッシュレポートは [{{< ui >}}Error Tracking{{< /ui >}}][1] に表示されます。

## セットアップ {#setup}

Datadog Flutter SDK をまだセットアップしていない場合は、[アプリ内のセットアップ手順][2]に従うか、[Flutter セットアップドキュメント][3]を参照します。

### Dart のエラー追跡の追加 {#add-dart-error-tracking}

`DatadogSdk.runApp` を使用している場合、Datadog Flutter SDK はキャッチされなかった Dart の例外を自動的に追跡して報告します。

使用してい**ない** `DatadogSdk.runApp` については、Datadog を初期化する前に、次のコードで Dart のエラー追跡を手動で設定する必要があります。

```dart
final originalOnError = FlutterError.onError;
FlutterError.onError = (details) {
  DatadogSdk.instance.rum?.handleFlutterError(details);
  originalOnError?.call(details);
};
final platformOriginalOnError = PlatformDispatcher.instance.onError;
PlatformDispatcher.instance.onError = (e, st) {
  DatadogSdk.instance.rum?.addErrorInfo(
    e.toString(),
    RumErrorSource.source,
    stackTrace: st,
  );
  return platformOriginalOnError?.call(e, st) ?? false;
};
```

### ネイティブクラッシュレポートの追加 {#add-native-crash-reporting}

初期化スニペットを更新し、`nativeCrashReportEnabled` を `true` に設定して、iOS と Android のネイティブクラッシュレポートを有効にします。

例: 

```dart
final configuration = DatadogConfiguration(
  clientToken: '<DD_CLIENT_TOKEN>'
  env: '<DD_ENV>'
  site: DatadogSite.us1,
  nativeCrashReportEnabled: true, // Set this flag
  loggingConfiguration: DatadogLoggingConfiguration(),
  rumConfiguration: DatadogRumConfiguration(
    applicationId: '<DD_APP_ID>',
  ),
);
```

アプリケーションで致命的なクラッシュが発生した場合、Datadog Flutter SDK はアプリケーションが再起動した*後*にクラッシュレポートを Datadog にアップロードします。致命的ではないエラーの場合、Datadog Flutter SDK はこれらのエラーを他の RUM データと一緒にアップロードします。

## 難読化を解除したスタックトレースの取得 {#get-deobfuscated-stack-traces}

マッピングファイルはスタックトレースの難読化を解除するために使用され、エラーのデバッグに役立ちます。生成された一意のビルド ID を使用して、Datadog はスタックトレースを対応するマッピングファイルと自動的に照合します。マッピングファイルがいつアップロードされたか(プリプロダクションビルド時かプロダクションビルド時か)に関係なく、Datadog で報告されたクラッシュやエラーを確認する際に、効率的な QA プロセスに必要な情報を利用できます。

Flutter アプリケーションの場合、スタックトレースとソースマップの照合は、それらの `service`、`version`、`variant`、および `architecture` フィールドに依存します。

### Datadog へのシンボルファイルのアップロード {#upload-symbol-files-to-datadog}

ネイティブ iOS のクラッシュレポートは生の形式で収集され、主にメモリアドレスが含まれています。これらのアドレスを読み取り可能なシンボル情報にマッピングするには、アプリケーションのビルドプロセスで生成される .dSYM ファイルを Datadog にアップロードする必要があります。

`--split-debug-info` オプションまたは `--obfuscate` オプション、あるいはその両方を設定してビルドされた Flutter の iOS および Android アプリケーションから送信されるクラッシュレポートやエラーも、生の形式または難読化された形式になっています。これらのアプリケーションでは、Android Proguard マッピングファイルと、Flutter のビルドプロセスで生成された Dart シンボルファイルをアップロードする必要があります。

Flutter Web アプリケーションから送信されるエラーには、マッピングされていない JavaScript のファイル名と行番号が含まれており、これらを Dart のファイル名と行番号にマッピングする必要があります。これらのアプリケーションでは、Flutter のビルドプロセスで生成された JavaScript ソースマップをアップロードする必要があります。

[@datadog/datadog-ci][4] コマンドラインツールを使用すると、必要なすべてのファイル(dSYM ファイル、Android Proguard マッピングファイル、Dart シンボルファイル)を 1 つのコマンドでアップロードできます。

まず、上記の手順に従って `datadog-ci` ツールをインストールし、プロジェクトのルートに `datadog-ci.json` ファイルを作成して、API キーと(オプションで) Datadog サイトを記述します。

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

このファイルには API キーが含まれているため、バージョン管理システムにはコミットしないでください。

または、`DATADOG_API_KEY` および `DATADOG_SITE` 環境変数を設定することもできます。

その後、次のコマンドを使用して、クラッシュレポートのシンボル化と難読化解除に必要なすべてのファイルをアップロードできます。

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms
```

**注**: バージョンが変更されていない場合、ソースマップを再アップロードしても既存のものは上書きされません。

オプションの全リストについては、`datadog-ci` [Flutter シンボルに関するドキュメント][5]を参照してください。

### アップロードされたシンボルファイルの一覧 {#list-uploaded-symbol-files}

アップロードされたすべてのシンボルを表示するには、[RUM Debug Symbols](RUM デバッグシンボル)[10] ページを参照してください。

## 制限 {#limitations}

マッピングファイルはそれぞれ **800 MB** まで、dSYM ファイルはそれぞれ非圧縮で **2 GB** までに制限され、zip 形式でアップロードするファイルは最大 **800 MB** です。

## 実装のテスト {#test-your-implementation}

Flutter のクラッシュレポートと Error Tracking の設定を検証するには、アプリケーションでエラーを発生させ、そのエラーが Datadog に表示されることを確認します。

1. シミュレーター、エミュレーター、または実機でアプリケーションを実行します。iOS で実行している場合は、デバッガーが接続されていないことを確認してください。そうでない場合、Datadog SDK がクラッシュをキャプチャする前に、Xcode がクラッシュをキャプチャします。
2. エラーを発生させるか、クラッシュを引き起こすコードを実行します。例: 

   ```dart
   void throwError() {
    throw Exception("My Exception")
   }
   ```

3. クラッシュに至らない難読化されたエラーレポートについては、[{{< ui >}}Error Tracking{{< /ui >}}][8]でシンボル化と難読化解除を確認できます。
4. クラッシュの場合は、クラッシュ後にアプリケーションを再起動し、Flutter SDK がクラッシュレポートを [{{< ui >}}Error Tracking{{< /ui >}}][8] にアップロードするまで待ちます。

### フレーバーとビルド番号 {#flavors-and-build-numbers}

Datadog は、`service-name`、`version`、および `flavor` の組み合わせを使用して、難読化の解除に適したシンボルを特定します。クラッシュレポートに完全な情報を含めるには、`datadog-ci` コマンドに渡すパラメータと、[DatadogConfiguration][6] で設定するパラメータが完全に一致する必要があります。

Flutter でアプリの [flavors][7] を使用している場合は、Datadog がフレーバーを自動検出できないため、[DatadogConfiguration.flavor][8] でフレーバー名を設定する必要があります。その後、これを `datadog-ci` コマンドの `--flavor` パラメータに渡せます: 

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms --flavor my_flavor
```

Datadog SDK は、`pubspec.yaml` で指定されたアプリケーションのバージョン番号を、ビルド番号を含めずに自動的に検出します。アプリケーションのバージョンにビルド番号を含めており、ビルドごとにシンボルをアップロードする必要がある場合は、[DatadogConfiguration.version][9] にバージョンを追加する必要があります。その後、これを `datadog-ci` コマンドの `--version` パラメータに渡せます: 

```sh
datadog-ci flutter-symbols upload --service-name <your_service_name> --dart-symbols-location <location_of_dart_symbols> --android-mapping --ios-dsyms --version 1.2.3+22
```

**注**: Datadog はバージョンにタグを使用しますが、タグでは `+` を使用できません。すべてのツールは、Datadog でバージョンタグを検索できるように、`+` を `-` に自動的に置き換えます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: https://docs.datadoghq.com/ja/real_user_monitoring/setup/install/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[5]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[6]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[7]: https://docs.flutter.dev/deployment/flavors
[8]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/flavor.html
[9]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/version.html
[10]: https://app.datadoghq.com/source-code/setup/rum