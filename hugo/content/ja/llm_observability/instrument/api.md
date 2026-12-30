---
aliases:
- /ja/tracing/llm_observability/api
- /ja/llm_observability/api
- /ja/llm_observability/setup/api
- /ja/llm_observability/instrumentation/api/
description: あらゆる言語のアプリケーションから Datadog に LLM トレースおよびスパンを送信するために使用される、Agent Observability
  HTTP API のリファレンスドキュメントです。
further_reading:
- link: https://www.datadoghq.com/blog/llm-otel-semantic-convention
  tag: ブログ
  text: Datadog LLM Observability は、OpenTelemetry GenAI セマンティック規約をネイティブにサポートしています。
- link: https://www.datadoghq.com/blog/llm-prompt-tracking
  tag: ブログ
  text: Datadog LLM Observability を使用して、LLM プロンプトを追跡、比較、最適化します。
title: HTTP API リファレンス
---
## 概要 {#overview}

Agent Observability HTTP API は、開発者が LLM 関連のトレースとスパンを Datadog に送信するためのインターフェースを提供します。アプリケーションが Python、Node.js、または Java で記述されている場合は、[Agent Observability SDK 群][1]を使用できます。

この API は、24 時間以内のタイムスタンプを持つスパンを受け入れるため、遅延データの限定的なバックフィルが可能です。

## スパン API {#spans-api}

このエンドポイントを使用して、Datadog にスパンを送信します。利用可能なスパンの種類に関する詳細については、[スパンの種類][2]を参照してください。

エンドポイント
: `https://api.{{< region-param key="dd_site" code="true" >}}/api/intake/llm-obs/v1/trace/spans`

メソッド
: `POST`

### リクエスト {#request}

#### ヘッダー (必須) {#headers-required}
- `DD-API-KEY=<YOUR_DATADOG_API_KEY>`
- `Content-Type="application/json"`

#### ボディデータ (必須) {#body-data-required}

{{< tabs >}}
{{% tab "モデル" %}}
| フィールド | 型 | 説明                  |
|-------|------------------------------|------|
| data [*必須*]|  [SpansRequestData](#spansrequestdata) | リクエストボディへのエントリポイントです。 |
{{% /tab %}}

{{% tab "例" %}}
{{< code-block lang="json" >}}
{
  "data": {
    "type": "span",
    "attributes": {
      "ml_app": "weather-bot",
      "session_id": "1",
      "feedback_join_key": "weather-request-123",
      "tags": [
        "service:weather-bot",
        "env:staging",
        "user_handle:example-user@example.com",
        "user_id:1234"
      ],
      "spans": [
        {
          "parent_id": "undefined",
          "trace_id": "<TEST_TRACE_ID>",
          "span_id": "<AGENT_SPAN_ID>",
          "name": "health_coach_agent",
          "meta": {
            "kind": "agent",
            "input": {
              "value": "What is the weather like today and do i wear a jacket?"
            },
            "output": {
              "value": "It's very hot and sunny, there is no need for a jacket"
            }
          },
          "start_ns": 1713889389104152000,
          "duration": 10000000000
        },
        {
          "parent_id": "<AGENT_SPAN_ID>",
          "trace_id": "<TEST_TRACE_ID>",
          "span_id": "<WORKFLOW_ID>",
          "name": "qa_workflow",
          "meta": {
            "kind": "workflow",
            "input": {
              "value": "What is the weather like today and do i wear a jacket?"
            },
            "output": {
              "value":  "It's very hot and sunny, there is no need for a jacket"
            }
          },
          "start_ns": 1713889389104152000,
          "duration": 5000000000
        },
        {
          "parent_id": "<WORKFLOW_SPAN_ID>",
          "trace_id": "<TEST_TRACE_ID>",
          "span_id": "<LLM_SPAN_ID>",
          "name": "generate_response",
          "meta": {
            "kind": "llm",
            "input": {
              "messages": [
                {
                  "role": "system",
                  "content": "Your role is to ..."
                },
                {
                  "role": "user",
                  "content": "What is the weather like today and do i wear a jacket?"
                }
              ]
            },
            "output": {
              "messages": [
                {
                  "content": "It's very hot and sunny, there is no need for a jacket",
                  "role": "assistant"
                }
              ]
            }
          },
          "start_ns": 1713889389104152000,
          "duration": 2000000000
        }
      ]
    }
  }
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

### レスポンス {#response}
リクエストが成功した場合、API はネットワークコード 202 と空のボディを返します。

### API 標準 {#api-standards}

#### エラー {#error}
| フィールド   | 型   | 説明        |
|---------|--------|--------------------|
| message | string | エラーメッセージです。|
| stack   | string | スタックトレースです。  |
| type    | string | エラーの種類です。   |

#### IO {#io}
| フィールド   | 型   | 説明  |
|---------|--------|--------------|
| value   | string | 入力または出力の値です。設定されていない場合、この値はメッセージまたはドキュメントから推論されます。|
| messages| [[Message](#message)] | メッセージのリストです。LLM スパンにのみ使用してください。|
| documents| [[Document](#document)] | ドキュメントのリストです。検索スパンの出力としてのみ使用してください。|
| prompt | [Prompt](#prompt) | LLM 入力に使用されるテンプレートと変数を含む、構造化されたプロンプトメタデータです。これは LLM スパンの入力 IO にのみ使用してください。|
| embedding | [float] | 埋め込み値のリスト。|
| parameters | Dict[key (string), value] | 入力または出力の追加パラメータ。|


**注**: LLM スパンに対して `input.messages` のみが設定されている場合、Datadog は `input.messages` から `input.value` を推論し、以下の推論ロジックを使用します。

1. `role=user` を含むメッセージが存在する場合、最後のメッセージの内容が `input.value` として使用されます。
1. `user` ロールのメッセージが存在しない場合、`input.value` はロールに関係なく、すべてのメッセージのコンテンツフィールドを連結することによって推論されます。

#### メッセージ {#message}

| フィールド                | 型   | 説明              |
|----------------------|--------|--------------------------|
| content [*必須*] | string | メッセージの本文。|
| role                 | string | エンティティのロール。 |
| tool_calls | [[ToolCall](#toolcall)] | このメッセージで行われたツール呼び出しのリスト。|
| tool_results | [[ToolResult](#toolresult)] | このメッセージにおけるツール実行結果のリスト。|
| audio_parts | [[AudioPart](#audiopart)] | このメッセージに添付されたオーディオセグメントのリスト。マルチモーダル (音声) LLM スパンに使用します。|
| image_parts | [[ImagePart](#imagepart)] | このメッセージに添付された画像セグメントのリスト。マルチモーダル (視覚) LLM スパンに使用します。|

#### ドキュメント {#document}
| フィールド                | 型   | 説明              |
|----------------------|--------|--------------------------|
| text | string | ドキュメントのテキスト。|
| name    | string | ドキュメントの名前。 |
| score | float | このドキュメントに関連付けられたスコア。|
| id    | string | このドキュメントのIDです。 |
| ranking | integer | このドキュメントの順位です。|
| metadata | Dict[key (string), value] | このドキュメントの追加メタデータです。|

#### ToolCall {#toolcall}

| フィールド | 型 | 説明 |
|-------|------|-------------|
| name | string | 呼び出されているツールの名前です。|
| arguments | Dict[key (string), value] | ツールに渡される引数です。|
| tool_id | string | このツール呼び出しの一意の識別子です。|
| type | string | ツール呼び出しの種類です。|

#### ToolResult {#toolresult}

| フィールド | 型 | 説明 |
|-------|------|-------------|
| name | string | 呼び出されたツールの名前です。|
| result | string | ツールによって返された結果です。|
| tool_id | string | 対応するツール呼び出しと一致する一意の識別子です。|
| type | string | ツール結果の種類です。|

#### AudioPart {#audiopart}

メッセージ内のオーディオセグメントです。サポートされている形式とサイズ制限については、[マルチモーダルのサポート][6]を参照してください。

| フィールド | 型 | 説明 |
|-------|------|-------------|
| mime_type [*必須*] | string | オーディオのメディアタイプ (`audio/wav` や `audio/mpeg` など)。|
| content [*必須*] | string | メッセージにインラインで含まれる、base64 エンコードされた音声。|

#### ImagePart {#imagepart}

メッセージ内の画像。サポートされている形式とサイズ制限については、[マルチモーダルのサポート][6]を参照してください。

| フィールド | 型 | 説明 |
|-------|------|-------------|
| mime_type [*必須*] | string | 画像のメディアタイプ (例: `image/png` または `image/jpeg`)。|
| content [*必須*] | string | メッセージにインラインで含まれる、base64 エンコードされた画像。|

#### ToolDefinition {#tooldefinition}

| フィールド | 型 | 説明 |
|-------|------|-------------|
| name | string | ツールの名前。|
| description | string | ツールが何を行うかの説明。|
| schema | Dict[key (string), value] | ツールのパラメータを定義するスキーマ。|

#### SpanField {#spanfield}

| フィールド | 型 | 説明 |
|-------|------|-------------|
| kind | string | スパンフィールドの種類。|

#### Prompt {#prompt}

<div class="alert alert-info">Agent Observability は、 <code>template</code> または <code>chat_template</code> の値が更新されると、テンプレートの新しいバージョンを登録します。呼び出し間で入力が変わることが予想される場合は、動的な部分を変数に抽出します。</div>

{{< tabs >}}
{{% tab "モデル" %}}
| フィールド                | 型   | 説明              |
|----------------------|--------|--------------------------|
| id    | string | このプロンプトテンプレートの論理識別子です。`ml_app`ごとに一意である必要があります。 |
| name | string | 人が読んで理解できるプロンプト名です。|
| version | string | プロンプトのバージョンタグです (例: "1.0.0")。指定されていない場合、Agent Observability はテンプレートの内容のハッシュを計算してバージョンを自動的に生成します。|
| template | string | 単一の文字列によるテンプレート形式です。プレースホルダー構文を使用します (例: `{{variable_name}}`) to embed variables. This should not be set with `chat_template`. |
| chat_template | [[Message]](#message) | Multi-message template form. Use placeholder syntax (like `{{variable_name}}`) to embed variables in message content. This should not be set with `template`.|
| variables | Dict[key (string), string] | テンプレートのレンダリングに使用される変数です。キーはテンプレート内のプレースホルダー名に対応します。|
| query_variable_keys | [string] | ユーザーのクエリを含む変数キーです。ハルシネーション検出に使用されます。|
| context_variable_keys | [string] | グラウンドトゥルースまたはコンテキストコンテンツを含む変数キーです。ハルシネーション検出に使用されます。|
| tags | Dict[key (string), string] | プロンプト実行に付与するタグです。|

{{% /tab %}}
{{% tab "例" %}}
{{< code-block lang="json" >}}
{
  "id": "translation-prompt",
  "chat_template": [
    {
      "role": "system",
      "content": "You are a translation service. You translate to {{language}}."
    }, {
      "role": "user",
      "content": "{{user_input}}"
    }
  ],
  "variables": {
    "language": "french",
    "user_input": "<USER_INPUT_TEXT>"
  }
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

#### Meta {#meta}
| フィールド       | 型              | 説明  |
|-------------|-------------------|--------------|
| kind [*必須*]    | string | [スパンの種類][2]: `"agent"`、`"workflow"`、`"llm"`、`"tool"`、`"task"`、`"embedding"`、または `"retrieval"`。     |
| error       | [Error](#error)             | スパンに関するエラー情報です。             |
| input       | [IO](#io)                | スパンの入力情報です。              |
| output      | [IO](#io)                | スパンの出力情報です。             |
| metadata                 | Dict[key (string), value] (値は float、bool、または string) | 入力や出力に関連しないスパンに関するデータです。例えば、LLM (大規模言語モデル) スパンに対して `temperature` と `max_tokens` を渡すことができます。|
| model_name | string | LLM スパンに使用されるモデルの名前です。|
| model_provider | string | LLM スパンに使用されるモデルのプロバイダーです。|
| model_version | string | LLM スパンに使用されるモデルのバージョンです。|
| embedding_for_prompt_idx | integer | 埋め込みが計算されたプロンプトのインデックスです。|
| span | [SpanField](#spanfield) | スパンフィールド情報です。|
| tool_definitions | [[ToolDefinition](#tooldefinition)] | 利用可能なツール定義のリストです。|
| expected_output | [IO](#io) | 期待される出力情報です。|
| intent | string | スパンのインテントです。|

#### メトリクス {#metrics}

スパンに対して収集するメトリクスの辞書です。キーはメトリクス名 (文字列)、値はメトリクス値 (float64 ポインター) です。一般的なメトリクスには以下が含まれます。
- `input_tokens` - 入力トークン数 (LLM スパン)
- `output_tokens` - 出力トークン数 (LLM スパン)
- `total_tokens` - 合計トークン数 (LLM スパン)
- `non_cached_input_tokens` - キャッシュされていない入力トークン数 (LLM スパン)
- `cache_read_input_tokens` - キャッシュから読み取った入力トークン数 (LLM スパン)
- `cache_write_input_tokens` - キャッシュに書き込んだ入力トークン数 (LLM スパン)
- `reasoning_output_tokens` - 推論トークン数 (LLM スパン)
- `time_to_first_token` - 最初の出力トークンまでの時間 (s) (ストリーミング LLM、ルートスパン)
- `time_per_output_token` - 出力トークンあたりの時間 (s) (ストリーミング LLM、ルートスパン)
- `input_cost` - 入力コスト (ドル) (LLM および埋め込みスパン)
- `output_cost` - 出力コスト (ドル) (LLM スパン)
- `total_cost` - 合計コスト (ドル) (LLM スパン)
- `non_cached_input_cost` - キャッシュされていない入力のコスト (ドル) (LLM スパン)
- `cache_read_input_cost` - キャッシュから読み取った入力のコスト (ドル) (LLM スパン)
- `cache_write_input_cost` - キャッシュに書き込んだ入力のコスト (ドル) (LLM スパン)
- `reasoning_output_cost`- 推論出力のコスト (ドル) (LLM スパン)

型: `Dict[key (string), float64]`

#### スパン {#span}

| フィールド       | 型              | 説明         |
|-------------|-------------------|---------------------|
| name [*必須*]       | string            | スパンの名前。         |
| span_id [*必須*]     | string            | スパン固有の ID (識別子)。      |
| trace_id  [*必須*]   | string            | 同じトレース内のすべてのスパンで共有される一意の ID。    |
| parent_id  [*必須*]    | string | スパンの直接の親の ID。スパンがルートスパンである場合、`parent_id` は `undefined` である必要があります。|
| start_ns [*必須*]     | uint64            | スパンの開始時刻 (ns)。    |
| duration  [*必須*]     | float64           | スパンの継続時間 (ns)。         |
| meta [*必須*]         | [Meta](#meta)              | スパンに関連する主要なコンテンツ。      |
| status      | string            | エラーステータス (`"ok"` または `"error"`)。デフォルトは `"ok"` です。     |
| apm_trace_id | string      | 関連付けられた APM トレースの ID。デフォルトでは `trace_id` フィールドと一致します。  |
| metrics     | Dict[key (string), float64]           | 収集する Datadog メトリクス。一般的なメトリクス名については、[Metrics](#metrics) を参照します。        |
| session_id  | string     | スパンの `session_id`。最上位の `session_id` フィールドを上書きします。   |
| feedback_join_key | string | フィードバックをこのスパンに関連付けるために使用する顧客定義のキー。最上位の `feedback_join_key` フィールドを上書きします。詳細については、[End-User Feedback][4] を参照してください。|
| tags        | [[Tag](#tag)] | この特定のスパンに適用するタグのリスト。      |
| service | string | サービス名。|
| ml_app | string | このスパンの LLM アプリケーション名。最上位の `ml_app` フィールドを上書きします。|

#### SpansRequestData {#spansrequestdata}
| フィールド      | 型                          | 説明                                |
|------------|-------------------------------|--------------------------------------------|
| type [*必須*]        | string                        | リクエストの識別子。`span` に設定します。|
| attributes [*必須*]  | [SpansPayload](#spanspayload) | リクエストの本文。 |

#### SpansPayload {#spanspayload}
| フィールド    | 型                | 説明  |
|----------|---------------------|--------------|
| ml_app [*必須*] | string              | LLM アプリケーション名。[アプリケーションの命名ガイドライン](#application-naming-guidelines) を参照します。    |
| spans [*必須*]  | [[Span](#span)] | スパンのリスト。          |
| tags                | [[Tag](#tag)]   | 各スパンに適用する最上位のタグのリスト。       |
| session_id          | string              | スパンのリストが属するセッション。個々のスパンで上書きまたは設定することも可能です。|
| feedback_join_key   | string              | フィードバックをペイロード内のスパンに関連付けるために使用する顧客定義のキー。個々のスパンで上書きまたは設定することも可能です。詳細については、[End-User Feedback][4] を参照してください。|

#### Tag {#tag}

タグは文字列のリストとして指定する必要があります(例: `["user_handle:dog@gmail.com", "app_version:1.0.0"]`)。これらは、スパンを取り巻くコンテキスト情報を保存するためのものです。

タグの詳細については、[Getting Started with Tags][3] を参照します。

#### アプリケーションの命名ガイドライン {#application-naming-guidelines}

アプリケーション名(`DD_LLMOBS_ML_APP` の値)は、小文字の Unicode 文字列である必要があります。以下の文字を含めることができます: 

- 英数字
- アンダースコア
- マイナス記号
- コロン
- ピリオド
- スラッシュ

名前は最大 193 文字で、アンダースコアを連続させたり、末尾に付けたりすることはできません。

## Evaluations API {#evaluations-api}

<div class="alert alert-info">カスタム評価器の構築に関する包括的な例とガイダンスについては、<a href="/llm_observability/investigate/evaluations/evaluation_developer_guide/">Evaluator Developer Guide</a> を参照します。</div>

このエンドポイントを使用して、評価とエンドユーザーからのフィードバックを Datadog に送信します。評価は、スパン、トレース、またはセッションに関連付けることができます。エンドユーザーからのフィードバックは、スパン、トレース、セッション、または顧客定義のフィードバック結合キーに関連付けることができます。

エンドポイント
: `https://api.{{< region-param key="dd_site" code="true" >}}/api/intake/llm-obs/v2/eval-metric`

メソッド
: `POST`

`eval_scope` フィールドを使用して、評価の粒度を設定します: 

- **`span`** (デフォルト): 評価は特定のスパンに関連付けられます。`join_on` を使用して、タグのキーと値のペア、またはスパン ID とトレース ID の組み合わせで対象のスパンを特定します。
- **`trace`**: 評価はトレース全体に関連付けられます。`join_on` を使用して、トレースのルートスパンを特定します。
- **`session`**: 評価はセッションに関連付けられます。`join_on` の代わりに `session_id` を指定します。

フィードバックを送信するには、`event_kind` を `feedback` に設定します。フィードバックイベントには `submitter.id` を含め、`join_on` を省略し、対象フィールドとして `span_id`、`trace_id`、`session_id`、`feedback_join_key` のいずれか 1 つだけを指定する必要があります。`eval_scope` を省略した場合、Datadog は対象フィールドからその値を推測します。

フィードバックが単一のスパン、トレース、セッションではなく、インシデント ID、レポート ID、タスク ID、リリースチェック ID などの外部エンティティに適用される場合は、`feedback_join_key` を使用します。フィードバックを関連するテレメトリとともに表示するには、[Spans API](#spans-api) で関連するスパンを送信する際、または [Enriching spans][5] を通じて `feedback_join_key:incident-1234` タグを追加する際に、同じ `feedback_join_key` を関連するスパンに設定します。

フィードバックからダッシュボードウィジェットを作成するには、評価の場合と同様にウィジェットを作成し、フィルター `@event_kind:feedback` を追加します。

<div class="alert alert-info">フィードバックによるスパン、トレース、セッションのフィルタリングは、HTTP API では利用できません。低評価のフィードバックがあるトレースのみを検索する場合など、フィードバックでフィルタリングするには、<a href="/llm_observability/investigate/querying/#feedback-queries">Trace Explorer</a> を使用します。ダッシュボードでフィードバックを分析するには、ウィジェットのスコープを <code>@event_kind:feedback</code>.</div>

### リクエスト {#request-1}

#### ヘッダー（必須） {#headers-required-1}
- `DD-API-KEY=<YOUR_DATADOG_API_KEY>`
- `Content-Type="application/json"`

#### 本文データ（必須） {#body-data-required-1}

{{< tabs >}}
{{% tab "モデル" %}}
| フィールド | 型 | 説明 |
|-------|------------------------------|------|
| data [*必須*]  | [EvalMetricsRequestData](#evalmetricsrequestdata) | リクエスト本文へのエントリポイント。 |
{{% /tab %}}

{{% tab "例" %}}
{{< code-block lang="json" >}}
{
  "data": {
    "type": "evaluation_metric",
    "attributes": {
      "metrics": [
        {
          "eval_scope": "span",
          "join_on": {
            "span": {
              "span_id": "20245611112024561111",
              "trace_id": "13932955089405749200"
            }
          },
          "ml_app": "weather-bot",
          "timestamp_ms": 1609459200,
          "metric_type": "categorical",
          "label": "Sentiment",
          "categorical_value": "Positive"
        },
        {
          "eval_scope": "trace",
          "join_on": {
            "span": {
              "span_id": "20245611112024561111",
              "trace_id": "13932955089405749200"
            }
          },
          "ml_app": "weather-bot",
          "timestamp_ms": 1609479200,
          "metric_type": "score",
          "label": "Accuracy",
          "score_value": 3,
          "assessment": "fail",
          "reasoning": "The response provided incorrect information about the weather forecast."
        },
        {
          "eval_scope": "session",
          "session_id": "abc123def456",
          "ml_app": "weather-bot",
          "timestamp_ms": 1609479200,
          "metric_type": "boolean",
          "label": "Topic Relevancy",
          "boolean_value": true
        },
        {
          "eval_scope": "span",
          "join_on": {
            "tag": {
              "key": "msg_id",
              "value": "1123132"
            }
          },
          "ml_app": "weather-bot",
          "timestamp_ms": 1609479200,
          "metric_type": "json",
          "label": "Custom Evaluation",
          "json_value": {
            "verdict": "pass",
            "confidence": 0.95,
            "is_valid": true,
            "metrics": {
              "accuracy": 0.92,
              "precision": 0.88
            },
            "passed_checks": ["coherence", "relevance", "factuality"]
          }
        },
        {
          "event_kind": "feedback",
          "feedback_join_key": "weather-request-123",
          "ml_app": "weather-bot",
          "timestamp_ms": 1765990800016,
          "metric_type": "text",
          "label": "user_comment",
          "text_value": "The response did not answer whether I needed a jacket.",
          "assessment": "fail",
          "submitter": {
            "id": "user-123",
            "type": "user"
          }
        }
      ]
    }
  }
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

### レスポンス {#response-1}

{{< tabs >}}
{{% tab "モデル" %}}
| フィールド   | 型                        | 説明                              | 保証 |
|---------|-----------------------------|------------------------------------------|------------|
| ID      | string                      | 送信時に生成されるレスポンス UUID。| はい        |
| metrics | [[EvalMetric](#evalmetric)] | 評価またはフィードバックイベントのリスト。| はい        |
{{% /tab %}}

{{% tab "例" %}}
{{< code-block lang="json" >}}
{
  "data": {
    "type": "evaluation_metric",
    "id": "456f4567-e89b-12d3-a456-426655440000",
    "attributes": {
      "metrics": [
        {
          "id": "d4f36434-f0cd-47fc-884d-6996cee26da4",
          "eval_scope": "span",
          "join_on": {
            "span": {
              "span_id": "20245611112024561111",
              "trace_id": "13932955089405749200"
            }
          },
          "ml_app": "weather-bot",
          "timestamp_ms": 1609459200,
          "metric_type": "categorical",
          "label": "Sentiment",
          "categorical_value": "Positive"
        },
        {
          "id": "cdfc4fc7-e2f6-4149-9c35-edc4bbf7b525",
          "eval_scope": "trace",
          "join_on": {
            "span": {
              "span_id": "20245611112024561111",
              "trace_id": "13932955089405749200"
            }
          },
          "ml_app": "weather-bot",
          "timestamp_ms": 1609479200,
          "metric_type": "score",
          "label": "Accuracy",
          "score_value": 3,
          "assessment": "fail",
          "reasoning": "The response provided incorrect information about the weather forecast."
        },
        {
          "id": "haz3fc7-g3p2-1s37-8m12-ndk4hbf7a522",
          "eval_scope": "session",
          "session_id": "abc123def456",
          "ml_app": "weather-bot",
          "timestamp_ms": 1609479200,
          "metric_type": "boolean",
          "label": "Topic Relevancy",
          "boolean_value": true
        },
        {
          "id": "abc1234-h4i5-6j78-9k01-lmn2opq3rst4",
          "eval_scope": "span",
          "join_on": {
            "tag": {
              "key": "msg_id",
              "value": "1123132"
            }
          },
          "ml_app": "weather-bot",
          "timestamp_ms": 1609479200,
          "metric_type": "json",
          "label": "Custom Evaluation",
          "json_value": {
            "verdict": "pass",
            "confidence": 0.95,
            "is_valid": true,
            "metrics": {
              "accuracy": 0.92,
              "precision": 0.88
            },
            "passed_checks": ["coherence", "relevance", "factuality"]
          }
        },
        {
          "id": "fedbk34-h4i5-6j78-9k01-lmn2opq3rst4",
          "event_kind": "feedback",
          "eval_scope": "external",
          "feedback_join_key": "weather-request-123",
          "ml_app": "weather-bot",
          "timestamp_ms": 1765990800016,
          "metric_type": "text",
          "label": "user_comment",
          "text_value": "The response did not answer whether I needed a jacket.",
          "assessment": "fail",
          "submitter": {
            "id": "user-123",
            "type": "user"
          }
        }
      ]
    }
  }
}
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

### API 標準 {#api-standards-1}

#### 属性 {#attributes}

| フィールド   | 型         | 説明                                         |
|---------|--------------|-----------------------------------------------------|
| metrics [*必須*] | [[EvalMetric](#evalmetric)] | 評価またはフィードバックイベントのリスト。|
| tags        | [[Tag](#tag)] | ペイロード内のすべての評価またはフィードバックイベントに適用するタグのリスト。|

#### EvalMetric {#evalmetric}

| フィールド                                                              | 型                | 説明                                                                                            |
|--------------------------------------------------------------------|---------------------|--------------------------------------------------------------------------------------------------------|
| ID                                                                 | string              | 評価メトリクスの UUID(汎用一意識別子)(送信時に生成されます)。                                                   |
| event_kind                                                         | string              | イベントの種類。受け入れ可能な値は`"evaluation"`および`"feedback"`です。省略した場合は`"evaluation"`がデフォルトになります。|
| eval_scope                                                         | string              | イベントの粒度: `"span"`(評価のデフォルト)、`"trace"`、`"session"`、または `feedback_join_key` をターゲットとするフィードバックの場合は `"external"`。フィードバックの場合、これは省略可能であり、ターゲットフィールドから推論されます。|
| join_on [*スパンスコープおよびトレーススコープの評価に必須*]          | [[JoinOn](#joinon)] | 評価をスパンまたはトレースに結合する方法。`eval_scope`が`"span"`または`"trace"`である評価の場合に必須です。フィードバックとセッション評価では指定しません。|
| span_id                                                            | string              | フィードバックの場合、そのフィードバックに関連付けられたスパンの ID。フィードバックのターゲットフィールドの 1 つとして使用します。|
| trace_id                                                           | string              | フィードバックの場合、そのフィードバックに関連付けられたトレースの ID。フィードバックのターゲットフィールドの 1 つとして使用します。|
| session_id [*セッションスコープの評価に必須*]              | string              | イベントに関連付けられたセッション ID。`eval_scope`が`"session"`である評価の場合に必須です。フィードバックの場合は、これをフィードバックのターゲットフィールドの 1 つとして使用します。フィードバック以外の `eval_scope` が `"span"` または `"trace"` の場合は指定しません。|
| feedback_join_key                                                  | string              | フィードバックの場合、単一のスパン、トレース、またはセッションではなく、外部エンティティに適用されるフィードバックに対して顧客が定義したキー。評価の場合は指定しません。|
| submitter [*フィードバックに必須*]                                | [Submitter](#submitter) | フィードバックを送信したユーザー、エージェント、またはその他のエンティティ。|
| timestamp_ms [*必須*]                                          | int64               | リクエストの送信時刻を表す、ミリ秒単位の UTC(協定世界時) UNIX タイムスタンプ。                      |
| ml_app [*必須*]                                                | string              | LLM(大規模言語モデル)アプリケーションの名前。[アプリケーションの命名ガイドライン](#application-naming-guidelines)を参照します。|
| metric_type [*必須*]                                           | string              | 値の型: `"categorical"`、`"score"`、`"boolean"`、`"json"`、または `"text"`。`"text"`型はフィードバックイベントでのみサポートされています。|
| label [*必須*]                                                 | string              | 提供された評価またはフィードバックの一意の名前またはラベル。                                     |
| categorical_value [*metric_type が "categorical" の場合は必須*] | string              | カテゴリ値を表す文字列。`status`が`"WARN"`または`"ERROR"`の場合は不要です。|
| score_value [*metric_type が "score" の場合は必須*]             | number              | スコア値。`status`が`"WARN"`または`"ERROR"`の場合は不要です。|
| boolean_value [*metric_type が "boolean" の場合は必須*]         | boolean             | ブール値。`status`が`"WARN"`または`"ERROR"`の場合は不要です。|
| json_value [*metric_type が "json" の場合は必須*]               | Dict[key (string), value] | JSON オブジェクトの値。`status`が`"WARN"`または`"ERROR"`の場合は不要です。|
| text_value [*metric_type が "text" の場合は必須*]               | string              | テキスト値。これはフィードバックイベントでのみサポートされており、自由記述のフィードバックに役立ちます。         |
| status                                                             | string              | 評価器の実行結果。受け入れ可能な値は`"OK"`、`"WARN"`、および`"ERROR"`です。`"WARN"` または `"ERROR"` の場合、評価器はスキップされたか実行に失敗しており、型付き値フィールド(`categorical_value`、`score_value` など)は不要です。|
| error                                                              | [EvalMetricError](#evalmetricerror) | 構造化されたエラーの詳細。`status`が`"WARN"`または`"ERROR"`の場合は必須です。|
| assessment                                                         | string              | この評価に対する判定。許容される値は`pass`および`fail`です。                              |
| reasoning                                                          | string              | 評価結果のテキストによる説明。                                                          |
| tags                                                               | [[Tag](#tag)]       | この評価メトリクスに適用するタグのリスト。                                         |

フィードバックイベントでは、`span_id`、`trace_id`、`session_id`、または `feedback_join_key` のいずれか 1 つだけを指定します。`eval_scope` を指定する場合はターゲットフィールドと一致させる必要があり、`span_id` は `"span"` に、`trace_id` は `"trace"` に、`session_id` は `"session"` に、`feedback_join_key` は `"external"` に対応します。

#### Submitter {#submitter}

| フィールド | 型 | 説明 |
|-------|------|-------------|
| id [*必須*] | string | フィードバックを送信したユーザー、エージェント、またはその他のエンティティの識別子。|
| type | string | 送信者のカテゴリ。推奨される値は`user`および`agent`です。|

#### JoinOn {#joinon}

| フィールド      | 型            | 説明  |
|------------|-----------------|--------------|
| span | [[SpanContext](#spancontext)] | スパン ID とトレース ID を使用して、この評価に関連付けられたスパンを一意に識別します。 |
| tag | [[TagContext](#tagcontext)] | タグのキーと値のペアを使用して、この評価に関連付けられたスパンを一意に識別します。|

#### SpanContext {#spancontext}

| フィールド      | 型            | 説明  |
|------------|-----------------|--------------|
| span_id [*必須*] | string | この評価に関連付けられたスパンのスパン ID。10 進数の文字列である必要があります (例: `"20245611112024561111"`)。インストルメンテーション (OpenTelemetry など) で 16 進数のスパン ID が生成される場合は、送信前に 10 進数に変換します。|
| trace_id [*必須*] | string | この評価に関連付けられているスパンのトレース ID です。10 進数の文字列 (例: `"13932955089405749200"`) または 128 ビットのトレース ID 用の 32 文字の小文字の 16 進数文字列である必要があります。|

#### TagContext {#tagcontext}

| フィールド      | 型            | 説明  |
|------------|-----------------|--------------|
| key [*必須*] | string | タグのキー名です。これは、スパンにタグを設定する際に使用したキーと同じである必要があります。 |
| value [*必須*] | string | タグの値です。指定されたタグのキーと値のペアに一致するスパンが、ちょうど1つでなければなりません。|


#### EvalMetricsRequestData {#evalmetricsrequestdata}

| フィールド      | 型            | 説明  |
|------------|-----------------|--------------|
| type [*必須*]      | string | リクエストの識別子です。`evaluation_metric`に設定します。|
| attributes [*必須*] | [[Attributes](#attributes)] | リクエストの本文です。|

#### EvalMetricError {#evalmetricerror}

| フィールド   | 型   | 説明                                                |
|---------|--------|------------------------------------------------------------|
| type    | string | エラーまたは例外の型 (例: `"ValueError"`)。|
| message | string | 人が読めるエラーの説明です。                |
| stack   | string | スタックトレース (利用可能な場合)。                            |

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/setup/sdk/
[2]: /ja/llm_observability/quickstart/terms/
[3]: /ja/getting_started/tagging/
[4]: /ja/llm_observability/investigate/evaluations/end_user_feedback
[5]: /ja/llm_observability/instrument/sdk/?tab=python#enriching-spans
[6]: /ja/llm_observability/instrument/multimodal/