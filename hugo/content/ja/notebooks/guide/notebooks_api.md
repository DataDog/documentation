---
description: ノートブックを Markdown ドキュメントとして作成、読み取り、編集するか、個々のセクション、タスク、ウィジェットを更新します。
title: API を通じたノートブックの操作
---
{{< callout url="/help/" header="false" btn_hidden="true" >}}
Notebooks v2 API は Preview 段階であり、変更される可能性があります。フィードバックについては、[Datadog support](/help/) にご連絡ください。
{{< /callout >}}

Notebooks v2 API を使用して、スクリプト、インテグレーション、エージェントからノートブックを作成および管理します。ノートブック全体を Markdown として読み書きしたり、正確なテキスト編集を行ったり、ID を指定してセクション、タスク、またはウィジェットを操作したりできます。

v1 API と v2 API は同じノートブックに対して動作します。既存の v1 クライアントは、引き続き [v1 API][1] を使用できます。エンドポイントのスキーマ、権限、レスポンスコードについては、[Notebooks API リファレンス][1] を参照してください。コンテンツの構文については、[Notebooks Flavored Markdown][2]を参照してください。

## 表示形式の選択 {#choose-a-representation}

同じリソース URL を異なる HTTP ヘッダーで使用します: 

| ヘッダー | 目的 |
| --- | --- |
| `Accept: text/markdown` | 先頭にタイトルを示す H1 があり、その他のメタデータが YAML フロントマターに含まれるドキュメントを読み取ります。|
| `Accept: application/vnd.api+json` | 属性、リレーションシップ、ID を持つ JSON:API リソースを読み取ります。|
| `Content-Type: text/markdown` | Markdown ドキュメントまたはコンテンツフラグメントを書き込みます。|
| `Content-Type: application/json` | JSON リソースまたはコンテンツ操作リクエストを書き込みます。|

リクエスト形式とレスポンス形式は独立しています。例えば、JSON を送信し、Markdown 形式のレスポンスを要求します。リソースリクエストは`application/vnd.api+json`も受け付けますが、JSONコンテンツ操作には`application/json`が必須です。JSON レスポンスとすべてのエラーには `application/vnd.api+json` が使用され、Markdown リクエストのエラーも含まれます。

`Accept` がない場合、レスポンスはデフォルトで JSON:API になります。サポートされていないレスポンス形式の場合は`406`が返され、リクエストの`Content-Type`がサポートされていないか欠落している場合は`415`が返されます。

## ノートブックの作成と読み取り {#create-and-read-a-notebook}

この例では、API キーとアプリケーションキーを使用します。環境変数に `DD_API_KEY` と `DD_APP_KEY` を設定します。アプリケーションキーには、読み取り用の `notebooks_read` と書き込み用の `notebooks_write` に加え、ノートブックへのアクセス権が必要です。その他の認証オプションについては、[Authentication][3] を参照してください。

`notebook.md` を作成します: 

```markdown
---
tags:
  - "service:checkout"
time:
  live_span: 1h
---

# Checkout latency investigation

## Findings

Latency increased after the deploy.

## Next steps

- [ ] Check database connection wait time
```

ドキュメントを API に送信します: 

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: text/markdown' \
  --header 'Accept: application/vnd.api+json' \
  --data-binary @notebook.md
```

作成に成功すると `201`、完全なノートブック、および `Location` ヘッダーが返されます。JSONレスポンスから `data.id` を保存します。以降の例では、`<NOTEBOOK_ID>` をその ID に置き換えます。

ノートブックを Markdown として読み取ります: 

```shell
curl 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Accept: text/markdown'
```

### タイトルとメタデータ {#titles-and-metadata}

ドキュメント全体の Markdown レスポンスは、任意のフロントマターで始まり、その後にノートブックのタイトルを含む H1 が続きます。JSON `attributes.markdown` にも同じ H1 が含まれ、`attributes.title` は保存された同じタイトルを表します。タイトルの H1 はノートブック本文のセクションではありません。

ドキュメント全体を書き込む際は、先頭の H1 をタイトルとして使用します。後続の見出しは、タイトルと重複していても本文に残ります。フラグメントの追加およびセクションの置換では、すべての見出しが本文コンテンツとして保持されます。

作成時には、H1 のタイトル、明示的な JSON `title`、または空白でない先頭の H1 がない場合は空白でないフロントマターの `title` が必要です。空白の H1 と空白のフロントマターのタイトルは、存在しないものとみなされます。タイトルが提供されない更新では、既存のタイトルが保持されます。明示的な JSON `title: ""` は、意図的にそのタイトルを消去します。

JSON リクエストに `title` とドキュメントのタイトルの両方を指定する場合、作成時には両者が一致している必要があります。更新時に、一方だけが保存されているタイトルと一致する場合、もう一方の値が優先されます。両方が異なる値に変更された場合、リクエストは `422` を返します。この比較は、古い書き込みに対する保護を提供するものではありません。

コンテンツを置き換えずにメタデータを更新するには、JSON で `PATCH /api/v2/notebooks/<NOTEBOOK_ID>` を使用します: 

```json
{
  "data": {
    "type": "notebooks",
    "id": "<NOTEBOOK_ID>",
    "attributes": {
      "tags": ["service:checkout", "team:payments"]
    }
  }
}
```

省略された属性は変更されません。ドキュメント全体の Markdown PATCH は、本文を置き換え、指定されたフロントマターのメタデータを適用します。読み取り専用のフロントマターは無視され、不明な書き込み可能フィールドは拒否されます。JSON リソースの書き込みでは、メタデータを属性として指定します。本文のみを扱うクライアントでは、以下のコンテンツ操作を使用します。

## コンテンツ操作の選択 {#choose-a-content-operation}

ドキュメントの変更を `POST /api/v2/notebooks/<NOTEBOOK_ID>/content` に送信します: 

| 操作 | 用途 | JSON `data` |
| --- | --- | --- |
| `append` | ノートブックまたはセクションの末尾に、その子孫の後にコンテンツを追加します。| `{"markdown":"More notes."}` |
| `replace` | ドキュメント全体またはセクションのサブツリーを置き換えます。| `{"markdown":"## Findings\n\nUpdated notes."}` |
| `edit` | 既存のテキストを正確に置換します（オプションでセクション内を指定可能）。| `{"old_text":"before","new_text":"after"}` |
| `remove` | 本文をクリアするか、セクションサブツリーを削除します。| `data` を省略します。|

JSONリクエストには `operations` 配列が含まれます。追加、置換、削除のいずれかの操作を 1 つ、または 1～100 件の編集を順序付けたバッチを指定します。バッチの混在や、編集以外の複数の操作は拒否されます。各操作には独自のセクションスコープを設定できます。

成功したコンテンツリクエストでは、セクションを対象とするリクエスト、削除、何も変更しない操作を含め、いずれの場合も`200`と処理後のノートブック全体が返されます。そのレスポンスを書き込みの結果として使用してください。タスクおよびウィジェットの更新では、代わりに更新されたタスクまたはウィジェットが返されます。

ドキュメント全体の置換と編集にはタイトルの H1 が含まれるため、変更するとノートブックの名前が変わる可能性があります。追加操作およびセクションスコープの操作では、タイトルは保持されます。コンテンツ操作では、その他のノートブックメタデータは変更されません。

### コンテンツの追加{#append-content}

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>/content' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: application/json' \
  --header 'Accept: text/markdown' \
  --data '{"operations":[{"op":"append","data":{"markdown":"## Update\n\nThe rollback reduced latency."}}]}'
```

単一の操作で Markdown を使用することもできます。明示的な `op` クエリパラメータを設定し、フラグメントを本文として送信します。

```shell
curl --request POST 'https://api.{{< region-param key="dd_site" >}}/api/v2/notebooks/<NOTEBOOK_ID>/content?op=append' \
  --header "DD-API-KEY: ${DD_API_KEY}" \
  --header "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  --header 'Content-Type: text/markdown' \
  --header 'Accept: text/markdown' \
  --data-binary @update.md
```

JSON リクエストでは、操作フィールドを本文に含めます。Markdown リクエストでは、操作フィールドをクエリに含めます。JSON 操作と操作関連のクエリパラメータを組み合わせると、値が一致する場合でも `400` が返されます。クエリ値を URL エンコードし、各パラメータを 1 回ずつ指定します。

### テキストを正確に編集{#make-exact-text-edits}

既存の段落の一部を変更する場合は、編集を使用します: 

```json
{
  "operations": [
    {
      "op": "edit",
      "data": {
        "old_text": "Latency increased after the deploy.",
        "new_text": "Latency returned to normal after the rollback.",
        "expected_match_count": 1
      }
    }
  ]
}
```

一致判定はリテラルであり、大文字と小文字を区別し、重複しません。空白や Unicode の正規化、正規表現の解釈は行われません。`old_text`は空であってはなりません。空の`new_text`は一致する箇所を削除します。`expected_match_count`のデフォルトは`1`であり、正の整数である必要があります。一致件数が期待値と等しい場合にのみ、すべての一致箇所が置換されます。

バッチ処理では、後の編集は前の編集の結果を参照します。バッチはアトミックです。編集や最終検証が失敗した場合、変更は一切保存されません。ドキュメントサイズや処理の制限により、100 件未満の編集であっても `413` でバッチが拒否されることがあります。並列リクエストでは、1 つのバッチと同じ順序や原子性は保証されません。

オプションのリクエスト全体の`reasoning: {"explanation":"Correct the confirmed recovery time."}`は、その説明をドキュメントに追加することなく、コンテンツが変更された理由を記録します。説明には Markdown を使用でき、文字数の上限は 1,000 文字です。`operations` と併せて指定します。Markdown リクエストには理由を含めません。

### セクション内での作業 {#work-within-a-section}

セクション ID を確認するには、`GET /api/v2/notebooks/<NOTEBOOK_ID>/sections` を JSON として読み取ります。1 つのセクションを読み取るには、`/sections/<SECTION_ID>` を取得します。ID はドキュメントノードを識別し、見出しのテキストが変更されても変わりません。

セクションを置き換えるには、返された ID を使用します: 

```json
{
  "operations": [
    {
      "op": "replace",
      "scope": {"type": "notebook_sections", "id": "<SECTION_ID>"},
      "data": {"markdown": "## Findings\n\nThe rollback restored normal latency."}
    }
  ]
}
```

空でないセクションの置換内容は、見出しで始まる必要があります。最初の見出しは、選択したセクションの ID を保持します。空または空白のみの置換を行うと、そのセクションは削除されます。見出しレベルを変更すると周囲の階層が再構築される可能性があるため、レスポンスにはノートブック全体が含まれます。

編集時に同じ `scope` を使用すると、マッチングと一致数をそのセクションに制限できます。利用できないスコープを指定するとエラーが返され、サーバーはリクエストをドキュメント全体に広げません。Markdown リクエストの場合は、`scope[type]=notebook_sections` と `scope[id]=<SECTION_ID>` の両方を URL エンコードされたクエリパラメータとして指定します。

スコープを省略すると、ドキュメント全体が対象となります。明示的な `notebooks` スコープは、その ID がノートブックの URL と一致する場合、スコープを省略するのと同等です。

## タスクとウィジェットの読み取りおよび更新 {#read-and-update-tasks-and-widgets}

タスクの状態とウィジェットの定義には、構造化リソースを使用します。

| リソース | 読み取り | 更新 |
| --- | --- | --- |
| セクション | `GET /sections` または `/sections/<SECTION_ID>` | スコープ付きコンテンツ操作を使用します。|
| タスク | `GET /tasks` または `/tasks/<TASK_ID>` | `PATCH /tasks/<TASK_ID>`（`text`、`checked`、またはその両方を使用）。|
| ウィジェット| `GET /widgets`または`/widgets/<WIDGET_ID>` | `PATCH /widgets/<WIDGET_ID>`（`definition`、`graph_size`、`time`、または`split_by`を使用）。|

パスは`/api/v2/notebooks/<NOTEBOOK_ID>`からの相対パスです。リソースのPATCHリクエストでは、一致するID、リソースタイプ（`notebook_tasks`または`notebook_widgets`）、および`attributes`を含むJSON:API `data`オブジェクトを使用します。

ウィジェットの定義には、[ダッシュボードウィジェットスキーマ][4]を使用します。指定された `definition` は定義全体を置き換えます。保持すべきフィールドはそのままにします。ウィジェットのタイトルは `definition.title` に含めます。グラフを変更する場合は、シリアル化された Markdown フェンスを編集するのではなく、構造化ウィジェットエンドポイントを使用します。

JSON ノートブックの GET に `?include=sections,tasks,widgets` を追加すると、関連リソースを 1 回のレスポンスで取得できます。セクションの Markdown を取得するには、`fields[notebook_sections]` で明示的に指定する必要があります。フィールド選択については API リファレンスを参照します。Markdown レスポンスは `include` を無視します。セクションリストおよびタスクリストの Markdown はレポートであり、ラウンドトリップの変更形式ではありません。スタンドアロンのウィジェットリソースは JSON を使用します。

## 競合と書き込み結果が不明な場合への対処 {#handle-conflicts-and-uncertain-writes}

ガード付き編集では、最新の永続化されたドキュメントに対してコンテンツの完全一致を検証します。一致数の不一致、セクションの欠落、または永続化された内容への競合する変更が発生した場合、`409`が返されることがあります。最新の状態を読み取り、エラーの `code` と `source` を調査し、再試行する前に意図した編集を調整します。曖昧な一致を解決するには、より大きな完全一致文字列またはセクションスコープを使用します。

リクエストの冪等性は保証されていません。書き込みが成功した後にレスポンスが失われる可能性があります。変更を繰り返す前に、ノートブックの状態を読み取って変更が適用済みかどうかを確認します。確認せずに再試行すると、ノートブックの重複、追加テキストの重複、または編集の二重適用が発生する可能性があります。完全一致ガードだけでは、すべての編集を安全に繰り返せるわけではありません。

書き込みでは、デフォルトでウィジェットが厳密に検証されます。呼び出し元でサポートされている場合、`Prefer: handling=lenient` を使用すると、修復可能な無効なウィジェットをプレースホルダーとして残すことができます。`Preference-Applied: handling=lenient` で、その設定が尊重されたことを確認できます。JSON の `meta.warnings` または Markdown フロントマターの `warnings` を調査し、保持されているウィジェット定義を修復してから、再度読み込んで警告が消えたことを確認します。警告には、以前に保存された無効なウィジェットに関する説明が含まれることもあります。

[1]: /ja/api/latest/notebooks/
[2]: /ja/notebooks/notebooks_flavored_markdown/
[3]: /ja/api/latest/authentication/
[4]: /ja/dashboards/widgets/