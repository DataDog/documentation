---
description: 1 つ以上の属性を公式のログメッセージとして定義する
further_reading:
- link: /logs/log_configuration/pipelines
  tag: ドキュメント
  text: Datadog Pipelines の検出
- link: /logs/explorer/
  tag: ドキュメント
  text: ログの調査方法
processor_type: message-remapper
title: Log Message Remapper
---
## 概要 {#overview}

`message` は Datadog の重要な属性です。その値は、Log Explorer の {{< ui >}}Content{{< /ui >}} 列に表示され、ログのコンテキストを提供します。検索バーを使用して、ログメッセージによってログを探すことができます。

ログメッセージリマッパープロセッサーを使用して、1 つ以上の属性を公式のログメッセージとして定義します。属性が存在しない場合や代替が利用可能な場合に備えて、2 つ以上の属性を定義します。たとえば、定義されたメッセージ属性が `attribute1`、`attribute2`、`attribute3` であり、`attribute1` が存在しない場合は、`attribute2` が使用されます。同様に、`attribute2` が存在しない場合は、`attribute3` が使用されます。

メッセージ属性を定義するには、まず [string builder processor](#string-builder-processor) を使用して、使用する各属性に対して新しい文字列属性を作成します。次に、ログメッセージリマッパーを使用して、文字列属性をメッセージとしてリマップします。

**注**: パイプライン内の特定のログに複数のログメッセージリマッパープロセッサーが適用された場合、パイプラインの順序で最初のプロセッサーのみが考慮されます。

## ユースケース{#use-cases}

Message Remapper は、ログイベントの公式メッセージを変更するために使用されます。たとえば、Okta ログの場合、メッセージリマッパーを使用して `displayMessage` をログの公式メッセージとしてマッピングします。


## API {#api}

次のログメッセージリマッパー JSON ペイロードで [Datadog Log Pipeline API エンドポイント][1] を使用します。

```json
{
  "type": "message-remapper",
  "name": "Define <SOURCE_ATTRIBUTE> as the official message of the log",
  "is_enabled": true,
  "sources": ["msg"]
}
```

| パラメーター    | 型             | 必須 | 説明                                           |
|--------------|------------------|----------|-------------------------------------------------------|
| `type`       | 文字列           | はい      | プロセッサーのタイプ。                               |
| `name`       | 文字列           | いいえ       | プロセッサーの名前。                               |
| `is_enabled` | Boolean          | いいえ       | プロセッサーが有効になっているかどうか。デフォルト: `false`。 |
| `sources`    | 文字列の配列 | はい      | ソース属性の配列。デフォルト: `msg`。           |

[1]: /ja/api/v1/logs-pipelines/

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}