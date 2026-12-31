---
algolia:
  tags:
  - workflow variables
  - variables
  - mutable
aliases:
- /ja/service_management/workflows/actions/set_variables/
- /ja/service_management/workflows/variables
description: コンテキスト変数、入力パラメータ、出力パラメータ、およびカスタム変数を使用して、ワークフローステップ間でデータを渡します。
disable_toc: false
further_reading:
- link: /actions/workflows/actions/flow_control#for-loop
  tag: ドキュメント
  text: for ループによるアクションの反復実行
title: 変数とパラメータ
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation は、選択した Datadog サイトでプレビュー版として提供されています ({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

ワークフローでは、以下の変数とパラメータを使用できます。
- [コンテキスト変数](#context-variables): コンテキスト変数は、ワークフローに関するコンテキスト情報を格納したり、トリガーイベントやワークフローステップによってワークフローに渡されるデータを含んだりする、不変の変数の広範なカテゴリです。
- [入力パラメータ](#input-parameters): 入力パラメータは、実行時にワークフローにデータを渡すために使用できる、不変のキーと値のペアです。
- [出力パラメータ](#output-parameters): 出力パラメータを使用すると、ワークフローの結果を別のワークフローに渡すことができます。
- [カスタム変数](#custom-variables): カスタム変数は変更可能です。これらを使用すると、ワークフロー全体で変数の宣言、更新、アクセスができます。

## コンテキスト変数 {#context-variables}

有用なワークフローを作成するには、あるステップから別のステップへデータを渡したり、ワークフローのトリガーソースからのデータに基づいて動作するステップを構成したりする必要がある場合があります。このようなデータ補間は、コンテキスト変数を使用して実行できます。

- **ワークフロー変数**は、現在のワークフローに関する情報を提供します。
    - `WorkflowName`: ワークフローの名前。
    - `WorkflowId`: ワークフローの ID。
    - `InstanceId`: ワークフロー実行の ID。
- 一部のステップには、組み込みの**ステップ出力変数**が付属しており、そのステップからワークフロー内の後続のステップにデータを渡すことができます。
- **トリガー変数**は、トリガーイベントによってワークフローに渡されます。
- **ソースオブジェクト変数**は、トリガーイベントによってワークフローに渡されます。

各ステップの{{< ui >}}Context Variables{{< /ui >}}タブには、そのステップで使用可能なすべてのコンテキスト変数のマップが表示されます。

{{< img src="actions/workflows/variables/context-variables5.png" alt="コンテキスト変数タブ" >}}

ステップ内のコンテキスト変数にアクセスするには、二重中括弧 (`{{`).コンテキスト変数内のフィールドにアクセスするには、[Handlebars 式構文][4] を使用します。

### ステップ出力変数 {#step-output-variables}

一部のステップでは、ワークフロー内の後続のステップで使用可能な出力が作成されます。ステップ変数にアクセスするには、次の構文を使用します`Steps.<step_name>.<variable>`。例えば、GitHub プルリクエストステータスステップ (`Get_pull_request_status`) からプルリクエストステータス変数 (`state`) を取得するには、次のコンテキスト変数を使用します。

```
{{ Steps.Get_pull_request_status.state }}
```

探している変数が不明な場合、Datadog は入力中に既存のステップ出力を提案します。または、{{< ui >}}Context Variables{{< /ui >}}タブを参照して、利用可能な変数のリストを確認することもできます。

{{< img src="actions/workflows/variables/step-outputs2.png" alt="Datadog は、入力中に既存のステップ出力を提案します。" style="width:100%;" >}}

### ソースオブジェクト変数 {#source-object-variables}

ソースオブジェクト変数は、実行時に解決されるトリガーイベントのプロパティです。ワークフローで使用可能な変数は、ワークフローインスタンスを開始したトリガーのタイプによって異なります。例えば、ワークフローインスタンスがモニターによってトリガーされた場合、モニター ID 変数には `{{Source.monitor.id}}`. If the workflow is triggered by a security signal detection or notification rule, the signal ID is available using `{{Source.securitySignal.id}}`.

ソースオブジェクトのすべての変数は、{{< ui >}}Context Variables{{< /ui >}}タブで確認できます。

{{< img src="actions/workflows/variables/context-variables-tab-source-object-variables2.png" alt="コンテキスト変数タブ内のソースオブジェクト変数" style="width:60%;">}}

## 入力パラメータ {#input-parameters}

入力パラメータは、ワークフローにデータを渡すために使用できる不変のキーと値のペアです。入力パラメータは、次のようなワークフローで使用できます: 
- ダッシュボードなどから手動でトリガーされるもの。
- モニターやセキュリティシグナル通知ルールなど、メンショントリガーを使用するもの。

入力パラメータを追加するには: 
1. ワークフローキャンバスをクリックします。
1. {{< ui >}}Input Parameters{{< /ui >}}の横にある{{< ui >}}\+{{< /ui >}}アイコンをクリックします。
1. パラメータの名前、データ型、および説明を追加します。表示名は、パラメータ名から自動的に生成されます。{{< ui >}}Use custom display name{{< /ui >}}ボックスをチェックしてカスタマイズします。表示名はパラメータの分かりやすい名前であり、パラメータ名はワークフローステップでパラメータを参照するために使用されます。
1. 必要に応じて、パラメータのデフォルト値を追加します。デフォルト値を追加すると、実行時にそのパラメータは任意となります。

ステップで入力パラメータを参照するには、次の構文を使用します: `{{ Trigger.<parameter name>}}`. For example, to reference an input parameter named `user`, use `{{Trigger.user}}`.

{{< ui >}}Input Parameters{{< /ui >}}セクションには、既存のすべての入力パラメータの名前とカウンターが表示されます。カウンターにカーソルを合わせると、どのステップがそのパラメータを使用しているかを確認できます。

{{< img src="actions/workflows/variables/input-parameter3.png" alt="カウンターにカーソルを合わせると、どのステップがそのパラメータを使用しているかを確認できます。" style="width:60%;">}}

ワークフローのステップで、まだ存在しない暗黙的な入力パラメータを追加するには、`{{ Trigger.<parameter name> }}` 構文を使用して入力します。次回ワークフローを保存する際に、パラメータを明示的なパラメータに変換できるダイアログが表示されます。ワークフローのトリガーに関する詳細は、[ワークフローをトリガーする][5] を参照します。

既存の入力パラメータを探す場合は、まず `{{ Trigger.` と入力して、候補として表示されるか確認します。または、{{< ui >}}Context Variables{{< /ui >}}タブで使用可能なパラメータのリストを確認します。

## 出力パラメータ {#output-parameters}

出力パラメータを使用すると、ワークフローの結果にアクセスできます。これは、ワークフローの結果を別のワークフローや App Builder アプリに渡す場合に役立ちます。

出力パラメータを追加するには: 
1. ワークフローキャンバスをクリックします。
1. {{< ui >}}Output Parameters{{< /ui >}}の横にある{{< ui >}}\+{{< /ui >}}アイコンをクリックします。
1. パラメータの名前、値、およびデータ型を追加します。
1. 必要に応じて、パラメータのデフォルト値を追加します。デフォルト値を追加すると、実行時にそのパラメータは任意となります。

{{< ui >}}Output Parameters{{< /ui >}}セクションには、既存のすべての出力パラメータの名前とカウンターが表示されます。

ワークフロー間でデータを渡す方法については、[子ワークフローの結果にアクセスする][7] を参照します。

ワークフローと App Builder の間で情報を渡すために出力パラメータを使用する例については、[ワークフローの結果をアプリに返す][6] を参照します。

## カスタム変数 {#custom-variables}

変更可能なワークフロー変数を設定するには、[変数の設定][1] アクションを使用します。このアクションを使用して、ワークフロー全体でカスタム変数を宣言、更新、およびアクセスできるため、より複雑なワークフロー操作を実行できます。例：
- _API のページネーションの処理_: API リクエストでは、ページトークンやオフセットの追跡が必要になる場合があります。
- _リストの処理_: 変数を使用して配列を初期化し、map や reduce などのアクションを実行できます。
- _反復_: 変数を使用すると、[for ループ][2] 内でデータを操作および保存できます。その後、ワークフローの残りの部分でそのデータを使用できます。

### カスタム変数の設定 {#set-a-custom-variable}

カスタム変数を設定するには: 
1. ワークフローキャンバスのプラス ({{< ui >}}\+{{< /ui >}}) アイコンをクリックして、アクションカタログを開きます。
1. {{< ui >}}Set variable{{< /ui >}}ステップを検索して選択します。
1. {{< ui >}}Set variable{{< /ui >}}ステップをクリックし、{{< ui >}}Step name{{< /ui >}}を入力します。
1. {{< ui >}}variable name{{< /ui >}}を入力します。変数名は英字で始める必要があり、英数字とアンダースコアのみを使用できます。
1. 変数の値を入力します。
   - ``と入力します。ワークフローコンテキスト変数を使用する場合は、{{``と入力します。
   - オブジェクトを作成するには、{{< ui >}}Create object{{< /ui >}} <i class="icon-api"></i>ボタンをクリックします。
   - 配列を作成するには、{{< ui >}}Create array{{< /ui >}} <span id="icon-array">[ ]</span>ボタンをクリックします。

カスタム変数の設定後に値を変更する必要がある場合は、{{< ui >}}Set variable{{< /ui >}} ステップをもう 1 つ追加し、変数に値を再代入するか、新しい変数を作成する必要があります。

{{< ui >}}Set variable{{< /ui >}}ステップを示すワークフローの例を次に示します。

1. ワークフローで、{{< ui >}}Set variable{{< /ui >}}ステップから開始して`intList`という変数を宣言し、値として`[1,2,3,4]`を設定します。
1. 2 番目の {{< ui >}}Set variable{{< /ui >}} ステップを追加し、`evenList` という名前の変数を宣言して値 `${Variables.intList.filter(number => number % 2 === 0)}` を設定します。これは、奇数を除外する[インライン JavaScript 式][8]です。
1. {{< ui >}}Echo{{< /ui >}} ステップを追加して、`evenList` (`2,4`) の値をエコーします。

{{< img src="actions/workflows/variables/set-variable-updated.png" alt="このワークフローは、数値のリストを保持する変数を設定し、インライン式を使用してリストから奇数を除外する 2 番目の変数を宣言し、その 2 番目の変数の値をエコーします。" style="width:100%;" >}}

### カスタム変数にアクセスする{#access-a-custom-variable}

ワークフロー内では、次の形式を使用してカスタム変数にアクセスできます: `{{ Variables.variableName }}`. For example, to access a custom variable named `DashboardList`, use `{{ Variables.DashboardList }}`。

### 反復{#iteration}

{{< ui >}}For loop{{< /ui >}}または{{< ui >}}While loop{{< /ui >}}内でカスタム変数を設定すると、ループの外で使用するためにデータを保存できます。例えば、{{< ui >}}For loop{{< /ui >}} 内で複数の API リクエストを行う場合、カスタム変数を設定し、各反復で必要なデータをそれに追加できます。ループの外側で、そのカスタム変数にアクセスし、収集したデータを処理できます。

未定義の変数による型エラーを避けるため、ループ内で使用する前にカスタム変数に値を代入してください。以下の例では、カスタム変数`evenList`はループ内で使用される前に空の配列に設定されています。

{{< img src="actions/workflows/variables/loop.png" alt="このワークフローは、ループ内で使用される前に変数を設定します。" style="width:100%;" >}}

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>ご質問やフィードバックはありますか？[Datadog Community Slack][3]の**#workflows**チャンネルにご参加ください。

[1]: https://app.datadoghq.com/workflow/action-catalog#/com.datadoghq.core/com.datadoghq.core.setVariable
[2]: /ja/actions/workflows/actions/flow_control#for-loop
[3]: https://chat.datadoghq.com/
[4]: https://handlebarsjs.com/guide/expressions.html#expressions
[5]: /ja/actions/workflows/trigger
[6]: /ja/actions/app_builder/queries/#return-workflow-results-to-an-app
[7]: /ja/actions/workflows/trigger/#access-the-result-of-a-child-workflow
[8]: /ja/actions/workflows/expressions/#inline-javascript-expressions