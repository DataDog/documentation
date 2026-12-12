---
description: カスタム Vector Remap Language (VRL) スクリプトをイベントに対して実行し、単一のプロセッサで属性やタグを追加、更新、削除
further_reading:
- link: /events/pipelines_and_processors/
  tag: ドキュメント
  text: パイプラインとプロセッサ
- link: https://vector.dev/docs/reference/vrl/
  tag: 外部サイト
  text: Vector Remap Language (VRL) リファレンス
- link: https://vector.dev/docs/reference/vrl/functions/
  tag: 外部サイト
  text: VRL 関数リファレンス
title: VRL プロセッサ
---
{{< callout url="#" btn_hidden="true" header="プレビューへの参加" >}}
Event Management 向けの VRL プロセッサはプレビュー版です。アクセスをリクエストするには、Datadog アカウントチームにお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

VRLプロセッサを使用して、パイプラインを通過する各イベントに対してカスタムの [Vector Remap Language (VRL)][1] スクリプトを実行します。1つのスクリプトで複数の操作を適用できます。例えば、イベントのメッセージやタイトルの書き換え、タグの追加、集計キーの設定、カスタム属性の追加や削除などが可能です。

## VRL プロセッサの作成 {#create-a-vrl-processor}

1. [Event Management Pipelines][2] に移動し、プロセッサを追加するパイプラインを開きます。
1. プロセッサを追加し、プロセッサタイプとして {{< ui >}}VRL Processor{{< /ui >}} を選択します。
1. プロセッサに名前を付けます。名前を空のままにすると、プロセッサは `VRL Processor` として保存されます。
1. VRL スクリプトを入力します。一般的な使用例から始めるには、{{< ui >}}Add Library Function{{< /ui >}} をクリックします。詳細については、[VRL スクリプトの記述](#write-a-vrl-script) セクションを参照してください。

    {{< img src="events/pipelines/vrl_processor_create.png" alt="プロセッサタイプ、名前、VRL スクリプトを含む VRL プロセッサフォーム" style="width:80%;" >}}
1. 必要に応じて、サンプルイベントを使ってスクリプトをテストします。[スクリプトのテスト](#test-the-script)セクションを参照してください。
1. {{< ui >}}Add{{< /ui >}} をクリックします(既存のプロセッサを編集する場合は {{< ui >}}Save{{< /ui >}} をクリックします)。

   スクリプトは、プロセッサを保存する際に検証されます。スクリプトがコンパイルできない場合、ブロックされた関数を呼び出した場合、または更新できないフィールドに書き込もうとした場合は、スクリプトエディタの下に問題の行と列を示すエラーが表示されます。

## VRL スクリプトの記述 {#write-a-vrl-script}

カスタム VRL スクリプトでは、イベントフィールドや属性の読み取り、更新、削除を行うことができます。

プロセッサは、スクリプト全体が正常に実行された場合にのみ、スクリプトによる変更を適用します。正常に実行されなかった場合、プロセッサはスクリプトの更新を一切適用しません。例えば、`!` で呼び出された関数が失敗した場合や、フィールドが受け入れない値をスクリプトが設定した場合に発生します。イベントは破棄されず、このプロセッサによる更新が行われないまま、パイプラインの残りの部分へと進みます。スクリプトで実行できることに関するその他の制限については、[制限](#limitations) セクションを参照してください。

### イベントフィールドへのアクセス{#access-event-fields}

スクリプトは、イベントを `.` のオブジェクトとして認識します。イベントフィールドにアクセスするには、`.` の後にパス(`.title`、`.custom.region`、`.message`、`.tags` など)を指定します。

利用可能なフィールドであれば、どれでも読み取ることができます。更新可能なイベントフィールドのリストについては、[イベントフィールドの更新](#update-event-fields) セクションを参照してください。

### イベントフィールドの更新 {#update-event-fields}

既存のフィールドに新しい値を設定したり、カスタム属性を追加したり、特定のフィールドや属性を削除したりすることで、イベントを更新できます。

次の表に、更新可能なフィールドを一覧表示します。表にないフィールドは更新できません。

各フィールドについて、表には以下が示されています。

- **イベントカテゴリ**: そのフィールドがアラートイベント、変更イベント、またはすべてのイベントのいずれに適用されるか。
- **許可される操作**: そのフィールドへの書き込み、削除、またはその両方が可能かどうか。
- **受け入れ可能な値**: そのフィールドに設定できる型または値。フィールドを更新する際、割り当てる値は、そのフィールドで受け入れ可能な値と一致している必要があります。例えば、`priority` は文字列を受け取るため、`.priority = 1` は許可されません。

| フィールド | イベントカテゴリ | 許可される操作 | 受け入れ可能な値 |
|-------|----------------|--------------------|-----------------|
| `message` | すべて | 書き込み | 文字列 |
| `tags` | すべて | 書き込み | `key:value` 文字列の配列 |
| `title` | すべて | 書き込み | 文字列 |
| `service` | すべて | 書き込み | 文字列 |
| `aggregation_key` | すべて | 書き込み | 文字列 |
| `custom` | アラート | 書き込み、削除 | アラートイベント用のカスタム属性を含むオブジェクト。変更イベントのカスタム属性を作成するには、`change_metadata` を使用します。|
| `status` | アラート | 書き込み | `ok`、`warn`、または`error` |
| `priority` | アラート | 書き込み | `"1"`、`"2"`、`"3"`、`"4"`、または `"5"` (文字列として)|
| `links` | アラート | 書き込み | オブジェクトの配列。各 `category` は `runbook`、`documentation`、`dashboard`、または `resource` である必要があります。|
| `change_metadata` | 変更 | 書き込み、削除 | 変更イベント用のカスタム属性を含むオブジェクト。`custom` を使用して、アラートイベント用のカスタム属性を作成します。|
| `author` | 変更 | 書き込み | オブジェクト。`type` は `system`、`user`、`api`、または `automation` である必要があります。|
| `changed_resource` | 変更 | 書き込み | オブジェクト。`type` は[サポート対象の変更されたリソースタイプ][4]である必要があります。|
| `impacted_resources` | 変更 | 書き込み | オブジェクトの配列。各 `type` は[サポート対象の影響を受けるリソースタイプ][4]である必要があります。|
| `new_value`、`prev_value` | 変更 | 書き込み | オブジェクト |

### フィールドまたは属性の削除 {#delete-fields-or-attributes}

カスタムフィールド、カスタムフィールド内の属性、または配列内の要素を削除できます。

`.custom`および `.change_metadata` は、完全に削除できる唯一のフィールドです。また、`del(.custom.raw_payload)` など、これらのフィールド内の任意の属性を削除することもできます。

他の書き込み可能なフィールドのキーや配列要素は削除できますが、フィールド自体を削除することはできません。例えば、`del(.tags[0])` は最初のタグを削除します。

### スクリプト内のイベントのフィルタリング{#filter-events-in-the-script}

デフォルトでは、スクリプトは[パイプラインフィルタ][3]に一致するすべてのイベントで実行されます。VRL プロセッサには独自のフィルタはありません。

それらのイベントの一部に更新を適用するには、スクリプト内で `if` ブロックなどの VRL 条件を使用します。例: 

```text
if includes(array!(.tags), "env:prod") {
  .priority = "1"
}
```

### 例{#examples}

#### アラートイベントのエンリッチメント {#enrich-an-alert-event}

次のスクリプトは、復旧通知を OK とマークし、本番イベントの優先度を上げ、カスタム属性とサービスタグを追加します。

```text
# Mark recovery notifications as OK and raise the priority for production events
if contains(string(.message) ?? "", "recovered") {
  .status = "ok"
}
if includes(array!(.tags), "env:prod") {
  .priority = "1"
}

# Add a custom attribute and a tag based on the service
.custom.team = "payments"
if exists(.service) {
  .tags = push(array!(.tags), "owner_service:" + to_string!(.service))
}
```

#### JSON メッセージの解析とカスタム属性への格納 {#parse-a-json-message-into-custom-attributes}

次のスクリプトは、JSON(JavaScript Object Notation) メッセージを解析してカスタム属性に格納します。メッセージが有効な JSON でない場合、スクリプトは失敗せず、更新も行いません: 

```text
if is_string(.message) {
  parsed = parse_json(string!(.message)) ?? null
  if is_object(parsed) {
    .custom.payload = object!(parsed)
  }
}
```

#### 変更イベントへのコンテキストの追加{#add-context-to-a-change-event}

次のスクリプトは、変更イベントにカスタム属性を追加し、そのタイトルにプレフィックスを追加します。

```text
.change_metadata.reviewed_by = "release-bot"
.title = "[Deploy] " + string!(.title)
```

## スクリプトのテスト{#test-the-script}

プロセッサを保存する前に、スクリプトがサンプルイベントに対してどのような動作をするかをプレビューできます。このテストでは、プロセッサを保存する場合と同じ方法でスクリプトを検証します。

<div class="alert alert-warning">検証に合格したスクリプトでも、パイプラインで実行されると失敗する可能性があります。例えば、フィールドで許容される値に一致しない値を設定する場合などです。具体的には、 <code>.priority = 1</code>このような場合、プロセッサはスクリプトの更新を一切適用しません。</div>

スクリプトをテストするには: 

1. [{{< ui >}}Input{{< /ui >}}] ペインにサンプルイベントを JSON として貼り付けます。サンプルアラートイベントから開始するには、Tab キーを押します。

    イベントのサイドパネルにある [{{< ui >}}Event Attributes{{< /ui >}}] タブの JSON オブジェクトも使用できます。詳細については、[エクスプローラーの操作][5]を参照してください。スクリプトで `message` または `tags` を使用する場合は、JSON のトップレベルにそれらのフィールドを追加します。サイドパネルの JSON には、それらのフィールドは含まれていません。

1. [{{< ui >}}Run{{< /ui >}}] をクリックします。
1. [{{< ui >}}Output{{< /ui >}}] ペインで変換されたイベントを確認します。`log` などのログ記録関数からのメッセージは、[{{< ui >}}Console{{< /ui >}}] タブに表示されます。検証時やサンプルイベントでスクリプトを実行した際のエラーは、[{{< ui >}}Errors{{< /ui >}}] タブとスクリプトエディターに表示されます。

{{< img src="events/pipelines/vrl_processor_test_sample.png" alt="サンプルアラートイベントに対する VRL(Vector Remap Language) スクリプトのテスト。変換されたイベントは [Output](出力) タブに表示" style="width:80%;" >}}

## 制限事項{#limitations}

VRL プロセッサのスクリプトには、次の制限があります: 

- スクリプトの上限は 10,000 バイトです。ASCII(American Standard Code for Information Interchange) のみを使用したスクリプトでは、約 10,000 文字に相当します。ASCII 以外の文字は 1 文字あたり 1 バイトを超えるため、最大文字数が減ります。
- 失敗する可能性のある関数は、`!` (`parse_json!` など)、`??`、`result, err = ...` などを使用してエラーを処理する必要があります。エラーが処理されていないスクリプトはコンパイルされません。
- 次の関数は使用できません: `dns_lookup`、`encode_proto`、`get_env_var`、`get_hostname`、`get_secret`、`http_request`、`parse_proto`、`remove_secret`、`reverse_dns`、`set_secret`、`set_semantic_meaning`、`validate_json_schema`。
- 別のイベントカテゴリに属するフィールドは、スクリプトからは使用できません。例えば、`.status` は変更イベントでは使用できません。これらのフィールドへの書き込みはスキップされ、スクリプトの残りの部分は引き続き適用されます。
- `%` パスで書き込まれたメタデータはイベントに保存されません。
- タイムスタンプ値はイベントに保存できません。例えば、`.custom.processed_at = now()` は実行時エラーを引き起こすため、このプロセッサによる変更は一切適用されません。まず、タイムスタンプを文字列に変換します (例: `format_timestamp!(now(), "%+")`)。
- 19 レベルを超えてネストされた結果は適用されません。
- 名前がアンダースコア (`_`) で始まる属性は Datadog 用に予約されており、スクリプトでは使用できません。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://vector.dev/docs/reference/vrl/
[2]: https://app.datadoghq.com/event/settings/pipelines
[3]: /ja/events/pipelines_and_processors/#create-a-pipeline
[4]: /ja/api/latest/events/post-an-event/
[5]: /ja/events/explorer/navigate/