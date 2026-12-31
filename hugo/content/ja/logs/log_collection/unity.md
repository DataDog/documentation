---
description: Unity プロジェクトからログデータを収集します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-unity
  tag: ソースコード
  text: dd-sdk-unity ソースコード
- link: logs/explorer/
  tag: ドキュメント
  text: ログの調査方法を学ぶ
title: Unity ログ収集
---
[Datadog の Unity パッケージ][1] を使用して Unity アプリケーションから Datadog にログを送信し、以下の機能を活用します。

* JSON 形式のログをネイティブに Datadog へ送信します。
* デフォルト属性を使用し、送信する各ログにカスタム属性を追加します。
* 実際のクライアント IP アドレスと User-Agent を記録します。
* 自動一括送信によってネットワークの使用を最適化します。

## セットアップ {#setup}

ログ用の Datadog Unity SDK を初期化するには、[セットアップ][2] を参照してください。

Datadog Unity SDK のセットアップが完了したら、SDK の `DefaultLogger` を使用して Datadog にログを送信できます。

```cs
var logger = DatadogSdk.Instance.DefaultLogger;

logger.Debug("A debug message.");
logger.Info("Some relevant information?");
logger.Warn("An important warning…");
logger.Error("An error was met!");
```

[Forward Unity Logs](Unity ログの転送) オプションを設定すると、Unity の `Debug.Log*` メソッドを使用して Unity に送信されたログが、自動的に `DatadogSdk.Instance.DefaultLogger` に送信されます。

`CreateLogger` メソッドを使用して、異なるサービスや名前を持つ追加のロガーを作成することもできます。

```dart
var loggingOptions = new DatadogLoggingOptions()
{
    Service = "com.example.custom_service",
    Name = "Additional logger",
};
var logger = DatadogSdk.Instance.CreateLogger(loggingOptions);

logger.Info('Info from my additional logger.');
```

## タグの管理 {#manage-tags}

ロガーに設定されたタグは、各ロガーに固有のものです。

### タグの追加 {#add-tags}

`DdLogger.AddTag` メソッドを使用して、特定のロガーによって送信されるすべてのログにタグを追加します。

```cs
// This adds a "build_configuration:debug" tag
logger.AddTag("build_configuration", "debug")
```

### タグの削除 {#remove-tags}

特定のロガーから送信されるすべてのログからタグを削除するには、`DdLogger.RemoveTag` メソッドを使用します。

```cs
// This removes any tag that starts with "build_configuration"
logger.RemoveTag("build_configuration")
```

詳細については、[タグの使用を開始する][3]を参照してください。

## 属性の管理 {#manage-attributes}

ロガーに設定された属性は、各ロガーに固有のものです。

### デフォルト属性 {#default-attributes}

デフォルトでは、ロガーから送信されるすべてのログに以下の属性が追加されます。

* `http.useragent` と、そこから抽出された `device` および `OS` のプロパティ
* `network.client.ip` と、そこから抽出された地理的プロパティ (`country`、`city`)
* `logger.version`、Datadog SDK バージョン
* `logger.thread_name`, (`main`, `background`)
* `version`、`Info.plist` または `application.manifest` から抽出されたクライアントのアプリバージョン
* `environment`、SDK の初期化に使用された環境名

### 属性の追加 {#add-attributes}

特定のロガーから送信されるすべてのログにカスタム属性を追加するには、`DatadogLogger.AddAttribute` メソッドを使用します。

```cs
logger.AddAttribute("user-status", "unregistered")
```

`value` には、[`JsonCovert.SerializeObject`][4] を使用してシリアル化できるほとんどの型を指定できます。

### 属性の削除 {#remove-attributes}

特定のロガーから送信されるすべてのログからカスタム属性を削除するには、`DdLogger.RemoveAttribute` メソッドを使用します。

```cs
// This removes the attribute "user-status" from all logs sent moving forward.
logger.RemoveAttribute("user-status")
```

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/DataDog/unity-package
[2]: /ja/real_user_monitoring/setup/install/?platform=unity
[3]: /ja/getting_started/tagging/
[4]: https://www.newtonsoft.com/json/help/html/m_newtonsoft_json_jsonconvert_serializeobject.htm
[6]: https://pub.dev/packages/logger