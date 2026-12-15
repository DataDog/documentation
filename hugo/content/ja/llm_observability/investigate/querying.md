---
aliases:
- /ja/llm_observability/monitoring/querying/
description: Trace Explorer で Agent Observability のスパンとトレースをクエリする方法を、属性、タグ、トレースレベルのプロパティによる検索方法を含めて学びます。
further_reading:
- link: tracing/trace_explorer/query_syntax/
  tag: ドキュメント
  text: Trace Explorer のクエリ構文
- link: https://learn.datadoghq.com/courses/llm-obs-investigations
  tag: ラーニングセンター
  text: Agent Observabilityによる調査
title: スパンとトレースのクエリ
---
## 概要 {#overview}
このページでは、Datadog の [Agent Observability Trace Explorer][1] を使用して、LLM アプリケーションのスパンとトレースをクエリする方法について説明します。

#### スパンとトレースのクエリ比較 {#querying-across-spans-versus-traces}
Agent Observabilityにおいて、_スパン_は、LLMアプリケーション内の単一の操作を表す作業単位です。_トレース_は、LLM アプリケーションでのリクエスト処理に関与するエンドツーエンドの操作を表し、多くの場合、1 つ以上のネストされたスパンで構成されます。この用語の詳細については、[Agent Observability Terms and Concepts][2] を参照してください。

[Agent Observability Trace Explorer][1]で、トレースを検索するか、スパンを検索するかを選択します。
- ルートスパンがクエリに一致するトレースを検索するには、{{< ui >}}Traces{{< /ui >}} を選択します。
- ネストされた子スパンを含むすべてのスパンを検索するには、{{< ui >}}Spans{{< /ui >}} を選択します。

一部の検索語句はトレースにのみ適用されます。例については、[トレースレベルのクエリ](#trace-level-queries)を参照してください。

### 属性によるクエリ{#query-by-attribute}
_スパン属性_は、各スパンに直接付加されるキーと値のペアです。属性は、パフォーマンスメトリクス、リソース識別子、パラメータ値など、スパンの実行に関する詳細をキャプチャします。

属性クエリは `@key:value` という形式をとります。すべての属性キーの先頭には `@` が付加されます。

| クエリ | 一致 |
| ----- | ----- |
| `@duration:>5s` | 完了までに 5 秒を超える時間がかかったスパン |

### タグによるクエリ {#query-by-tag}
_スパンタグ_は、スパン、サービス、または環境全体でテレメトリデータをグループ化、セグメント化、および関連付けるために使用されるキーと値のペアです。タグは多くの場合、アプリケーション名、環境、デプロイメントリージョンなどのより広範なコンテキストを示し、効率的な検索と集計を容易にするためにスパンに付加されます。

タグクエリは `key:value` という形式をとります。属性キーとは対照的に、タグキーの先頭には `@` は付加されません。

| クエリ | 一致 |
| ----- | ----- |
| `ml_app:my_llm_app` | 名前が `my_llm_app` | のアプリケーションからのスパン

### LLM の入力と出力のクエリ {#query-llm-input-and-output}
入力と出力のペアを持つスパンを対象に、フリーテキストクエリを使用して特定のキーワード、フレーズ、または文字列を検索することもできます。フリーテキスト検索を使用するには、クエリを `"` で囲みます。

| クエリ | 一致 |
| ----- | ----- |
| `"what's the weather"` | 入力または出力に `what's the weather` という文字列を含むエージェント、ワークフロー、または LLM のスパン |

<div class="alert alert-info">フリーテキストクエリは、スパンの入力または出力の最初の 20,500 文字に制限されています。</div>

### 演算子 {#operators}

ブール演算子の `AND` (積集合)、`OR` (和集合)、および `-` (除外)を使用して、複数の検索語を組み合わせることができます。

| クエリ | 一致 |
| ----- | ----- |
| `@duration:>5s AND -"foo"` | 完了までに 5 秒を超える時間がかかり、入力または出力に `foo` という文字列を**含まない**スパン |

### クエリ構文{#query-syntax}

Agent Observability Trace Explorer は、Datadog の [APM Trace Explorer][6] と同じクエリ構文を使用します。ワイルドカード検索、数値の処理、特殊文字のエスケープなど、クエリ構文の詳細については、[Trace Explorer Query Syntax][6] を参照してください。

## クエリの例{#example-queries}

| クエリ| 一致|
| ----- | ----- |
| `@status:error` | ステータスが`error` |であるスパンまたはトレース
| `@meta.error.type:"Max turns exceeded"` | エラータイプが`Max turns exceeded` |であるスパンまたはトレース
| `@duration:>5s` | 完了までに 5 秒を超える時間がかかったスパンまたはトレース |
| `@trace.total_tokens:>=1000` | 合計で 1000 個以上のトークンを消費したトレース |
| `ml_app:my_llm_app` | 名前が `my_llm_app` | のアプリケーションからのスパンまたはトレース
| `"what's the weather"` | 入力または出力に `what's the weather` という文字列を含むエージェント、ワークフロー、または LLM のスパン |

### 評価クエリ{#evaluation-queries}

`@evaluation`属性を使用して、[評価][3]結果別にスパンまたはトレースを検索します。

#### 評価{#evaluations}
[評価][4]の結果に基づいてスパンを検索できます。例えば、`user_mood` という名前の評価があり、そのカテゴリ値が `happy`、`sad`、`tired` である場合、`@evaluation.user_mood.value:happy` というクエリを使用できます。

| クエリ| 一致|
| ----- | ----- |
| `@evaluation.user_satisfaction.value:>5` | `user_satisfaction` | という評価で 5 より高いスコアを獲得したスパンまたはトレース
| `@evaluation.user_mood.value:happy` | `happy`、`sad`、`tired` | というカテゴリ値を持つ `user_mood` という評価において `happy` と評価されたスパンまたはトレース

### フィードバッククエリ{#feedback-queries}

`@feedback` 属性を使用して、[エンドユーザーフィードバック][8] の送信内容に基づいてスパンまたはトレースを検索します。例えば、ユーザーが `user_satisfaction` というラベルでカテゴリ値 `thumbs_up` または `thumbs_down` を指定してフィードバックを送信している場合、次のクエリを使用できます: `@feedback.user_satisfaction.value:thumbs_down`。

<div class="alert alert-info">フィードバッククエリは、Trace Explorer でのみ利用できます。フィードバックによるフィルタリングは、HTTP API では利用できません。</div>

| クエリ| 一致|
| ----- | ----- |
| `@feedback.user_satisfaction.value:thumbs_down` | `user_satisfaction` | というフィードバックラベルに対して低評価を受けたスパンまたはトレース
| `@feedback.user_comment.assessment:fail` | `user_comment` |というフィードバックラベルに対する判定が「失敗」となったスパンまたはトレース
| `@feedback.user_score.value:<2` | `user_score` | というフィードバックラベルに対するスコアが 2 未満のスパンまたはトレース

### メタデータクエリ{#metadata-queries}

`@meta`属性を使用して、メタデータ情報でスパンを検索します。

| クエリ| 一致|
| ----- | ----- |
| `@meta.span.kind:llm` | 種類が `llm` の [_スパンの種類_][5] に該当するスパン。|
| `@meta.model_provider:openai` | モデルプロバイダーが OpenAI であるスパンまたはトレース |
| `@meta.model_name:gpt-4.1` | モデルが GPT-4.1 であるスパンまたはトレース |

#### カスタムメタデータ {#custom-metadata}

インストルメンテーション中に付加された [カスタムメタデータフィールド][7] でスパンやトレースをクエリできます。カスタムメタデータフィールドには `@meta.metadata.<key>` の配下からアクセスできます。

| クエリ | 一致 |
| ----- | ----- |
| `@meta.metadata.config.debug_mode:false` | カスタムメタデータフィールド `config.debug_mode` が `false` | に設定されているスパンまたはトレース
| `@meta.metadata.job_id:job_14fb81c3` | カスタムメタデータフィールド `job_id` が `job_14fb81c3` | に設定されているスパンまたはトレース

### トレースレベルのクエリ {#trace-level-queries}

ネストされたスパンの属性に基づいてトレースを検索するには、`@child` 属性を使用します。

| クエリ | 一致 |
| ----- | ----- |
| `@child.@evaluation.hallucination.value:"hallucination found"` | ハルシネーションが発生しているサブスパンを持つトレース |
| `@child.@meta.span.kind:retrieval AND @meta.span.kind:workflow`| 検索スパンを含むワークフローのトレース |

推定総コスト、LLM 呼び出し回数、ツールの数などのトレースレベルの情報にアクセスするには、`@trace` 属性を使用します。

| クエリ | 一致 |
| ----- | ----- |
| `@trace.llm_calls:>3` | 3 回を超える LLM 呼び出しを含むトレース |
| `@trace.tool_calls:>=4` | 4 回以上のツール呼び出しを含むトレース |
| `@trace.number_of_tools:<5` | 5 種類未満のツールを呼び出すトレース |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/traces
[2]: /ja/llm_observability/quickstart/terms/
[3]: /ja/llm_observability/investigate/evaluations/
[4]: /ja/llm_observability/investigate/evaluations/external_evaluations
[5]: /ja/llm_observability/quickstart/terms/#span-kinds
[6]: /ja/tracing/trace_explorer/query_syntax/
[7]: /ja/llm_observability/instrument/sdk/#annotating-metadata
[8]: /ja/llm_observability/investigate/evaluations/end_user_feedback