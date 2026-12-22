---
description: AI Gateway のトラフィックにガードレールを適用し、データキャプチャのデフォルト設定とオーバーライドを使用して、記録されるプロンプトとレスポンスの内容を制御します。
further_reading:
- link: /ai_gateway/
  tag: ドキュメント
  text: AI Gateway
- link: /llm_observability/data_governance/access_control/
  tag: ドキュメント
  text: Agent Observability におけるデータアクセス制御
title: AI Gateway におけるセキュリティとデータキャプチャ
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gateway はプレビュー版です。
{{< /callout >}}

開始する前に、[AI Gateway の前提条件](/ai_gateway/getting_started/#prerequisites)を確認します。

## ガードレールの適用 {#apply-guardrails}

ガードレールは、AI Gateway でサポートされている LLM(大規模言語モデル)トラフィックを評価します。ガードレールは [AI Guard ポリシー][ai_guard-1]によって機能し、AI Guard ポリシーをすべてのトラフィックまたはルーティングルールに関連付けます。[**Monitor only**](監視のみ)を使用してポリシーの判定を観察し、その後 [**Block unsafe**](安全でないものをブロック)を選択して判定を適用します。ポリシーは AI Guard が何を検出するかを定義し、ガードレールはどのトラフィックを評価するか、および AI Gateway が結果をどのように処理するかを定義します。

AI Gateway のトラフィックでは、ガードレールの [**AI Gateway Action**](AI Gateway アクション)により、ポリシーの [**Enforcement mode**](適用モード)とは関係なく、`DENY`がリクエストを停止するかどうかが決まります。[**Monitor only**] のガードレールは、ポリシーが [**Block unsafe**] に設定されている場合でも、リクエストの継続を許可します。[**Block unsafe**] のガードレールは、ポリシーが [**Monitor only**] に設定されている場合でも、`DENY`をブロックします。

組織全体にポリシーを適用する前に、まずテスト用のルーティングルールにガードレールを適用します。

### 前提条件 {#prerequisites}

- [AI Gateway の前提条件][ai_guard-2]を完了し、アクセス可能なモデルまたはルーティングルールを構成します。
- ガードレールは、プレビュー期間中、組織ごとに有効になります。{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Guardrails{{< /ui >}}が表示されない場合は、カスタマーサクセスマネージャーにお問い合わせください。
- ガードレールを管理するには、`ai_gateway_config_read`および`ai_gateway_config_write`権限が必要です。ルーティングルールにポリシーをアタッチするには、そのルールに対するViewおよびEditのアクセス権も必要です。
- ポリシーを選択するには、**AI Guard View** (`ai_guard_view`) が必要です。ポリシーを作成または編集するには、**AI Guard Write** (`ai_guard_write`) も必要です。[AI Guard の権限][ai_guard-3]を参照します。
- **AI Gateway の呼び出しに使用する同じ認証情報**で、**AI Gateway Usage** (`ai_gateway_usage`) と **AI Guard Evaluate** (`ai_guard_evaluate`) の両方が許可されている必要があります。呼び出し元のユーザーまたはサービスアカウントと、認証情報のスコープの両方がこれらのアクションを許可している必要があります。管理者の権限では、アプリケーションの認証情報に対する評価アクセス権は付与されません。

### ガードレールのスコープの選択 {#choose-the-guardrail-scope}

| ターゲット | 評価対象のトラフィック |
|---|---|
| **すべて** | ルート固有のガードレールが設定されていないすべての AI Gateway リクエスト。これは組織のデフォルト設定です。|
| **ルート** | 選択したルーティングルールに送信されるリクエスト（`router/support-assistant`など）。|

ルート固有のガードレールは、そのルートの組織デフォルト設定を置き換えます。ポリシーは累積されません。呼び出し元が最初に要求したルーティングルールによってガードレールが決定されます。この選択は、ネストされたルーティングルールやフォールバック先にも適用されます。

### ガードレールを作成 {#create-a-guardrail}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Guardrails{{< /ui >}}][ai_guard-4]に移動し、{{< ui >}}New guardrail{{< /ui >}}をクリックします。
2. {{< ui >}}Target{{< /ui >}}の下で、{{< ui >}}Everything{{< /ui >}}を選択するか、{{< ui >}}Route{{< /ui >}}を選択してルーティングルールを選択します。
3. {{< ui >}}Existing policy{{< /ui >}}を選択します。ポリシーを作成するには:
   1. {{< ui >}}New policy name{{< /ui >}}を入力します。AI Gateway のポリシー名には `datadog-ai-gateway.` プレフィックスが使用されます。
   2. {{< ui >}}Create in AI Guard{{< /ui >}}をクリックしてポリシーエディターを開きます。
   3. ポリシーを構成して保存します。検出設定については、[AI Guard ポリシーの構成][ai_guard-1]を参照します。
   4. ガードレールフォームに戻り、{{< ui >}}Refresh policy list{{< /ui >}}をクリックして、保存したポリシーを選択します。
4. {{< ui >}}AI Gateway Action{{< /ui >}}の下で、{{< ui >}}Monitor only{{< /ui >}}または {{< ui >}}Block unsafe{{< /ui >}}を明示的に選択します。フォームはデフォルトで{{< ui >}}Block unsafe{{< /ui >}}に設定されています。
5. {{< ui >}}Attach policy{{< /ui >}}をクリックします。保存されたターゲットとポリシーを確認し、[ガードレールの検証](#verify-the-guardrail)セクションの手順に従います。

ガードレールを変更するには、同じターゲットにポリシーを再度アタッチします。新しいガードレールが以前のガードレールを置き換えます。新しいリクエストを確認する前に、構成の変更が反映されるまで待ちます。

### アクションの選択 {#choose-an-action}

| アクション| 動作|
|---|---|
[| **Monitor only** | ]サポートされているプロンプトコンテンツを非同期で評価します。ポリシーによる拒否や機密データの検出によって、モデルリクエストがブロックされることはありません。レスポンスは評価されません。|
[| **Block unsafe** | ]モデルを呼び出す前に、サポートされているプロンプトコンテンツを評価します。ポリシーによる拒否は、リクエストをブロックします。また、正常に生成されたバッファリング済みの Chat Completions の出力を、返す前に評価します。|

AI Gateway UI で作成されたガードレールの場合、[**Block unsafe**] は機密データが検出された場合にもリクエストをブロックします。評価器のタイムアウト、ネットワークエラー、またはサーバーエラーによって評価できない場合は、リクエストを拒否します。[**Monitor only**] では、これらの検出結果があった場合や評価器が利用できなかった場合も、リクエストの処理を続行します。

AI Gateway UI 以外で作成されたガードレールでは、機密データの検出や評価器のエラーに関する保存済みの設定が異なる場合があります。UIでポリシーを再度アタッチすると、上記で説明した動作が適用されます。

[**Block unsafe**] では、その他の障害によってもリクエストが完了しない場合があります。これには、評価権限のエラー、サポートされていないコンテンツ、無効な結果、評価ペイロードのサイズ超過、評価器のレート制限などが含まれます。評価の失敗は、ポリシーによる拒否とは異なります。[トラブルシューティング](#troubleshooting)セクションを参照します。

### 評価対象の範囲 {#evaluation-coverage}

| リクエスト API | プロンプト評価 | レスポンス評価 |
|---|---|---|
| OpenAI Chat Completions | バッファリングされたリクエストとストリーミングリクエストでサポートされるプレーンテキストの会話コンテンツ。| [**Block unsafe**] での正常なバッファリング済み出力。|
| OpenAI Responses | バッファリングされたリクエストとストリーミングリクエストでサポートされる明示的なプレーンテキスト入力と指示。| 評価されません。|
| Anthropic Messages | バッファリングされたリクエストとストリーミングリクエストでサポートされるテキスト入力。| 未評価|
| ネイティブ Gemini | 未評価| 未評価|

ストリーミング出力は評価されません。AI Guard は、AI Gateway リクエストのツール定義、ツール呼び出し、ツール結果を評価しません。ツールコンテンツのみを含むリクエストは、サポートされているテキストがないため、評価をスキップできます。画像や音声など、サポートされていないメディアが含まれると、**[Block unsafe](安全でないものをブロック)** ではリクエストが拒否される可能性があります。

モデルのレスポンスが成功したことだけでは、AI Guard がリクエストを評価した証明にはなりません。評価が完了したかどうかは、対応する AI Gateway スパンで確認します。

#### 機密データスキャン{#sensitive-data-scanning}

AI Guard ポリシーで [機密データスキャン][ai_guard-5] を設定します。AI Gateway UI で作成されたガードレールの場合、**[Monitor only](監視のみ)** はブロックせずに検出結果を記録し、**[Block unsafe]** は機密データの検出結果をブロックします。

ガードレールはコンテンツをマスキングしません。許可されたリクエストは、マスキングされたリクエストではありません。AI Guard の [機密データのマスキング][ai_guard-9] は、SDK の直接呼び出しと HTTP API をサポートしています。AI Gateway は、転送するコンテンツにそれらのマスキングを適用しません。

#### データキャプチャと評価{#data-capture-and-evaluation}

[AI Gateway データキャプチャ][ai_guard-6] は、Agent Observability に記録されるプロンプトとレスポンスのコンテンツを制御します。**[Metadata only](メタデータのみ)** でもガードレールは無効にならず、AI Gateway は引き続き、サポートされているコンテンツを評価のために AI Guard に送信します。キャプチャ設定とガードレールのアクションを個別に選択します。

### ガードレールの確認 {#verify-the-guardrail}

合成コンテンツと分離されたルーティングルールを使用します。組織全体のガードレールを変更して適用をテストすることは避けてください。

1. 専用の AI Guard ポリシーを作成します。最後に評価されたメッセージ内の `gatewayguardtest` のような無害なテストキーワードを拒否する [カスタムルール][ai_guard-7] を追加します。
2. **[Monitor only]** を明示的に選択して、ポリシーをテストルートにアタッチします。
3. アプリケーションの認証情報を使用して、バッファリングされた Chat Completions リクエストをテストルートに送信します:

   ```shell
   curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/chat/completions" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
     -d '{
       "model": "router/<TEST_ROUTE_SLUG>",
       "stream": false,
       "messages": [{"role": "user", "content": "Reply with hello."}]
     }'
   ```

4. Confirm the request succeeds. In [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][ai_guard-8], follow the request into Agent Observability and check that prompt evaluation completed with an `ALLOW` decision.
5. Change the last message to `Reply briefly to gatewayguardtest.` and repeat the request. Confirm that the model request continues and prompt evaluation completes with `DENY`. A skipped or failed evaluation does not verify monitoring.
6. Change the guardrail action to **Block unsafe**, save, and repeat the keyword request. For this Chat Completions request, expect HTTP `422` and `guardrail_violation` in both the `X-Ai-Gateway-Error-Code` header and the response's `error.code`. Confirm a completed prompt denial in the matching span.
7. Repeat the harmless request and confirm it still succeeds. This distinguishes selective enforcement from a credential, model-access, or evaluator failure.
8. Remove the temporary rule. To return the target to its previous behavior, attach the policy again with the original action.

Match the route, caller, and timestamp when reviewing evaluation evidence. For streaming, Responses, and Anthropic traffic, verify prompt coverage separately; this procedure does not prove output evaluation for those request types.

### Troubleshooting 

| Symptom | Check |
|---|---|
| The policy is missing from the selector. | Confirm **AI Guard View**, check the `datadog-ai-gateway.` policy-name prefix, and refresh the policy list after saving in AI Guard. |
| Evaluation fails for an application's credential. | Confirm that both the principal and credential scope permit `ai_gateway_usage` and `ai_guard_evaluate`. |
| A request succeeds without an evaluation. | Check the requested route's effective guardrail, supported API and content, and whether the evaluation completed asynchronously. Without a guardrail, AI Guard does not evaluate the request. |
| A request returns `guardrail_violation`. | AI Guard denied evaluated content, or a sensitive-data finding triggered blocking. Inspect the evaluation decision. |
| A request returns `guardrail_unavailable`. | AI Gateway could not complete a required evaluation. Check permission, payload, supported content, and evaluator availability. This code does not mean that unsafe content was detected. |
| A monitoring request is refused. | Check for errors resolving the guardrail or policy. **Monitor only** allows findings from an evaluated policy; it does not bypass configuration errors or other AI Gateway controls. |

When a guardrail refuses an AI Gateway request, OpenAI-compatible requests return HTTP `422` and native Anthropic requests return HTTP `400`. Inspect `X-Ai-Gateway-Error-Code` to distinguish a policy violation from an unavailable evaluation.

## Configure data capture 

AI Gateway records supported inference requests in Agent Observability. Requests rejected before processing, such as authentication failures or malformed request bodies, might not appear there. The data capture mode controls whether a span includes prompt and response content.

There are two capture modes. **Metadata only** can optionally add *capture items*, which are the only extra detail it records. Each item is either *structure* (the shape of the conversation, such as which tools were called and the role of each message) or *counts* (numbers, such as how many tool calls happened or how large the tool results were). No item records conversation text.

| Mode | What is recorded |
|---|---|
| Metadata only (default) | Request and response metadata, such as the model, provider, status, latency, token usage, and cost. No prompt or response content. Optional capture items add structure and counts. |
| Full capture | Everything in Metadata only, plus prompt, response, reasoning, and tool content (tool arguments and results). All capture items apply. |

When a request has no capture setting, or AI Gateway can't read the configuration, the request uses Metadata only with no capture items.

In every mode, a span also records the request's tag values, the caller's email, and, for a failed provider call, the provider's error message.

### Capture items 

Capture items apply only under Metadata only. An item can require other items, because it already reveals what those items record. When you select an item in the UI, AI Gateway also selects what it requires, and clearing an item clears the items that depend on it. The API rejects a set that breaks a dependency.

| Item | Kind | What it adds to the span | Requires |
|---|---|---|---|
| Tool usage counts (`tool_usage`) | Counts | The `tool_call_count` and `tool_result_count` metrics. | None |
| Tool output size (`tool_output_size`) | Counts | The `tool_output_estimated_tokens` and `tool_output_avg_estimated_tokens` metrics, and `tool_output_tokens` on each tool span. | Tool usage counts |
| Tool names (`tool_names`) | Structure | Each tool call and result, with its tool name, ID, and type. No arguments or result text. | Tool usage counts |
| Conversation shape (`conversation_shape`) | Structure | Every message with its role, and no text. | Tool usage counts |
| Input size by role (`input_size_by_role`) | Counts | An `input_estimated_tokens_<ROLE>` metric for each role, such as `system`, `user`, `assistant`, and `tool`. | Tool output size |
| Available tools (`available_tools`) | Structure | The names of the tools the request offered. No descriptions or schemas. | None |
| Generation settings (`generation_settings`) | Counts and structure | Numeric and enumerated settings, such as temperature, max tokens, top p, reasoning effort, and the finish reason. | None |

The following never reach a span under Metadata only, whichever items you select:

- Message, system prompt, and reasoning text
- Tool arguments and tool result text
- Tool descriptions and schemas
- Message IDs, and role names that a caller defined
- Parameters that can carry text, such as stop sequences, response schemas, tool choice, and logit bias

AI Gateway keeps a tool name, ID, or type only if it looks like an identifier (up to 128 letters, digits, and `_.:/-`). It keeps an enumerated request setting only if it is a value a provider defines.

Token counts for these items are estimates at 4 bytes per token, not tokenizer counts, and they don't replace the provider's usage and cost metrics. Tool calls are counted in the response. Tool results are counted since the model's previous turn, so summing a trace counts each result once. If AI Gateway can't decode a request or response, it reports no counts for that side instead of zeros.

AI Gateway also writes the item metrics to span metadata as `capture.<METRIC>`, for example `@meta.metadata.capture.tool_call_count`. The span's `capture.mode` and `capture.metadata` fields record the mode and the items that applied.

### What appears in Agent Observability spans 

| Span detail | Metadata only | Metadata only with items | Full capture |
|---|---|---|---|
| Model, provider, status, latency | {{< X >}} | {{< X >}} | {{< X >}} |
| トークン使用量とコスト | {{< X >}} | {{< X >}} | {{< X >}} |
| ツール呼び出しと結果の数 | | ツール使用回数 | {{< X >}} |
| ツール出力サイズ | | ツール出力サイズ | {{< X >}} |
| ツール名と ID | | ツール名 | {{< X >}} |
| テキストのないメッセージロール | | 会話の構造 | {{< X >}} |
| ロール別の入力サイズ | | ロール別の入力サイズ | {{< X >}} |
| 利用可能なツール名 | | 利用可能なツール | {{< X >}} |
| 生成設定 | | 生成設定 | {{< X >}} |
| プロンプト、応答、推論テキスト | | | {{< X >}} |
| ツールの引数と結果 | | | {{< X >}} |

### 組織のデフォルトとオーバーライドの設定 {#set-the-organization-default-and-overrides}

{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Org defaults{{< /ui >}} で、組織のデフォルトモードと項目を設定します。[Metadata only] の項目を選択するには、{{< ui >}}Metadata only{{< /ui >}} を選択して {{< ui >}}Customize{{< /ui >}} を開きます。

選択したリクエストに異なるモードや異なる項目を適用するには、{{< ui >}}Policies{{< /ui >}} > {{< ui >}}Data capture{{< /ui >}} の下にオーバーライドを作成します。オーバーライドには、名前、リクエストフィルター、モードがあり、[Metadata only] では独自の項目も設定できます。オーバーライドは組織のデフォルトの項目を継承しません。オーバーライドを [Metadata only] に設定して項目を選択しなかった場合、組織のデフォルトで項目が選択されていても、項目は記録されません。

オーバーライドは、ユーザー、チーム、モデル、プロバイダー、またはカスタムタグと一致させることができます。オーバーライド内のすべてのフィルターが一致する必要があり、各フィルターは1つの値を取ります。代替の値に一致させるには、値ごとに個別のオーバーライドを作成します。カスタムタグは、大文字と小文字を区別して、正確な `x-dd-tag-<KEY>` ヘッダー値と一致します。タグキーは小文字で始まり、小文字、数字、アンダースコア、ピリオド、スラッシュ、またはハイフンのみを含む必要があります。AI Gateway は、これ以外の形式のキーを持つヘッダーを無視するため、そのキーに対するオーバーライドは一致しません。モデルおよびプロバイダーのフィルターは、ルーティングルールやフォールバックを通じて到達した宛先を含め、実際の宛先と一致します。

チームキャプチャのオーバーライドを適用するには、`x-ai-gateway-team: <TEAM_SLUG>` ヘッダーでそのチームを指定する必要があります。チームの予算やレート制限とは異なり、チームキャプチャのオーバーライドは、チームメンバーシップのみに基づいてリクエストを照合することはありません。

#### 優先順位 {#precedence}

1. 一致するオーバーライドがない場合は、組織のデフォルトモードと項目が適用されます。
2. 一致するオーバーライドのいずれかが [Metadata only] の場合、組織のデフォルトや他の一致するオーバーライドが [Full capture](フルキャプチャ) であっても、リクエストには [Metadata only] が適用されます。
3. [Metadata only] では、一致するすべての [Metadata only] オーバーライドで選択されている項目のみが適用されます。[Full capture] オーバーライドでは、項目は絞り込まれません。
4. 一致するすべてのオーバーライドが [Full capture] の場合、リクエストには [Full capture] が適用されます。

[Full capture] を有効にする場合、または [Full capture] の対象トラフィックが増える可能性のある変更を行う場合は、変更の確認が求められます。[Metadata only] の項目だけを変更する場合、確認は不要です。

#### 例 {#example}

組織のデフォルトは、{{< ui >}}Tool usage counts{{< /ui >}} を選択した [Metadata only] です。プラットフォームチームは自分たちのデバッグのためにコンテンツ全体を取得したい一方、規制対象のある顧客のトラフィックはマスキングされた状態に保ちたいと考えています。以下のオーバーライドを作成します。

| オーバーライド | フィルター | モード | 項目 |
|---|---|---|---|
| `platform-debug` | チーム: `platform` | [Full capture] | なし |
| `regulated` | カスタムタグ: `customer=acme` | [Metadata only] | ツール使用回数、ツール出力サイズ |

| リクエスト | モードと項目 |
|---|---|
| タグなしの別チーム | [Metadata only]、ツール使用回数 (組織のデフォルト) |
| チーム `platform`、タグなし | [Full capture] (`platform-debug`) |
| チーム `platform`、タグ `customer=acme` | [Metadata only]、ツール使用回数およびツール出力サイズ。両方のオーバーライドが一致し、[Metadata only] オーバーライドが優先されます。[Full capture] オーバーライドでは、項目は絞り込まれません。|
| 他のチーム、タグ `customer=acme` | [Metadata only]、ツール使用回数およびツール出力サイズ (`regulated`) |

チームフィルターに一致させるには `x-ai-gateway-team: platform` ヘッダーを、タグに一致させるには `x-dd-tag-customer: acme` を送信します。

機密性の高いプロンプトやレスポンスを送信する前に、リクエストに適用されるモードを確認してください。

1. 組織のデフォルト設定と、一致するキャプチャのオーバーライドを確認します。
2. ワークロードと同じ呼び出し元、チーム選択、カスタムタグ、モデルまたはルーティングルールを使用して、無害なテストリクエストを送信します。
3. リクエストの AI Gateway スパンを開き、記録されたフィールドを確認します。

### キャプチャされたコンテンツを表示できるユーザーの制限 {#restrict-who-can-view-captured-content}

データキャプチャは、AI Gateway が記録する内容を制御します。データキャプチャは読み取り権限を制御しません。組織内で Agent Observability のトレースを表示できるユーザーなら誰でも AI Gateway スパンを開き、そこにキャプチャされたプロンプトと応答を読み取れます。

ワークロードの [Full capture](フルキャプチャ) を維持しながらスパンを読み取れるユーザーを制限するには、Data Access Control を使用して、そのスパンを [Restricted Dataset](/llm_observability/data_governance/access_control/) に配置します。キャプチャは引き続き機能し、許可を与えたチームやロール以外のユーザーはスパンを表示できません。

Restricted Dataset はタグでスパンを選択します。ワークロードを識別するタグを選択します。

| 境界 | ワークロードでの設定方法 | 注記 |
|---|---|---|
| アプリケーション名 (`ml_app`) | 各リクエストで `x-dd-tag-ml_app: <APPLICATION_NAME>` を送信します。[リクエストをアプリケーションに関連付ける](/ai_gateway/applications/#attribute-requests-to-an-application)を参照してください。| 推奨。ヘッダーがない場合、AI Gateway スパンは `datadog-ai-gateway` を使用します。ただし、呼び出し元が Agent Observability のトレースコンテキストを伝播する場合は、呼び出し元アプリケーションの名前を使用します。`ml_app` フィルターは、そのアプリケーションの評価器の構成と管理対象プロンプトも制限できる唯一のフィルターです。|
| 別のスパンタグ | `x-dd-tag-<KEY>: <VALUE>` を送信します。例: `x-dd-tag-data_scope: restricted`。| トレースのみを制限します。Data Access Control はテレメトリの種類ごとに 1 つのタグキーを使用するため、この方法は組織内のすべての Agent Observability データセットがそのキーを使用している場合にのみ機能します。いずれかのデータセットがすでに `ml_app` を使用している場合は、代わりにアプリケーション名を使用します。|

制限の設定手順:

1. タグと値を選択し、ワークロード内のすべてのリクエストでヘッダーを送信します。値には小文字の英字、数字、ハイフン、アンダースコアを使用します。
2. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Data Access Control{{< /ui >}}](https://app.datadoghq.com/organization-settings/data-access-controls) で Restricted Dataset を作成します。製品として Agent Observability を選択し、タグと値を入力して、スパンを読み取る必要があるチームまたはロールにアクセス権を付与します。Restricted Dataset を作成するには、Datadog Admin ロールまたは `user_access_manage` 権限が必要です。どちらもない場合は、組織の管理者にタグとその値、アクセス権を付与するチームまたはロールを伝えます。
3. テストリクエストを送信し、アクセス権を付与されたチームやロールに属さないユーザーに、そのスパンが表示されないことを確認してもらいます。フィルターがどのスパンにも一致しない Restricted Dataset は、アクセスを何も制限せず、警告も表示しません。

アクセス権はチームやロールに付与されるものであり、個々のユーザーに付与されるものではありません。アクセスを 1 人のユーザーに限定するには、そのユーザーだけが所属し、組織内のほかのユーザーが参加できないチームにアクセス権を付与します。

以下の点に注意してください:

- **タグ付けされたリクエストのみが制限されます。**ヘッダーを省略したリクエストはデフォルトのアプリケーションの下に記録され、トレースを表示できるすべてのユーザーに表示されたままになります。境界外でコンテンツが記録されないように、組織のデフォルトを [Metadata only](メタデータのみ) に維持し、制限対象のワークロードと同じユーザー、チーム、またはカスタムタグに [Full capture] のオーバーライドを作成します。
- **他の製品には、それぞれの制限が必要です。**呼び出し元のアプリケーションが、たとえば OpenTelemetry を通じて同じプロンプトと応答を APM のトレースやカスタムメトリクスにも送信する場合は、それらの製品にも境界が一致する Restricted Dataset を作成します。[Data Access Control](/account_management/rbac/data_access/#agent-observability) を参照してください。
- **モニターはすべてのデータを読み取ります。**モニターはすべてのデータにアクセスして評価するため、Agent Observability のデータに対してモニターを作成できるユーザーを確認します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[ai_guard-1]: /security/ai_guard/policies/
[ai_guard-2]: /ai_gateway/getting_started/#prerequisites
[ai_guard-3]: /security/ai_guard/setup/#permissions
[ai_guard-4]: https://app.datadoghq.com/llm/gateway/guardrails
[ai_guard-5]: /security/ai_guard/policies/#sensitive-data-scanning
[ai_guard-6]: /ai_gateway/security/#configure-data-capture
[ai_guard-7]: /security/ai_guard/policies/#custom-rules
[ai_guard-8]: https://app.datadoghq.com/llm/gateway
[ai_guard-9]: /security/ai_guard/sensitive_data_redaction/