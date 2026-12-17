---
description: AI Gateway のエンドポイント、サポートされているリクエスト形式、およびモデル識別子を選択します。
further_reading:
- link: /ai_gateway/
  tag: ドキュメント
  text: AI Gateway
title: AI Gateway 経由でのリクエスト送信
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
AI Gateway はプレビュー版です。
{{< /callout >}}

AI Gateway へのすべてのリクエストには、Datadog 認証情報、Datadog サイトのベース URL、およびモデル識別子が必要です。リクエストの完全な例については、[はじめに](/ai_gateway/getting_started/#send-a-request)を参照してください。Claude Code、Codex、SDK などの特定のクライアントを設定するには、[アプリケーションの接続](/ai_gateway/applications/)を参照します。

## リクエストの認証{#authenticate-requests}

AI Gateway は、以下の Datadog 認証情報を受け入れます。ユーザーまたはサービスアカウントと認証情報のスコープは、`ai_gateway_usage`を許可する必要があります。

Claude Code および Codex の場合、[Trajectory](/ai_gateway/applications/#connect-claude-code-and-codex-with-trajectory) が Datadog へのサインインを行うため、それらに対して長期有効なトークンは必要ありません。

| 認証情報 | リクエストヘッダー |
|---|---|
| [パーソナルアクセストークン][requests-1] | `Authorization: Bearer <PERSONAL_ACCESS_TOKEN>` |
| [パーソナルアクセストークン][requests-1]（[サブスクリプション](/ai_gateway/providers/#use-subscription-providers) | `dd-application-key: <PERSONAL_ACCESS_TOKEN>` |でサインインしたコーディングエージェント用）
| [サービスアクセストークン (SAT)][requests-2] | `Authorization: Bearer <SERVICE_ACCESS_TOKEN>` |
| [Workload Identity Federation][requests-3] トークン | `Authorization: Bearer <WIF_TOKEN>` |

サブスクリプションでサインインしたコーディングエージェントは、2つのヘッダーを送信します。

- `Authorization`: AI Gateway がサブスクリプションベンダーに渡すサブスクリプション認証情報。
- `dd-application-key`: AI Gateway がユーザーの認証に使用する Datadog パーソナルアクセストークン。

名称とは裏腹に、`dd-application-key`はアプリケーションキーではなく、パーソナルアクセストークンを使用します。

サービスワークロードの場合は、サービスアクセストークンを使用します。AWS で実行されているワークロードの場合は、代わりに [Workload Identity Federation で認証](/ai_gateway/applications/#authenticate-aws-workloads-with-workload-identity-federation)することもでき、Datadog シークレットを保存したりローテーションしたりする必要はありません。認証情報はアプリケーションのシークレットマネージャーに保存し、ソース管理やログには含めないようにします。

## Base URL {#base-url}

Datadog サイトのベース URL に、[リクエスト形式](#supported-request-formats)のパスを続けてリクエストを送信します:

```text
https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1
```

Claude Code や Anthropic SDK など、ベース URL に `/v1`を自身で追加するクライアントは、`https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai` を代わりに使用します。

このページの URL は、{{< ui >}}Datadog Site{{< /ui >}}セレクターで選択されたサイトと一致します。サイトを確認するには、[Datadog sites][12]を参照します。

## リクエストヘッダー {#request-headers}

AI Gateway はこれらのリクエストヘッダーを読み取ります。クライアントは、Claude Code の `ANTHROPIC_CUSTOM_HEADERS`、Codex の `http_headers`、または SDK の `default_headers`といった独自のヘッダー設定を通じてこれらを設定します。

| ヘッダー | 必須 | 目的 |
|---|---|---|
| `Authorization: Bearer <TOKEN>` | はい | Datadog 認証情報。[リクエストの認証](#authenticate-requests)を参照します。|
| `dd-application-key: <PERSONAL_ACCESS_TOKEN>` | サブスクリプションエージェントの場合 | `Authorization`に [サブスクリプション](/ai_gateway/providers/#use-subscription-providers)認証情報が含まれる場合は、Datadog のパーソナルアクセストークン。|
| `x-ai-gateway-provider: <PROVIDER_SLUG>` | いいえ | プロバイダープレフィックスなしのモデルIDをこのプロバイダーに送信します。`router/<RULE_SLUG>`モデルでは無視されます。|
| `x-ai-gateway-team: <TEAM_SLUG>` | いいえ | リクエストを自分が所属するチームに紐付けます。[チームを選択](/ai_gateway/applications/#select-a-team)を参照してください。|
| `x-dd-tag-ml_app: <APPLICATION_NAME>` | いいえ | Agent Observability でアプリケーション名を指定します。[リクエストをアプリケーションに割り当てる](/ai_gateway/applications/#attribute-requests-to-an-application)を参照します。|
| `x-dd-tag-<KEY>: <VALUE>` | いいえ | 予算、レート制限、データキャプチャのオーバーライドで照合できるカスタムタグを追加します。|
| `x-session-id: <SESSION_ID>` | いいえ | 会話を識別し、ルーティングによって同じ宛先への送信を維持します。コーディングエージェントは独自のセッション ID を送信します。[セッション](/ai_gateway/routing/#sessions)を参照します。|

## サポートされているリクエスト形式 {#supported-request-formats}

[ベース URL](#base-url)に以下のいずれかのパスを追加します。利用可能な操作はモデルとプロバイダーアカウントによって異なり、プロバイダーページにはそのアカウントで利用できる操作とリクエスト例が表示されます。

| リクエスト形式 | メソッドとパス | 備考 |
|---|---|---|
| OpenAI Responses | `POST /responses` | |
| OpenAI Chat Completions | `POST /chat/completions` | |
| Anthropic Messages | `POST /messages` | |
| Gemini generateContent | `POST /publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent`、またはストリーミング用の`:streamGenerateContent`| `/ai/v1beta1`でも受け付けられます。[ネイティブGeminiおよび決定API](#native-gemini-and-decision-apis)を参照してください。|
| Gemini rawPredict | `POST /publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:rawPredict`、またはストリーミング用の `:streamRawPredict`| Vertex AI 上の Claude モデル向けには、Anthropic Messages 形式の本文を使用します。変換されません。[ネイティブ Gemini および決定 API](#native-gemini-and-decision-apis)を参照します。|
| 決定 | `POST /decisions` | |
| System One | `POST /systemone` | |

AI Gateway が受け入れる形式であっても、リクエストを処理するプロバイダーとモデルによってサポートされている必要があります。AI Gateway は一部の形式間で変換を行いますが、すべての形式が相互に変換できるわけではありません。モデルのプロバイダーページに記載されている操作を確認し、[API 変換](#api-translation)を参照します。

Anthropic Messages 形式のリクエストには、`anthropic-version`ヘッダーを含める必要があります。AI Gateway は、リクエストを他の形式から Messages 形式に変換する場合にのみ、このヘッダーを追加します。

## モデルの選択 {#select-a-model}

リクエスト本文の `model`フィールドを、以下のいずれかに設定します:

特定のプロバイダーのモデルを呼び出すには - `<PROVIDER_SLUG>/<MODEL_ID>`を指定します。
- `router/<RULE_SLUG>`[ルーティングルール](/ai_gateway/routing/)に宛先を選択させるには。

### 利用可能なモデルの一覧 {#list-available-models}

`model`に使用できる値を確認するには、`GET /ai/v1/models`を呼び出します。AI Gateway は、[アクセスポリシー](/ai_gateway/access_control/)で許可されているモデルとルーティングルールを、OpenAI のリスト形式で返します。

```shell
curl "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/models?category=language" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>"
```

```json
{
  "object": "list",
  "data": [
    {
      "id": "<PROVIDER_SLUG>/<MODEL_ID>",
      "object": "model",
      "created": 1795500000,
      "owned_by": "openai",
      "category": "language",
      "metadata": {
        "source": { "provider": "openai", "model_id": "<MODEL_ID>" },
        "status": "available",
        "capabilities": { "reasoning": true, "tool_call": true, "structured_output": true },
        "modalities": { "input": ["text", "image"], "output": ["text"] },
        "limits": { "context_window_tokens": 400000, "max_output_tokens": 128000 },
        "reasoning": { "controls": [{ "type": "effort", "effort_levels": ["low", "medium", "high"] }] }
      }
    },
    {
      "id": "router/<RULE_SLUG>",
      "object": "model",
      "created": 1795500000,
      "owned_by": "router",
      "category": "language"
    }
  ]
}
```

エントリの `id`を `model`として渡します。`created`は秒単位の Unix タイムスタンプです。各モデルには、そのモデルが提供するタスクの種類を示す`category`が1つあります。ルーティングルールは常に`language`です。リストをフィルタリングするには、カンマで区切った 1 つ以上のカテゴリを渡します(例: `?category=language,fine_tune`)。不明なカテゴリを指定すると、HTTP `400`が返されます。`category`がない場合、AI Gateway は使用可能なすべてのモデルを返します。

{{% collapse-content title="モデルカテゴリ" level="h4" %}}

| カテゴリ | モデル |
|---|---|
| `language` | ルーティングルールを含む、一般的なテキスト生成 |
| `fine_tune` | 利用者の OpenAI 組織がトレーニングしたファインチューニング済みモデル |
| `checkpoint` | モデルのファインチューニング中に保存されたチェックポイント |
| `image` | 画像生成 |
| `video` | 動画生成 |
| `tts` | テキスト読み上げ |
| `transcription` | 音声認識 |
| `realtime` | リアルタイムまたはライブオーディオ |
| `embedding` | 検索や類似性比較のためにテキストを数値ベクトルに変換するモデル |
| `search` | 検索およびディープリサーチ |
| `moderation` | モデレーションおよび安全性分類器 |
| `other` | 意思決定モデル、リランカー、レガシー補完モデル、コンピューター操作モデルなど、コンテンツを生成しない既知のモデル |
| `unknown` | AI Gateway が分類できないモデル |

{{% /collapse-content %}}

{{% collapse-content title="モデルのメタデータフィールド" level="h4" %}}

AI Gateway がモデルのメタデータを持っている場合、`metadata` オブジェクトが表示されます。AI Gateway は、既知の値を持たないフィールドを省略します。

| フィールド | 型 | 説明 |
|---|---|---|
| `source.provider` | 文字列 | モデルを提供するプロバイダー。|
| `source.model_id` | 文字列 | プロバイダーにおけるモデル ID。|
| `source.revision` | 文字列 | メタデータソースのリビジョン。|
| `source.observed_at` | 文字列 | AI Gateway が最後にメタデータを読み取った日時(RFC 3339 形式)。|
| `status` | 文字列 | `available` はメタデータが完全な場合、`partial` は一部のフィールドが欠落している場合。|
| `display_name` | 文字列 | 人が読んで理解できるモデル名。|
| `description` | 文字列 | モデルの説明。|
| `kind` | 文字列 | メタデータソースによって報告されたモデルの種類。|
| `family` | 文字列 | モデルファミリー。|
| `lifecycle` | 文字列 | リリースステージ(`deprecated` など)。|
| `knowledge_cutoff` | 文字列 | 学習データのカットオフ日(`YYYY-MM-DD` または `YYYY-MM`)。|
| `release_date` | 文字列 | リリース日(`YYYY-MM-DD` または `YYYY-MM`)。|
| `last_updated` | 文字列 | モデルの最終更新日(`YYYY-MM-DD` または `YYYY-MM`)。|
| `open_weights` | ブール値 | モデルの重みが公開されているかどうか。|
| `capabilities.attachment` | ブール値 | モデルが添付ファイルを受け付けるかどうか。|
| `capabilities.reasoning` | ブール値 | モデルが推論をサポートしているかどうか。|
| `capabilities.interleaved_reasoning` | ブール値 | モデルがツール呼び出し間で推論できるかどうか。|
| `capabilities.tool_call` | ブール値 | モデルがツール呼び出しをサポートしているかどうか。|
| `capabilities.structured_output` | ブール値 | モデルが構造化出力をサポートしているかどうか。|
| `capabilities.temperature` | ブール値 | モデルが `temperature` 設定を受け入れるかどうか。|
| `modalities.input` | 文字列の配列 | 入力タイプ(`text` や `image` など)。|
| `modalities.output` | 文字列の配列 | 出力タイプ。|
| `limits.context_window_tokens` | 整数 | コンテキストウィンドウ（トークン単位）。|
| `limits.max_input_tokens` | 整数 | 最大入力トークン数。|
| `limits.max_output_tokens` | 整数 | 最大出力トークン数。|
| `reasoning.controls[].type` | 文字列 | `toggle` (オンまたはオフ)、`effort` (労力レベル)、または `budget_tokens` (トークン予算)。|
| `reasoning.controls[].effort_levels` | 文字列の配列 | 指定可能な労力レベル(`effort` 制御用)。|
| `reasoning.controls[].min_budget_tokens` | 整数 | 最小推論予算(`budget_tokens` 制御用)。`-1` は、モデルが予算を設定することを意味します。|
| `reasoning.controls[].max_budget_tokens` | 整数 | 最大推論予算(`budget_tokens` 制御用)。|
| `reference_pricing[].component` | 文字列 | リクエストの課金対象部分(`input` や `output` など)。|
| `reference_pricing[].amount` | 文字列 | 価格(10 進数の文字列)。|
| `reference_pricing[].currency` | 文字列 | 常に `USD`。|
| `reference_pricing[].unit` | 文字列 | 常に `million_tokens`。|
| `reference_pricing[].mode` | 文字列 | 価格設定モード(`standard` など)。|
| `reference_pricing[].service_tier` | 文字列 | 価格が適用されるプロバイダーのサービス階層。|
| `reference_pricing[].context_min_tokens` | 整数 | この価格が適用される最小コンテキストサイズ。|
| `reference_pricing[].context_max_tokens` | 整数 | この価格が適用される最大コンテキストサイズ。指定がない場合は上限なしを意味します。|

`reference_pricing` 配列には、プロバイダーが公開している価格が一覧表示されます。[カスタム価格を設定](/ai_gateway/spend_controls/#set-a-custom-price)すると、AI Gateway は予算とレート制限の計算に、公開価格の代わりにその価格を使用します。

{{% /collapse-content %}}

## API 変換 {#api-translation}

API 変換を使用すると、アプリケーションは使用中の推論 API を維持したまま、別の API をサポートするモデルを呼び出せます。例えば、Responses クライアントは Anthropic Messages を受け入れるモデルを呼び出せます。また、Messages クライアントは Responses を受け入れるモデルを呼び出せます。

AI Gateway はリクエストを変換し、サポートされているツール呼び出しやサーバー送信イベント(SSE)を含め、クライアントの API でレスポンスを返します。変換は各 API のサブセットをサポートしています。ターゲットモデルを変更する前に、アプリケーションが使用している設定、ツール、および会話履歴を確認します。

### 互換性のあるターゲットを選択 {#choose-a-compatible-target}

1. [プロバイダーを設定][translation-1]し、モデルにリストされている操作を確認します。
2. [認証][translation-2]には、`ai_gateway_usage` およびモデルやルーティングルールへのアクセス権を持つ Datadog トークンを使用します。
3. クライアントの AI Gateway エンドポイントとリクエスト形式を維持します。`model` を `<PROVIDER_SLUG>/<MODEL_ID>` または `router/<RULE_SLUG>` に設定します。
4. 以下の表を使用して、AI Gateway がターゲットの操作に変換できるかどうかを確認します。

| クライアントリクエスト API | 変換によってサポートされるターゲット API |
|---|---|
| OpenAI Responses | Anthropic Messages、OpenAI Chat Completions、Google `generateContent` |
| OpenAI Chat Completions | OpenAI Responses、Anthropic Messages、Google `generateContent` |
| Anthropic Messages | OpenAI Responses、OpenAI Chat Completions |
| Google `generateContent` | OpenAI Responses、OpenAI Chat Completions |

変換は、プロバイダー名ではなく、API のサポート状況によって選択されます。OpenAI 互換の Chat Completions エンドポイントを通じて公開されている Gemini モデルは、Chat Completions リクエストを直接受け入れることができます。Messages と Google `generateContent` は、相互に直接変換できません。

ターゲットがクライアントの API をサポートしている場合、AI Gateway はその API を直接使用します。Responses と Chat Completions の両方をサポートするターゲットへの Messages リクエストに対して、AI Gateway はサポートされている推論の継続を維持するために Responses を優先します。その他の変換ターゲットは、モデルカタログのサポート対象操作リストの順序で検討されます。[プロバイダー設定][translation-1]でモデルの操作を確認します。これは、ルーティングルールのフォールバック順序とは別個のものです。

操作やリクエスト設定を変換できない場合、[ルーティングルール][translation-3]によって別の宛先を選択できます。各試行は、元のクライアントリクエストから開始されます。どの宛先も操作や設定を受け入れない場合、AI Gateway は HTTP `400` と `unsupported_operation` エラーコード、および関連フィールドの説明を返します。

### 変換されたリクエストを送信する {#send-a-translated-request}

モデル識別子を設定済みのターゲットに置き換え、[Datadog サイト][translation-4]のホストを使用します。次の例では、Anthropic Messages をサポートするターゲットに Responses を送信します。

```shell
curl -i "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/responses" \
  -H "Authorization: Bearer <DATADOG_ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -H "x-dd-tag-ml_app: translation-test" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "Reply with exactly: Gateway connected.",
    "max_output_tokens": 128,
    "store": false
  }'
```

レスポンスには Responses 形式が使用されます。SSE をリクエストするには、ボディに `"stream": true` を追加し、`curl -N -i` を使用します。レスポンスボディを確認し、翻訳に関する警告がないか `X-Ai-Gateway-Translation-Warnings` レスポンスヘッダーを確認します。

プロバイダーの認証情報は、AI Gateway プロバイダーに設定されたままです。アプリケーションは、Datadog トークンを AI Gateway に送信します。

### 機能の互換性の確認 {#check-feature-compatibility}

一般的にサポートされる機能には、ユーザーとアシスタントのテキスト、システム指示、カスタム関数、ツールの選択、ツールの呼び出しと結果があります。画像のサポートは変換経路によって異なります。出力制限、温度、top-p、推論制御、JSON 出力は、API の組み合わせとモデルによって異なります。

| 機能 | 確認事項 |
|---|---|
| 保存された会話履歴 | 各リクエストでサポート対象の履歴をすべて指定します。変換では `previous_response_id` やサーバーに保存された会話は参照されません。|
| バックグラウンド実行とプロンプトテンプレート | アプリケーション内でテンプレートを解決し、同期推論または SSE を使用します。バックグラウンドジョブは変換されません。|
| 複数の候補、音声、および動画 | これらはサポートされている翻訳サブセットの対象外です。|
| 推論の強度 | サポートされる場合、値はマッピングされますが、ターゲットモデルが要求されたレベルを受け入れる必要があります。明示的な思考トークン予算は、推論の強度レベルと同等ではありません。|
| プロバイダー固有の設定 | Google の安全設定、キャッシュされたコンテンツ、top-k などの設定は、宛先にサポートされるマッピングがない場合、変換に失敗することがあります。サポートされていないマッピングは、宛先モデルにその機能がないことを意味するものではありません。|
| ホスト型ツール | サポートは API の組み合わせによって異なります。サポートされる検索設定を使用すると、ホスト型ウェブ検索を Responses と Messages の間で変換できます。その他のサーバー側ツール、圧縮、API 間のトークン数カウント用エンドポイントはサポートされていません。|
| ホスト型検索を実行できないターゲット(Chat や Google のターゲットなど)でのホスト型検索 | 宣言された検索ツールは `web_search_omitted` を伴って省略されますが、ホスト型検索を必須とするツール選択は変換に失敗します。検索に依存する前に警告を確認します。|
| レスポンスメタデータ | Google `generateContent` への変換では、空でない Responses の `metadata`、`user` フィールド、`safety_identifier` フィールドが拒否されます。`client_metadata` 内のクライアント相関コンテキストは別個のもので、変換された Google と Chat のリクエストからは省略されます。|

`background: false`、`include: []`、`truncation: "disabled"` などの無効または空の設定は、`X-Ai-Gateway-Allow-Lossy-Translation` リクエストヘッダーや変換警告なしで受け入れられます。これらは対応するサービスを有効にするものではありません。サポートされていない設定に有効な値を指定すると、そのフィールドに固有のエラーが返されます。

#### ツールと会話履歴{#tools-and-conversation-history}

アプリケーションはクライアント側のツールを実行し、対応する呼び出し識別子を使用して各結果を返します。AI Gateway はワイヤ表現を変換しますが、これらのツールは実行しません。

Codex `apply_patch` を含む Responses のフリーフォームカスタムツールは、Messages、Chat Completions、Google `generateContent` をターゲットにできます。AI Gateway は各カスタムツールを文字列引数を持つ関数として表現し、その後、Responses クライアント向けにカスタムツールの呼び出しを復元します。ツールの名前空間と呼び出し/結果の関連付けは保持されます。

Lark または正規表現のツール文法は、文法を強制しないツール指示に変換されます。AI Gateway は `custom_tool_grammar_relaxed` を報告します。Messages ターゲットでは、ユーザーまたはアシスタントのメッセージの後に現れる開発者ロールのメッセージは、システム指示になります。これにより、それらの位置とロールの優先順位が変わり、`developer_messages_normalized` が生成されます。最初のユーザーまたはアシスタントのメッセージの前にのみ表示される開発者指示は、その警告を生成しません。

サポートされるアシスタントの履歴、ツール呼び出し、ツール結果をターン間で保持します。アシスタントのプリフィルで終わる Messages リクエストは、変換時に拒否されます。テキストのみのリクエストが成功しても、すべてのクライアント機能が動作するとは限りません。

#### 推論の継続{#reasoning-continuation}

推論履歴は、その発信元モデルとターゲットに固有のものです。AI Gateway から返された不透明な継続データを、編集せずに保持します。

- **Responses から Messages へ:** 再利用可能な推論データを受信するには、`"include": ["reasoning.encrypted_content"]` を送信します。返された推論項目を次のリクエストの履歴に含めます。その指定がない場合、再利用時には推論履歴が省略され、`reasoning_history_omitted` として報告されます。
- **Messages から Responses へ:** 後続のターンを送信する際は、返された思考ブロックと署名を保持します。
- **Responses から Google へ:** 返された継続アイテムと関連する出力アイテムを変更せずに保持し、ツール結果または次のユーザーターンを追加します。
- **通常の Chat Completions ターゲット:** 非表示のモデル推論は、再利用可能な推論履歴として返されません。要求された Responses の要約や暗号化された推論出力は警告付きで省略され、サポートされていない推論履歴は変換に失敗します。OpenAI 互換の Chat Completions エンドポイントを通じて公開される Gemini モデルは、Google の継続状態を保持できます。

推論の継続に依存するターンでは、同じターゲットを維持します。別のプロバイダーやモデルへのルーティング変更により、既存の継続データが無効になり、リクエストが失敗する可能性があります。アプリケーションで使用するターゲットとルーティング構成で、ツールの一連の処理を最後までテストします。

#### 構造化出力{#structured-output}

Messages または Chat Completions を対象とする Responses リクエストでは、`text.format.strict: true` は制限付きの JSON Schema サブセットをサポートしています。AI Gateway は、構造化された回答を正常に返す前に、元のスキーマに基づいて回答の JSON を検証します。

サポートされるスキーマでは、オブジェクトルート、明示的な型または `anyOf`、`additionalProperties: false` を持つクローズドオブジェクト、スカラー列挙型、プロパティ、必須フィールド、配列用の 1 つのアイテムスキーマを使用します。文字列の長さ、数値の上限と下限および倍数、配列の長さも検証されます。参照、正規表現または形式の制約、その他のコンビネーター、およびサポートされていないキーワードは拒否されます。

上限は、形式が 64 KiB、スキーマが 16 階層と 256 ノード、`anyOf` の分岐が 16、列挙値が 256 個、回答 JSON が 1 MiB です。ストリームでは検証前にライフサイクルメタデータのみが送信され、回答、推論、ツール出力は最終検証まで待機します。これにより、レイテンシが増加します。拒否、切り捨て、無効な JSON、スキーマ違反が発生した場合は、エラーが返されます。AI Gateway は回答を修復しません。

厳密な構造化出力の保証は、Google `generateContent` には適用されません。厳密でないスキーマは、サポートされている場合に変換できますが、同じ保証は提供されません。

### 翻訳の警告を処理する{#handle-translation-warnings}

バッファリングされたリクエストとストリーミングリクエストでは、`X-Ai-Gateway-Translation-Warnings` レスポンスヘッダーを確認します。警告は、省略、正規化、または緩和された設定を特定します。警告は、使用された API の組み合わせと設定によって異なります。

| 警告 | 意味 |
|---|---|
| `parallel_tool_calls_relaxed` | リクエストでは、Google ターゲットで複数の関数呼び出しを許可する設定が選択されました。|
| `custom_tool_grammar_relaxed` | カスタムツールの文法は、文法の強制なしに指示として含まれています。|
| `developer_messages_normalized` | ユーザーまたはアシスタントのメッセージより後にある開発者ロールのメッセージは、Messages のシステム指示になりました。|
| `max_output_tokens_defaulted` | Responses リクエストで出力トークン制限が省略されたため、AI Gateway はモデルのメタデータまたはデフォルト値から Messages の制限を設定しました。制限を明示的に設定して制御します。|
| `cache_control_omitted` | Anthropic のプロンプトキャッシュのブレークポイントは、Responses で表現できませんでした。プロバイダーの自動キャッシュは別個のものです。|
| `prompt_cache_key_omitted` | 送信先は、ソース API のプロンプトキャッシュキーを受信しません。|
| `reasoning_summary_omitted` | 通常の Chat ターゲットは、要求された可視の推論サマリーを返しません。|
| `reasoning_encrypted_content_omitted` | 通常の Chat ターゲットは、暗号化された推論の継続を返しません。|
| `web_search_omitted` | 選択された API は、宣言されたプロバイダーホスト型の検索ツールを実行できません。|

警告なしにリクエストが成功しても、API が完全に同等であることは証明されません。例えば、Anthropic のキャッシュブレークポイントは、Chat Completions をターゲットにする場合、警告なしに省略されます。

#### Google ターゲットの単一呼び出し制限の緩和 {#relax-the-single-call-restriction-for-google-targets}

`parallel_tool_calls: false` と呼び出し可能なツールを含むリクエストは、単一呼び出しの保証を維持したまま Google `generateContent` に変換できません。デフォルトでは、ネイティブの宛先が受け入れない場合、AI Gateway はその変換を拒否します。ツールを含まないリクエスト、または `tool_choice: "none"` を含むリクエストには、緩和は必要ありません。

アプリケーションが 1 ターンで複数の呼び出しを処理できる場合は、次のリクエストヘッダーを追加します。

```text
X-Ai-Gateway-Allow-Lossy-Translation: parallel_tool_calls
```

AI Gateway が制限を緩和すると、応答には以下が含まれます。

```text
X-Ai-Gateway-Translation-Warnings: parallel_tool_calls_relaxed
```

オプトインは `parallel_tool_calls` のみを受け入れます。このオプトインは、サポートされていないすべてのフィールドを無視するためのオプションではありません。ブール値、ワイルドカード、繰り返しポリシー、および繰り返しヘッダーは拒否されます。AI Gateway はすべての呼び出しを返します。アプリケーションはそれぞれを処理し、その結果を送信する必要があります。

Responses から Messages への変換では、このオプトインなしでも単一呼び出し制限が維持されます。ネイティブリクエストは元の設定を保持します。

### ストリーミングエラーの処理 {#handle-streaming-failures}

ストリームを終了イベントまで読み取ります。HTTP `200` の後に、ストリームの後半で失敗が報告される場合があります。部分的な出力は、完了した回答ではありません。

| クライアントAPI | ストリーミング開始後のエラー |
|---|---|
| Anthropic Messages | `event: error` イベント。|
| OpenAI Chat Completions | 成功を示す `[DONE]` マーカーのない `data: {"error": ...}` チャンク。`error.code` は整数の HTTP ステータスであり、`error.metadata.reason` には文字列のエラーコードが含まれます。|
| OpenAI Responses | `response.failed` イベント。|
| Google `generateContent` | トップレベルの `error` オブジェクトを持つ SSE データチャンク。その数値の `code`、正規の `status`、および `message` フィールドを確認します。|

例えば、Google のストリーミングエラーには次の内容が含まれる場合があります: 

```text
data: {"error":{"code":503,"status":"UNAVAILABLE","message":"The upstream service is unavailable."}}
```

変換されたアップストリーム HTTP エラーの場合、AI Gateway はステータスと `Retry-After` などの関連ヘッダーを保持し、クライアントの API 形式でエラーを返します。ネイティブストリームは、プロバイダーのエラー動作を保持します。

### アプリケーション向けの変換の検証 {#verify-translation-for-your-application}

1. まず、明示的な出力トークン制限を指定したテキストリクエストを、クライアントの API から対象モデルに送信します。
2. レスポンス形式と変換警告ヘッダーを確認します。
3. アプリケーションが使用する機能（ストリーミング回答、ツール呼び出しと結果の完全なループ、構造化出力、該当する場合は推論の継続）をテストします。
4. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][translation-5] を開き、トレースをたどって Agent Observability に移動します。サービスを提供したプロバイダーとモデルを確認します。課金は、プロバイダーが報告した使用量に基づいて行われます。
5. フォールバックを使用する場合は、同じリクエスト設定と履歴を使用して各送信先をテストします。1 つの送信先に対するリクエストが成功しても、他の送信先との互換性は証明されません。

認証、モデルアクセス、操作エラーについては、[AI Gateway のトラブルシューティング][translation-6]を参照してください。
## ネイティブ Gemini および決定 API {#native-gemini-and-decision-apis}

アプリケーションがそのリクエスト形式とレスポンス形式を必要とする場合は、ネイティブ API を使用します。AI Gateway は、OpenAI Responses、Chat Completions、Anthropic Messages に加え、Gemini generateContent、Gemini rawPredict、OpenAI Decisions、Baseten System One のリクエストを受け付けます。

OpenAI Decisions と Baseten System One は決定 API です。名前の付いた質問に対して入力を評価し、質問ごとに型が指定された回答を返します。

### 開始する前に {#before-you-begin}

- [AI Gateway のセットアップ][inference_apis-1]を完了し、呼び出す操作をサポートするプロバイダーモデルを設定します。プロバイダー構成でモデルがサポートする操作を確認します。
- プリンシパルとスコープで `ai_gateway_usage` が許可されている Datadog のパーソナルアクセストークンまたはサービスアクセストークンを用意します。
- [アクセスポリシー][inference_apis-2]がプロバイダーモデルまたはルーティングルールを許可していることを確認します。
- 機密コンテンツを送信する前に、[データキャプチャ][inference_apis-3]を確認します。

[Datadog サイト][inference_apis-4]のホスト名を使用します。これらの例のプレースホルダーを、AI Gateway のプロバイダーとモデルの構成にある値に置き換えます。シークレットマネージャーから Datadog トークンを読み込み、`DD_AI_GATEWAY_TOKEN` に設定します。

### エンドポイントの選択 {#choose-an-endpoint}

以下のパスの起点となるホストは `https://ai-gateway.{{< region-param key="dd_site" code="true" >}}`. They already include `/ai/v1` です。したがって、これらを AI Gateway のベース URL に追加しません: 

| API | AI Gateway パス | モデル選択 | ストリーミング |
|---|---|---|---|
| Gemini generateContent | `POST /ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent` | URL 内のプロバイダースラッグとモデル ID | ストリーミングには `:streamGenerateContent` を使用します。|
| Gemini rawPredict | `POST /ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:rawPredict` | URL 内のプロバイダースラッグとモデル ID | ストリーミングには `:streamRawPredict` を使用します。|
| OpenAI Decisions | `POST /ai/v1/decisions` | `model`本文内 | 非ストリーミングレスポンス。|
| System One | `POST /ai/v1/systemone` | `model`本文内 | 非ストリーミングレスポンス。|

Gemini rawPredict は Vertex AI 上の Claude モデルを提供します。リクエスト本文は Anthropic Messages 形式を使用し、AI Gateway はそれを変換しません。Gemini の場合、AI Gateway は `/ai/v1beta1/publishers/...` パスも受け入れます。エンドポイントを選択する前に、{{< ui >}}Model Catalog{{< /ui >}} でモデルを探し、プロバイダー構成でサポートされている操作を確認します。

OpenAI Decisions または System One でルーティングルールを使用するには、`model` を `router/<RULE_SLUG>` に設定します。Gemini の場合は、`/ai/v1/publishers/router/models/<RULE_SLUG>:generateContent` またはそのストリーミング版を使用します。ルールの宛先は、要求された操作をサポートしている必要があります。

このガイドでは、表にあるエンドポイントについて説明します。ネイティブリクエストは、ツールやキャッシュオプションなど、プロバイダー固有のフィールドを保持します。リクエストスキーマとサポートされているフィールドについては、プロバイダーのリファレンスに従います。

<!-- vale Datadog.headings = NO -->
### Gemini generateContent を呼び出す{#call-gemini-generatecontent}
<!-- vale Datadog.headings = YES -->

URL のパブリッシャーセグメントは、`production-vertex` のような **AI Gateway プロバイダースラッグ**です。そのプロバイダーのモデル構成から正規のモデル ID を使用します。パブリッシャー名 `google` が AI Gateway プロバイダースラッグでもある場合を除き、その文字列で置き換えないでください。例: 

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:generateContent" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Explain a rolling request limit in one sentence."}]
    }]
  }'
```

Gemini の `contents` と `parts` の構造を維持します。モデルは URL で選択されるため、この例では本文に OpenAI 形式の `model` フィールドを使用しません。レスポンスは Gemini 形式を保持します。

ストリーミングの場合は、`:streamGenerateContent` を使用します。`-N` オプションは curl の出力バッファリングを無効にするため、イベントが到着すると表示されます: 

```shell
curl -N -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/publishers/<PROVIDER_SLUG>/models/<MODEL_ID>:streamGenerateContent" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Explain a rolling request limit in one sentence."}]
    }]
  }'
```

AI Gateway はアップストリームプロバイダーにサーバー送信イベントを要求します。AI Gateway の URL に `?alt=sse` を追加する必要はありません。プロバイダーのリクエストフィールドについては、[Gemini 推論リファレンス][inference_apis-5]を参照します。

<!-- vale Datadog.headings = NO -->
### OpenAI Decisions を呼び出す{#call-openai-decisions}
<!-- vale Datadog.headings = YES -->

Decisions API を使用して、型指定された質問に対して共有入力を評価します。AI Gateway の構成が OpenAI Decisions をサポートするモデルを選択し、そのモデル ID の先頭に AI Gateway プロバイダースラッグを付加します: 

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/decisions" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "input": "I was charged twice for my order.",
    "questions": [{
      "type": "choice",
      "name": "department",
      "instructions": "Select the team that should handle this request.",
      "choices": [{"value": "billing"}, {"value": "technical"}]
    }]
  }'
```

レスポンスの `answers` 配列にある対応する回答を読み取ります。質問の `name` がその回答を特定します。質問のタイプと受け入れ可能な入力については、[OpenAI Decisions ガイド][inference_apis-6]を参照します。

<!-- vale Datadog.headings = NO -->
### System One を呼び出す{#call-system-one}
<!-- vale Datadog.headings = YES -->

この操作をサポートする、設定済みの Baseten、TypeSafe、または互換性のあるカスタムエンドポイントで System One を使用します。System One は `state` と名前付き `questions` のマップを使用します。これは OpenAI Decisions とは異なるペイロードです。例: 

```shell
curl -X POST "https://ai-gateway.{{< region-param key="dd_site" code="true" >}}/ai/v1/systemone" \
  -H "Authorization: Bearer $DD_AI_GATEWAY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<PROVIDER_SLUG>/<MODEL_ID>",
    "state": "Please refund the duplicate charge.",
    "questions": {
      "department": {
        "type": "choice",
        "instructions": "Select the team that should handle this request.",
        "criteria": {
          "billing": "Billing, payments, and refunds",
          "technical": "Technical support"
        }
      }
    }
  }'
```

`stream: true` を設定しないでください。AI Gateway はストリーミングの System One リクエストを拒否します。互換性のあるカスタムエンドポイントの場合、AI Gateway はプロバイダーの設定済みベース URL に `/systemone` を追加して、アップストリームエンドポイントを形成します。

AI Gateway はネイティブのレスポンス形式を保持し、報告されたトークン使用量を課金に使用します。System One のリクエストを OpenAI Decisions のリクエストに変換したり、その逆を行ったりすることはありません。アップストリームのペイロードの詳細については、[System One リファレンス][inference_apis-7]を参照します。

### リクエストの検証{#verify-a-request}

1. モデルがサポートする操作で無害なリクエストを送信します。
2. レスポンスが期待されるネイティブ形式を使用していることを確認します。
3. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Overview{{< /ui >}}][inference_apis-8]を開き、リクエストが含まれる時間範囲を選択します。
4. モデルまたはリクエストバーをクリックして、対応するフィルターが適用された {{< ui >}}Traces{{< /ui >}} を開きます。
5. AI Gateway スパンを開きます。有効なデータキャプチャ設定に従って、リクエストを処理したプロバイダーとモデル、トークン使用量、エラー、キャプチャされたコンテンツを確認します。

### リクエストのトラブルシューティング{#troubleshoot-requests}

AI Gateway のエラーについては、`X-Ai-Gateway-Error-Code` レスポンスヘッダーを確認します。プロバイダーの検証エラーでは、異なるメッセージやレスポンス形式が使用される場合があります。

| レスポンスまたは症状| 確認事項|
|---|---|
| Gemini モデルまたはプロバイダーが見つかりません| パブリッシャーセグメントには AI Gateway プロバイダースラッグを使用し、そのプロバイダーに属するモデル ID を使用します。|
| HTTP `400`、`unsupported_operation` | 設定されたモデルでサポートされている操作を確認し、一致するエンドポイントを使用します。|
| 決定ペイロードが拒否されました| エンドポイントのスキーマに合わせます。OpenAI Decisions は `input` と質問配列を使用し、System One は `state` と質問マップを使用します。詳細については、プロバイダーの検証メッセージを確認します。|
| System One HTTP `400`、`bad_request`、`invalid request body` | System One のリクエストフィールドを含む有効な JSON オブジェクトを送信します。|
| System One HTTP `400`、`bad_request`、`System One does not support streaming` | `stream: true` を削除し、ストリーミングではないレスポンスを処理します。|
| リクエストが拒否されました| トークンのスコープ、モデルへのアクセス権、予算、レート制限、および [AI Gateway エラーコード][inference_apis-9]を確認します。|

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[12]: /ja/getting_started/site/

[translation-1]: /ai_gateway/providers/#add-a-provider
[translation-2]: /ai_gateway/requests/#authenticate-requests
[translation-3]: /ai_gateway/routing/
[translation-4]: /getting_started/site/
[translation-5]: https://app.datadoghq.com/llm/gateway
[translation-6]: /ai_gateway/troubleshooting/
[inference_apis-1]: /ai_gateway/getting_started/
[inference_apis-2]: /ai_gateway/access_control/
[inference_apis-3]: /ai_gateway/security/#configure-data-capture
[inference_apis-4]: /getting_started/site/
[inference_apis-5]: https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/inference
[inference_apis-6]: https://developers.openai.com/api/docs/guides/decisions
[inference_apis-7]: https://docs.baseten.co/reference/inference-api/system-one
[inference_apis-8]: https://app.datadoghq.com/llm/gateway
[inference_apis-9]: /ai_gateway/troubleshooting/#error-codes
[requests-1]: /account_management/personal-access-tokens/
[requests-2]: /account_management/service-access-tokens/
[requests-3]: /account_management/workload_identity_federation/