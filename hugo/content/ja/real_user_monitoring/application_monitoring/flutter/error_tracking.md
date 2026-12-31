---
aliases:
- /ja/real_user_monitoring/mobile_and_tv_monitoring/flutter/error_tracking
description: Flutter アプリケーションの包括的なクラッシュレポートとエラー追跡を有効にして、プラットフォーム全体の問題を監視および解決します。
title: Flutter のクラッシュレポートとエラー追跡
---
## 概要 {#overview}

クラッシュレポートとエラー追跡を有効にして、Real User Monitoring による包括的なクラッシュレポートとエラーの傾向を取得します。

クラッシュレポートは [{{< ui >}}Error Tracking{{< /ui >}}][1] に表示されます。

## セットアップ {#setup}

Datadog Flutter SDK for RUM をまだセットアップしていない場合は、[アプリ内のセットアップ手順][2] に従うか、[Flutter セットアップドキュメント][3] を参照します。

iOS および Android のネイティブクラッシュレポートを有効にするには、[エラーとクラッシュの追跡][11] を参照します。

アプリケーションが致命的なクラッシュを起こした場合、アプリケーションが再起動すると、Datadog Flutter SDK はクラッシュレポートを Datadog にアップロードします。致命的でないエラーについては、Datadog Flutter SDK がこれらのエラーを他の RUM データと一緒にアップロードします。

## シンボルファイルを Datadog にアップロードする {#upload-symbol-files-to-datadog}

ネイティブ iOS のクラッシュレポートは未加工の形式で収集され、主にメモリアドレスが含まれています。これらのアドレスを読み取り可能なシンボル情報にマッピングするには、アプリケーションのビルドプロセスで生成される .dSYM ファイルを Datadog にアップロードする必要があります。

`--split-debug-info` オプション、`--obfuscate` オプション、またはその両方を設定してビルドしたクラッシュレポートについては、Android Proguard マッピングファイルと、Flutter のビルドプロセスで生成された Dart シンボルファイルをアップロードする必要があります。


[@datadog/datadog-ci][4] コマンドラインツールを使用すると、必要なすべてのファイル (dSYM、Android Proguard マッピングファイル、Dart シンボルファイル) を 1 つのコマンドでアップロードできます。

まず、上記の手順に従って `datadog-ci` ツールをインストールし、プロジェクトのルートに API キーと (必要に応じて) Datadog サイトを含む `datadog-ci.json` ファイルを作成します。

```json
{
  "apiKey": "<YOUR_DATADOG_API_KEY>",
  "datadogSite": "datadoghq.eu"  // Optional if you are using datadoghq.com
}
```

このファイルには API キーが含まれているため、バージョン管理にコミットしないでください。

または、`DATADOG_API_KEY` および `DATADOG_SITE` 環境変数を設定できます。

次に、以下のコマンドを使用して、クラッシュレポートのシンボル化と難読化解除に必要なすべてのファイルをアップロードできます。

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms
```

すべてのオプションについては、`datadog-ci` [Flutter Symbols のドキュメント][6] を参照します。

## 高度な設定 - フレーバーとビルド番号 {#advanced-configuration-flavors-and-build-numbers}

Datadog は `service-name`、`version`、`flavor` の組み合わせを使用して難読化解除に必要なシンボルを特定するため、`datadog-ci` コマンドに渡すパラメータと [DdSdkConfiguration][7] で設定するパラメータ

Flutter でアプリの [フレーバー][8] を使用している場合、フレーバーを自動的に検出できないため、[DdSdkConfiguration.flavor][9] にフレーバー名を設定する必要があります。その後、このフレーバー名を `datadog-ci` コマンドの `--flavor` パラメータに渡すことができます。

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms --flavor my_flavor
```

Datadog SDK は、`pubspec.yaml` で指定されたアプリケーションのバージョン番号を、ビルド番号を含めずに自動的に検出します。アプリケーションのバージョンの一部としてビルド番号を使用しており、ビルドごとにシンボルをアップロードする必要がある場合は、[DdSdkConfiguration.version][10] にバージョンを追加する必要があります。その後、このバージョンを `datadog-ci` コマンドの `--version` パラメータに渡すことができます。

```sh
datadog-ci flutter-symbols upload --service-name <YOUR_SERVICE_NAME> --dart-symbols-location <LOCATION_OF_DART_SYMBOLS> --android-mapping --ios-dsyms --version 1.2.3+22
```

Datadog ではバージョンにタグを使用しますが、そのタグには `+` を使用できないことに注意してください。すべてのツールが自動的に `+` を `-` に置き換えるため、Datadog でバージョンタグを検索できるようになります。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[2]: https://app.datadoghq.com/rum/application/create
[3]: /ja/real_user_monitoring/setup/install/?platform=flutter
[4]: https://www.npmjs.com/package/@datadog/datadog-ci
[6]: https://github.com/DataDog/datadog-ci/tree/master/packages/datadog-ci/src/commands/flutter-symbols
[7]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration-class.html
[8]: https://docs.flutter.dev/deployment/flavors
[9]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/flavor.html
[10]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogConfiguration/version.html
[11]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter