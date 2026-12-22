---
description: Flutter プロジェクトからログデータを収集します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: ソースコード
  text: dd-sdk-flutter ソースコード
- link: logs/explorer/
  tag: ドキュメント
  text: ログの調査方法を学ぶ
title: Flutter ログ収集
---
[Datadog の Flutter プラグイン][1]を使用して Flutter アプリケーションから Datadog にログを送信し、以下の機能を活用します: 

* ネイティブに JSON 形式でログを Datadog に送信します。
* デフォルト属性を使用し、送信する各ログにカスタム属性を追加します。
* 実際のクライアント IP (Internet Protocol) アドレスと User-Agent を記録します。
* 自動一括送信により、ネットワーク使用量を最適化します。

## セットアップ {#setup}

ログ用の Datadog Flutter SDK を初期化するには、[セットアップ][2]を参照します。

`LoggingConfiguration` パラメータを使用して Datadog Flutter SDK を初期化したら、`DatadogLogger` を作成して Datadog にログを送信できます。

```dart
final logConfiguration = DatadogLoggerConfiguration(
  remoteLogThreshold: LogLevel.debug,
  networkInfoEnabled: true,
);
final logger = DatadogSdk.instance.logs?.createLogger(logConfiguration);

logger?.debug("A debug message.");
logger?.info("Some relevant information?");
logger?.warn("An important warning…");
logger?.error("An error was met!");
```

`createLogger` メソッドを使用して、異なるサービスや名前を持つ追加のロガーを作成することもできます: 

```dart
final myLogger = DatadogSdk.instance.logs?.createLogger(
  DatadogLoggerConfiguration(
    service: 'com.example.custom_service',
    name: 'Additional logger'
  )
);

myLogger?.info('Info from my additional logger.');
```

利用可能なログオプションの詳細については、[DatadogLoggerConfiguration クラスのドキュメント][3]を参照します。

## タグの管理 {#manage-tags}

ロガーに設定されたタグは、各ロガーに固有のものです。

### タグの追加 {#add-tags}

`DatadogLogger.addTag` メソッドを使用して、特定のロガーから送信されるすべてのログにタグを追加します: 

```dart
// This adds a "build_configuration:debug" tag
logger.addTag("build_configuration", "debug")
```

### タグの削除 {#remove-tags}

特定のロガーから送信されるすべてのログからタグを削除するには、`DatadogLogger.removeTag` メソッドを使用します: 

```dart
// This removes any tag that starts with "build_configuration"
logger.removeTag("build_configuration")
```

詳細については、[Getting Started with Tags][4]を参照します。

## 属性の管理 {#manage-attributes}

ロガーに設定された属性は、各ロガーに固有のものです。

### デフォルト属性 {#default-attributes}

デフォルトでは、ロガーから送信されるすべてのログに以下の属性が追加されます。

* `http.useragent` と、そこから抽出された `device` および `OS` プロパティ
* `network.client.ip` と、そこから抽出された地理的プロパティ (`country`、`city`)
* `logger.version`、Datadog SDK のバージョン
* `logger.thread_name`, (`main`, `background`)
* `version`、`Info.plist` または `application.manifest` から抽出されたクライアントのアプリバージョン
* `environment`、SDK の初期化に使用された環境名

### 属性の追加 {#add-attributes}

特定のロガーから送信されるすべてのログにカスタム属性を追加するには、`DatadogLogger.addAttribute` メソッドを使用します: 

```dart
logger.addAttribute("user-status", "unregistered")
```

`value` には、[`StandardMessageCodec` クラス][5]でサポートされているほとんどの型を使用できます。

### 属性の削除 {#remove-attributes}

特定のロガーから送信されるすべてのログからカスタム属性を削除するには、`DatadogLogger.removeAttribute` メソッドを使用します: 

```dart
// This removes the attribute "user-status" from all logs sent moving forward.
logger.removeAttribute("user-status")
```

## ログ出力のカスタマイズ {#customizing-log-output}

デフォルトでは、デバッグビルドの場合、複数の `DatadogLogger` がすべてのログを次の形式で Flutter コンソールに出力します: 

```
[{level}] message
```

`DatadogLoggerConfiguration.customConsoleLogFunction` を設定することで、これをカスタマイズできます。特定のレベル未満のログを除外するには、これを `simpleConsolePrintForLevel` に設定します: 

```dart
final config = DatadogLoggerConfiguration(
  // Other configuration options...
  customConsoleLogFunction: simpleConsolePrintForLevel(LogLevel.warn),
);
```

カスタム関数を指定すると、Datadog のログを [logger][6] などの他のログパッケージに転送することもできます: 

```dart
var Logger logger;
void customDatadogLog(LogLevel level,
  String message,
  String? errorMessage,
  String? errorKind,
  StackTrace? stackTrace,
  Map<String, Object?> attributes,) {
    // Assuming you have a Logger and custom level mapping function:
    logger.log(mapLogLevels(level), message, error: errorKind, stackTrace: stackTrace);
}

final datadogLogger = DatadogSdk.instance.logs?.createLogger(
  DatadogLoggerConfiguration(
    // Other configuration options...
    customConsoleLogFunction: simpleConsolePrintForLevel(LogLevel.warn),
  );
);
```

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://pub.dev/packages/datadog_flutter_plugin
[2]: /ja/real_user_monitoring/setup/install/?platform=flutter
[3]: https://pub.dev/documentation/datadog_flutter_plugin/latest/datadog_flutter_plugin/DatadogLoggerConfiguration-class.html
[4]: /ja/getting_started/tagging/
[5]: https://api.flutter.dev/flutter/services/StandardMessageCodec-class.html
[6]: https://pub.dev/packages/logger