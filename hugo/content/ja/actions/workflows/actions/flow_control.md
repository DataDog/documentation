---
algolia:
  tags:
  - workflow
  - workflows
  - workflow automation
  - logic
  - logic step
  - flow
aliases:
- /ja/workflows/logic_actions
- /ja/service_management/workflows/actions_catalog/logic_actions/
- /ja/service_management/workflows/actions/flow_control
description: AIによる判断、If条件、Switch文、ループ、スリープ間隔、分岐アクションを使用して、ワークフローに制御ロジックを追加します。
disable_toc: false
further_reading:
- link: /integrations/
  tag: ドキュメント
  text: インテグレーションについて学ぶ
is_beta: false
title: ワークフローロジック
type: workflows
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation は、選択した Datadog サイトでプレビュー版として提供されています ({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

[Logicアクション][1]を使用して、ワークフローに制御ロジックを追加します。AI による判断、条件に基づく分岐、反復的なアクションの実行、スリープ間隔の挿入などを行うことができます。

## Decision {#decision}

{{< ui >}}Decision{{< /ui >}}アクションは、固定条件では不可能な判断を行います。例えば、アラートを処理するチームを選択したり、サポートケースの深刻度を評価したりできます。{{< ui >}}State{{< /ui >}} で提供するコンテキストに基づいて 1 つ以上の質問を評価し、各質問に対する回答を返します。Decision アクションは 60 秒後にタイムアウトし、最大 1 MiB までのリクエストを受け付けます。各組織は、1 分あたり最大 100,000 入力トークンを送信できます。

| 質問タイプ | 使用目的 | 回答 |
|---|---|---|
| `noul` | はいかいいえで答える質問に回答します。 | `noul`: 回答が「はい」である確率 (0 から 1) |
| `choice` | 指定された複数のオプションから 1 つを選択します。 | `choice`: 選択されたオプション、および各オプションの `probabilities` |
| `score` | 低から重大までの深刻度など、順序付けられたレベルで評価します。 | `score`: 数値スコア、および各レベルの `legend` と `probabilities` |

回答を [If condition](#if-condition) または [Switch statement](#switch-statement) への入力として使用します。各回答は `Steps.<step_name>.answers.<question_name>` で利用可能です。例えば、Switch文では`{{ Steps.Decision.answers.team.choice }}`.

{{< img src="actions/workflows/actions/flow_control/decision.png" alt="Decisionアクションが選択され、設定タブが開いているワークフローキャンバス。[State](状態) フィールドには以前のステップからのコンテキストが保持されており、選択式の質問でどのメモリ制限を適用するかを尋ねています。" >}}

## If条件 {#if-condition}

定義した1つ以上のステートメントの評価に基づいて、ワークフローの実行パスを分岐させることができます。下のスクリーンショットでは、{{< ui >}}If condition{{< /ui >}} アクションが、前の HTTP リクエストアクションで返されたステータスコードが `200` かどうかに基づいて、ワークフローの次のステップを決定します。

{{< img src="actions/workflows/actions/flow_control/if-condition.png" alt="if conditionアクションが選択され、設定タブが開いているワークフローキャンバス。[Statements](ステートメント) セクションが強調表示されており、以前のリクエストのステータスが 200 でなければならないことを指定する 2 つのステートメントが表示されています。" >}}

## Switch statement {#switch-statement}

Switch statement アクションを使用して、単一のステップで複数の分岐パスを処理します。switch式を指定し、1つ以上のcase値と比較します。一致するcaseがない場合は、代わりにデフォルトの分岐が実行されます。以下の例では、以前の HTTP リクエストのステータスコードが `200`、`403`、`404`、`500`、またはその他の値であるかに基づいて、Switch statement がワークフローをルーティングします。

{{< img src="actions/workflows/actions/flow_control/switch-statement.png" alt="Make_request.status という名前の Switch statement アクションが、異なる HTTP ステータスコードに対して複数のケースに分岐している様子を示すワークフローキャンバス。各ケースは異なる Slack メッセージを送信し、他のケースが一致しない場合、デフォルトの分岐は予期しないエラーをスローします。" >}}

## Sleep {#sleep}

{{< ui >}}Sleep{{< /ui >}}アクションは、指定された期間、ワークフローの実行を一時停止します。{{< ui >}}Duration{{< /ui >}} ドロップダウンから定義済みの期間を選択するか、秒単位でカスタム変数を入力します。

## For loop {#for-loop}

{{< ui >}}For loop{{< /ui >}}アクションを使用すると、指定された入力リスト内の各アイテムに対して、一連のアクションを繰り返し実行できます。For ループは、最大 2000 個のアイテムからなる入力リストを受け入れます。forループ内では、エラーパスの構成や変数の更新など、さまざまな操作を実行できます。

以下の例では、for ループがインシデントのリストを反復処理し、発生から 1 週間を超えたインシデントに対して Slack メッセージを送信します。

{{< img src="actions/workflows/actions/flow_control/iteration2.png" alt="forループを含むワークフロー。このループはインシデントのリストを反復処理し、インシデントの発生から1週間を超えている場合にSlackチャンネルへメッセージを送信します。" style="width:100%;" >}}

ワークフローに for ループを追加するには:
1. ワークフローキャンバス上のプラス ({{< ui >}}\+{{< /ui >}}) アイコンをクリックして、アクションカタログを開きます。
1. 検索して{{< ui >}}For loop{{< /ui >}}ステップを選択します。
1. ループステップをクリックし、ステップが反復処理する{{< ui >}}Input list{{< /ui >}}を入力します。カスタムリストを入力するか、ワークフロー変数を使用できます。
1. ループフレーム内で、({{< ui >}}\+{{< /ui >}})アイコンをクリックして、ループにステップを追加します。
1. ループするアクションを設定します。入力リスト内の現在の値にアクセスするには、`{{Current.Value}}` variable. To access the index of the current value, use `{{Current.Index}}`。
1. ループに必要な追加ステップを追加して設定します。{{< ui >}}if statement{{< /ui >}}と{{< ui >}}break{{< /ui >}}を使用して、ループを早期に終了できます。
1. {{< ui >}}Save{{< /ui >}}そしてワークフローを{{< ui >}}Publish{{< /ui >}}します。

実行が完了すると、ワークフローは{{< ui >}}Debug{{< /ui >}}モードに入ります。ループ内のステップを選択して、そのステップの{{< ui >}}All{{< /ui >}}、{{< ui >}}Failed{{< /ui >}}、または{{< ui >}}Successful{{< /ui >}}の反復リストを表示します。反復を選択して、出力またはエラーメッセージを表示します。

## Whileループ {#while-loop}

{{< ui >}}While loop{{< /ui >}} アクションを使用すると、一連の条件に基づいて一連のアクションを繰り返し実行でき、繰り返しの回数が事前に不明な自動化パターンに推奨されます。While ループは最大 2000 回まで繰り返されます。Whileループを使用すると、ページネーション、進捗状況のポーリング、成功するまでの再試行など、さまざまな操作を実行できます。

次の例では、Whileループを使用してAppのAWS S3 List Buckets APIをページネーションしています。

{{< img src="actions/workflows/actions/flow_control/iteration3.png" alt="Whileループを含むワークフロー。このワークフローでは、Whileループを使用してAppのAWS S3 List Buckets APIをページネーションしています。" style="width:100%;" >}}

ワークフローに While ループを追加するには:
1. ワークフローキャンバス上のプラス ({{< ui >}}\+{{< /ui >}}) アイコンをクリックして、アクションカタログを開きます。
1. 検索して{{< ui >}}While loop{{< /ui >}}ステップを選択します。
1. ループステップをクリックし、各反復の前にWhileループが評価する条件を定義します。条件が真である限りループは継続し、偽と評価された時点で停止します。
1. ループフレーム内でプラス ({{< ui >}}\+{{< /ui >}}) アイコンをクリックし、ループにステップを追加します。
1. ループするアクションを設定します。現在の値のインデックスにアクセスするには、`{{Current.Index}}`。
1. ループに必要な追加ステップを追加して設定します。{{< ui >}}if statement{{< /ui >}}および{{< ui >}}break{{< /ui >}}アクションを使用して、ループを早期に終了させることができます。
1. {{< ui >}}Save{{< /ui >}}そしてワークフローを{{< ui >}}Publish{{< /ui >}}します。

実行が完了すると、ワークフローは{{< ui >}}Debug{{< /ui >}}モードに入ります。ループ内のステップを選択して、そのステップの{{< ui >}}All{{< /ui >}}、{{< ui >}}Failed{{< /ui >}}、または{{< ui >}}Successful{{< /ui >}}の反復リストを表示します。反復を選択して、出力またはエラーメッセージを表示します。Whileループステップと特定のインデックスを選択すると、そのインデックスで評価された条件を確認できます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<br>ご質問やご意見はありますか？[Datadog Community Slack][2]の**#workflows**チャンネルにご参加ください。

[1]: https://app.datadoghq.com/workflow/action-catalog#logic//com.datadoghq.core.if
[2]: https://chat.datadoghq.com/