---
description: Datadog が実行する Goal Completeness と Agent Task Completion の評価機能について学ぶ
further_reading:
- link: /llm_observability/investigate/evaluations/llm_as_a_judge_evaluations
  tag: ドキュメント
  text: カスタム LLM-as-a-judge 評価機能について学ぶ
- link: /llm_observability/quickstart/terms/
  tag: ドキュメント
  text: Agent Observability の用語と概念について学ぶ
title: Datadog が提供する評価機能
---
<div class="alert alert-info">Datadog が提供する評価機能はプレビュー版です。</div>

## 概要 {#overview}

Datadog は、エージェント向けのスターター評価機能を 2 つ提供しています。これらはアプリケーションからトレースが送信されるとすぐに実行され、設定や LLM プロバイダーのアカウントは不要です。Datadog は独自の LLM アカウントを使用してこれらを実行し、ジャッジ呼び出しについてお客様に請求しません。

Datadog が提供する評価機能には、[{{< ui >}}Agent Observability{{< /ui >}} > {{< ui >}}Evaluators{{< /ui >}}][1] で {{< ui >}}Provided by Datadog{{< /ui >}} バッジが表示されます。

| 評価機能 | 評価名 | 回答する質問 |
|---|---|---|
| Goal Completeness | `datadog_goal_completeness` | エージェントはユーザーの要求をすべて完全に満たしましたか？|
| Agent Task Completion | `datadog_task_completeness` | エージェントは取り組もうとしたタスクを完了しましたか？|

## 評価方法 {#how-they-evaluate}

どちらの評価機能も、トレース単位の LLM-as-a-judge 評価機能です。デフォルトでは、それぞれがアプリケーションのトレースの 5% に対して実行され、トレースのすべてのスパンを読み取ります。

各評価は、次の 3 つの結果のいずれかを返します。

| 結果 | Goal Completeness | Agent Task Completion |
|---|---|---|
| `true` | 目標が達成されたことを示す十分な証拠があります。| エージェントが引き受けたすべてのタスクが完了状態に達しました。|
| `false` | 目標が達成されなかったことを示す十分な証拠があります。| エージェントが引き受けたタスクのうち、少なくとも1つが完了しませんでした。|
| `unjudgeable` | 証拠は`true`と`false`のどちらも裏付けていません。| 証拠は`true`と`false`のどちらも裏付けていません。|

`true` と `unjudgeable` は合格とみなされます。判断対象のないトレースはエージェントの失敗ではないためです。各結果にはその根拠が含まれ、Goal Completeness では推定した目標も記録されます。

### 評価されていないトレース{#traces-that-are-not-evaluated}

Datadogは次の場合にトレースをスキップします。

- LLM スパンが含まれていない場合。
- LLM の入力または出力がマスキングされている場合。
- `disable_data_logging:true`とタグ付けされている場合。
- スパン数が 5,000 以上の場合。
- コンテンツのサイズが1 MBを超える場合。

## 1 日の制限 {#daily-limit}

Datadog は、任意の連続する 24 時間に、組織ごとに最大 5,000 回のジャッジ呼び出しを実行します。この上限は両方の評価機能で共有されます。組織が上限に達すると、Datadog は評価機能を一時停止します。{{< ui >}}Evaluators{{< /ui >}} リストには {{< ui >}}Daily limit reached{{< /ui >}} が表示され、評価機能のページには警告が表示されます。連続する 24 時間の枠に空きができると、評価機能は再開されます。

上限を超えて評価機能を実行し続けるには、その評価機能に独自の LLM アカウントを選択します。その場合、ジャッジ呼び出しにはお客様のアカウントが使用され、プロバイダーから請求されます。

## カスタマイズまたは無効化{#customize-or-disable}

{{< ui >}}Evaluators{{< /ui >}} リストから評価機能を開き、対象のアプリケーション向けに変更します。

- プロンプト、サンプリングレート、またはフィルターを編集します。そのアプリケーションの評価機能には、{{< ui >}}Customized{{< /ui >}} バッジが表示されます。
- {{< ui >}}Reset to Datadog default{{< /ui >}} をクリックして変更を破棄します。評価機能の有効・無効の状態は変わりません。
- アプリケーションの評価機能を無効にします。
- 保存する前に、評価機能のページからテストまたは自動テストを実行します。

## 失敗の調査 {#investigate-failures}

評価機能の結果ページで {{< ui >}}Investigate with Insights{{< /ui >}} をクリックすると、失敗した評価が失敗パターンごとにグループ化され、修正案が提示されます。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/evaluations