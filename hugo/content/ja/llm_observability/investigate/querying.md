---
aliases:
- /ja/llm_observability/monitoring/querying/
description: Trace Explorer で Agent Observability のスパンとトレースをクエリし、属性、タグ、トレースレベルのプロパティで検索する方法を学びます。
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
Agent Observability において、_スパン_は、LLM アプリケーション内の単一の操作を表す作業単位です。_トレース_は、LLM アプリケーションでのリクエスト処理に関与するエンドツーエンドの操作を表し、多くの場合、1 つ以上のネストされたスパンで構成されます。この用語の詳細については、[Agent Observability Terms and Concepts][2] を参照してください。

[Agent Observability Trace Explorer][1] で、トレースとスパンのどちらを検索するか選択します。
- {{< ui >}}Traces{{< /ui >}}を選択すると、ルートスパンがクエリに一致するトレースを検索できます。
- {{< ui >}}Spans{{< /ui >}}を選択すると、ネストされた子スパンを含むすべてのスパンを検索できます。

一部の検索語句はトレースにのみ適用されます。例については、[トレースレベルのクエリ](#trace-level-queries)を参照してください。

### 属性によるクエリ{#query-by-attribute}
_スパン属性_は、各スパンに直接付加されるキーと値のペアです。属性は、パフォーマンスメトリクス、リソース識別子、パラメータ値など、スパンの実行に関する詳細をキャプチャします。

属性クエリは `@key:value` という形式をとります。すべての属性キーの先頭には `@` が付加されます。

| クエリ | 一致 |
| ----- | ----- |
| `@duration:>5s` | 完了までに 5 秒を超えたスパン |

### タグによるクエリ {#query-by-tag}
_スパンタグ_は、スパン、サービス、または環境全体でテレメトリデータをグループ化、セグメント化、および関連付けるために使用されるキーと値のペアです。タグは多くの場合、アプリケーション名、環境、デプロイメントリージョンなどのより広範なコンテキストを示し、効率的な検索と集計を容易にするためにスパンに付加されます。

タグクエリは `key:value` という形式をとります。属性キーとは対照的に、タグキーの先頭には `@` は付加されません。

| クエリ | 一致 |
| ----- | ----- |
| `ml_app:my_llm_app` | `my_llm_app` |という名前のアプリケーションからのスパン

### LLM の入力と出力のクエリ {#query-llm-input-and-output}
入出力のペアを持つスパンでは、フリーテキストクエリを使用して特定のキーワード、フレーズ、または文字列を検索することもできます。フリーテキスト検索を使用するには、クエリを `"` で囲みます。

| クエリ | 一致 |
| ----- | ----- |
| `"what's the weather"` | 入力または出力に `what's the weather` という文字列を含むエージェント、ワークフロー、または LLM のスパン |

<div class="alert alert-info">フリーテキストクエリは、スパンの入力または出力の最初の 20,500 文字に制限されています。</div>

### 演算子 {#operators}

ブール演算子の `AND` (積集合)、`OR` (和集合)、および `-` (除外)を使用して、複数の検索語を組み合わせることができます。

| クエリ | 一致 |
| ----- | ----- |
| `@duration:>5s AND -"foo"` | 完了までに 5 秒を超え、入力または出力に `foo` という文字列を **含まない**スパン |

### クエリ構文{#query-syntax}

Agent Observability Trace Explorer は、Datadog の [APM Trace Explorer][6] と同じクエリ構文を使用します。ワイルドカード検索、数値の処理、特殊文字のエスケープなど、クエリ構文の詳細については、[Trace Explorer Query Syntax][6] を参照してください。

## クエリの例{#example-queries}

| クエリ| 一致|
| ----- | ----- |
| `@status:error` | ステータスが`error` |であるスパンまたはトレース
| `@meta.error.type:"Max turns exceeded"` | エラータイプが`Max turns exceeded` |であるスパンまたはトレース
| `@duration:>5s` | 完了までに 5 秒を超えたスパンまたはトレース|
| `@trace.total_tokens:>=1000` | 合計 1000 トークン以上を消費したトレース|
| `ml_app:my_llm_app` | `my_llm_app` |という名前のアプリケーションからのスパンまたはトレース
| `"what's the weather"` | 入力または出力に`what's the weather`という文字列を含むエージェント、ワークフロー、または LLM のスパン|

### 評価クエリ{#evaluation-queries}

`@evaluation`属性を使用して、[評価][3]の結果に基づいてスパンまたはトレースを検索します。

#### 評価{#evaluations}
[評価][4]の結果に基づいてスパンを検索できます。例えば、`user_mood`という名前の評価があり、そのカテゴリ値が`happy`、`sad`、`tired`である場合、`@evaluation.user_mood.value:happy`というクエリを使用できます。

| クエリ| 一致|
| ----- | ----- |
| `@evaluation.user_satisfaction.value:>5` | `user_satisfaction` |という評価で 5 より高いスコアを獲得したスパンまたはトレース
| `@evaluation.user_mood.value:happy` | `happy`、`sad`、`tired` |というカテゴリ値を持つ`user_mood`という評価において`happy`と評価されたスパンまたはトレース

### フィードバッククエリ{#feedback-queries}

`@feedback`属性を使用して、送信された[エンドユーザーフィードバック][8]に基づいてスパンまたはトレースを検索します。例えば、ユーザーが`user_satisfaction`というラベルで`thumbs_up`または`thumbs_down`というカテゴリ値のフィードバックを送信している場合、`@feedback.user_satisfaction.value:thumbs_down`というクエリを使用できます。

<div class="alert alert-info">フィードバッククエリは、Trace Explorer でのみ利用できます。フィードバックによるフィルタリングは、HTTP API では利用できません。</div>

| クエリ| 一致|
| ----- | ----- |
| `@feedback.user_satisfaction.value:thumbs_down` | `user_satisfaction` |というフィードバックラベルに対して「低評価」を受け取ったスパンまたはトレース
| `@feedback.user_comment.assessment:fail` | `user_comment` |というフィードバックラベルに対して評価が「失敗」となったスパンまたはトレース
| `@feedback.user_score.value:<2` | `user_score` |というフィードバックラベルに対してスコアが 2 未満のスパンまたはトレース

### メタデータクエリ{#metadata-queries}

`@meta`属性を使用して、メタデータ情報でスパンを検索します。

| クエリ| 一致|
| ----- | ----- |
| `@meta.span.kind:llm` | [_スパンの種類_][5]が`llm`のスパン。|
| `@meta.model_provider:openai` | モデルプロバイダーが OpenAI であるスパンまたはトレース |
| `@meta.model_name:gpt-4.1` | モデルが GPT-4.1 であるスパンまたはトレース |

#### カスタムメタデータ {#custom-metadata}

インストルメンテーション中に付加された [カスタムメタデータフィールド][7] でスパンやトレースをクエリできます。カスタムメタデータフィールドには `@meta.metadata.<key>` からアクセスできます。

| クエリ | 一致 |
| ----- | ----- |
| `@meta.metadata.config.debug_mode:false` | カスタムメタデータフィールド `config.debug_mode` が `false` | に設定されているスパンまたはトレース
| `@meta.metadata.job_id:job_14fb81c3` | カスタムメタデータフィールド `job_id` が `job_14fb81c3` | に設定されているスパンまたはトレース

### トレースレベルのクエリ {#trace-level-queries}

ネストされたスパンの属性に基づいてトレースを検索するには、`@child` 属性を使用します。

| クエリ | 一致 |
| ----- | ----- |
| `@child.@evaluation.hallucination.value:"hallucination found"` | ハルシネーションが発生しているサブスパンを含むトレース |
| `@child.@meta.span.kind:retrieval AND @meta.span.kind:workflow`| 検索スパンを含むワークフロートレース |

`@trace` 属性を使用すると、推定総コスト、LLM 呼び出し数、ツール数などのトレースレベルの情報にアクセスできます。

| クエリ | 一致 |
| ----- | ----- |
| `@trace.llm_calls:>3` | 3 回を超える LLM 呼び出しを含むトレース |
| `@trace.tool_calls:>=4` | 4 回以上のツール呼び出しを含むトレース |
| `@trace.number_of_tools:<5` | 5 種類未満のツールを呼び出すトレース |

## ライブモード {#live-mode}

<div class="alert alert-info">ライブモードはプレビュー版です。</div>

ライブモードを使用すると、Datadog は LLM アプリケーションから送信されたスパンを、インデックス化される前に即座に表示します。過去 15 分間(ローリングウィンドウ)に取り込まれたすべてのスパンが利用可能で、これには[トレースサンプリング][10]や[タグベースのサンプリングルール][11]によって後で破棄されるスパンも含まれます。15 分経過後は、サンプリングによって保持されたスパンのみを検索できます。

**注**: ライブモードには、APM トレースとともに送信されたスパンのみが表示されます。Datadog Agent 経由でデータを送信する場合、[APM 取り込みサンプリング][12]で保持されなかったトレースのスパンは、別のインテークを通じて Datadog に送信されます。これらのスパンはライブモードには表示されませんが、インデックス化された後に Trace Explorer で確認できます。エージェントレスモードでは、すべてのスパンが APM トレースとともに送信されます。

ライブモードを使用して、デプロイのロールアウトを監視したり、新しいインストルメンテーションがレポートしていることを確認したり、テストセッションの進行状況をリアルタイムで追跡したりできます。

[Trace Explorer][1] の右上隅にある時間セレクターを使用して、ライブモードとインデックス化されたスパンの検索を切り替えます。ライブモードは、稲妻アイコンでマークされた{{< ui >}}15 minutes{{< /ui >}}オプションです。その他のオプションでは、インデックス化されたスパンを検索します。

### 要件{#requirements}

ライブモードには、Datadog Agent またはエージェントレスモードで使用する Python ddtrace SDK (`ddtrace` 4.11.0 以降)が必要です。他の SDK および[OpenTelemetry インストルメンテーション][9]によるスパンは、インデックス化とサンプリングが行われた後にのみ Trace Explorer に表示でき、ライブモードでは表示できません。

**注**: ライブモードでは、ddtrace SDK が `v0.4` トレース API を使用して APM トレースを送信する必要があります。ライブモードは、`v0.5` トレース API ではサポートされていません。

### 制限事項{#limitations}

ライブモードは、Datadogがインジェスト後にスパンをエンリッチする前にスパンを読み取ります。その結果、ライブモードでは以下のフィールドをサポートしません: 

- [評価](#evaluation-queries) (`@evaluation.*`)および[エンドユーザーフィードバック][8] (`@feedback.*`)。
- [トレースレベルの属性](#trace-level-queries) (`@trace.*` および `@child.*`)。{{< ui >}}Traces{{< /ui >}}ビューはライブモードでも機能し、ルートスパンを一覧表示します。

ライブモードがオンの間、Trace Explorer はこれらのファセットと列を非表示にします。これらのフィールドをクエリするには、15 分より長い時間範囲を選択します。

ライブモードはベストエフォート型です: 

- 大きなスパンの入力や出力などの長い文字列値は、ライブモードでは切り捨てられる可能性があります。完全な値は、スパンがインデックス化された後に利用可能になります。
- 大きなトレースや、終了から 15 分以上経過して到着したトレースは、ライブモードで表示されない場合があります。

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
[9]: /ja/llm_observability/instrument/otel_instrumentation/
[10]: /ja/llm_observability/instrument/sdk/#trace-sampling
[11]: /ja/llm_observability/instrument/sdk/#tag-based-sampling-rules
[12]: /ja/tracing/trace_pipeline/ingestion_mechanisms/