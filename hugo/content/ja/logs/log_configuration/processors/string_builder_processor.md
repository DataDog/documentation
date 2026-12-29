---
description: 提供されたテンプレートの結果を使用した新しい属性の追加
further_reading:
- link: /logs/log_configuration/pipelines
  tag: ドキュメント
  text: Datadog Pipelines の概要
processor_type: string-builder-processor
title: String Builder Processor
---
## 概要 {#overview}

String Builder Processor を使用して、スペースや特殊文字を含まない新しい属性をログに追加し、その値に提供されたテンプレートの結果を設定します。これにより、異なる属性や生の文字列を単一の属性に集約できます。

テンプレートは、生のテキストと `%{attribute_path}` という構文のブロックの両方で定義されます。

**注**: 

* このプロセッサは、ブロック内に値または値の配列を持つ属性のみを受け入れます(以下の UI (ユーザーインターフェース) セクションの例を参照してください)。
* 属性が使用できない場合(オブジェクトまたはオブジェクトの配列の場合)、選択内容に応じて、空の文字列に置き換えられるか、操作全体がスキップされます。
* ターゲット属性が既に存在する場合、テンプレートの結果で上書きされます。
* テンプレートの結果は 1024 文字を超えることはできません。

## ユースケース {#use-cases}
- ユーザーとアクションを含むメッセージを表示します。例えば、String Builder が `Actor %{usr.email} performed an event %{evt.name}` を含む属性を構築する GSuite ログなどです。
- URL を再構築し、外部アプリケーションへの移動を容易にします。


## セットアップ {#setup}

[{{< ui >}}Pipelines{{< /ui >}} ページ][1]で String Builder Processor を定義します: 

{{< img src="logs/log_configuration/processor/stringbuilder_processor.png" alt="String Builder Processor" style="width:80%;">}}

以下のログにテンプレート `Request %{http.method} %{http.url} was answered with response %{http.status_code}` を使用して、結果を返します。例: 


```json
{
  "http": {
    "method": "GET",
    "status_code": 200,
    "url": "https://app.datadoghq.com/users"
  },
  "array_ids": [123, 456, 789],
  "array_users": [
    {"first_name": "John", "last_name": "Doe"},
    {"first_name": "Jack", "last_name": "London"}
  ]
}
```

以下を返します: 

```text
Request GET https://app.datadoghq.com/users was answered with response 200
```

**注**: `http` はオブジェクトであり、ブロック内では使用できません(`%{http}` は失敗します)。一方、`%{http.method}`、`%{http.status_code}`、または `%{http.url}` は対応する値を返します。ブロックは、値の配列、または配列内の特定の属性に対して使用できます。

* 例えば、ブロック `%{array_ids}` を追加すると、以下が返されます: 

   ```text
   123,456,789
   ```

* `%{array_users}` はオブジェクトのリストであるため、何も返しません。しかし、`%{array_users.first_name}` は配列に含まれる `first_name` のリストを返します: 

  ```text
  John,Jack
  ```

## ログの前後状態 {#before-and-after-state-of-logs}

{{% collapse-content title="例: String Builder Processor を使用した読みやすいメッセージの作成" level="h3" %}}

**前:**

```json
{
  "usr": {
    "email": "alice@example.com"
  },
  "evt": {
    "name": "file_deleted"
  },
  "file": {
    "id": "abc123"
  }
}
```

**String Builder Processor**

String Builder Processor を作成して、より読みやすい要約メッセージを生成します。


**処理後:**

```json
{
  "usr": {
    "email": "alice@example.com"
  },
  "evt": {
    "name": "file_deleted"
  },
  "file": {
    "id": "abc123"
  },
  "summary": "Actor alice@example.com performed event file_deleted on file abc123"
}
```

これにより、ユーザー向けの監査メッセージをダッシュボードやワークフローでフィルタリング、検索、表示することが非常に容易になります。

{{% /collapse-content %}}


## API {#api}

以下の String Builder Processor の JSON ペイロードを指定して、[Datadog Log Pipeline API endpoint][2] を使用します。

```json
{
  "type": "string-builder-processor",
  "name": "<PROCESSOR_NAME>",
  "is_enabled": true,
  "template": "<STRING_BUILDER_TEMPLATE>",
  "target": "<TARGET_ATTRIBUTE>",
  "is_replace_missing": true
}
```

| パラメータ            | 型    | 必須 | 説明                                                                                                                                       |
|----------------------|---------|----------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `type`               | 文字列  | はい      | プロセッサのタイプ。                                                                                                                           |
| `name`               | 文字列  | いいえ       | プロセッサの名前。                                                                                                                           |
| `is_enabled`         | ブール値 | いいえ       | プロセッサが有効かどうか。デフォルトは `false` です。                                                                                         |
| `template`           | 文字列  | はい      | 1 つ以上の属性と生のテキストを含む式。                                                                                              |
| `target`             | 文字列  | はい      | テンプレートの結果を含む属性の名前。                                                                              |
| `is_replace_missing` | ブール値 | いいえ       | `true` の場合、`template` の欠落しているすべての属性を空の文字列に置き換えます。`false` の場合、欠落している属性に対する操作をスキップします。デフォルト: `false`。|


## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs/pipelines
[2]: /ja/api/v1/logs-pipelines/