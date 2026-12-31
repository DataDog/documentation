---
aliases:
- /ja/llm_observability/monitoring/prompt_management/
- /ja/llm_observability/instrument/prompt_management/
- /ja/llm_observability/instrument/agentic/prompt_management/
- /ja/llm_observability/instrumentation/agentic/prompt_management/
description: Prompt Management を使用して、アプリケーション内の管理対象プロンプトを作成、バージョン管理、取得します。
further_reading:
- link: /llm_observability/instrument/prompt_tracking
  tag: ドキュメント
  text: Prompt Tracking
- link: /llm_observability/improve/playground
  tag: ドキュメント
  text: Playground
- link: /llm_observability/improve/online_experiments/prompt_experimentation/
  tag: ドキュメント
  text: Prompt Experimentation
- link: /llm_observability/instrument/sdk/?tab=python
  tag: ドキュメント
  text: Agent Observability SDK
- link: /llm_observability/data_governance/access_control/
  tag: ドキュメント
  text: Agent Observability におけるデータアクセス制御
- link: https://www.datadoghq.com/blog/agent-observability-prompt-management/
  tag: ブログ
  text: Datadog で LLM(大規模言語モデル)プロンプトを管理およびデプロイする
title: Prompt Management
---
## 概要 {#overview}

Prompt Management は、LLM アプリケーションで使用されるプロンプトの一元管理レジストリを提供します。プロンプトテンプレートをアプリケーションコードや設定ファイルにハードコーディングする代わりに、Agent Observability を通じてプロンプトを作成、バージョン管理、更新し、実行時に取得します。

プロンプトの取得と Prompt Tracking は別の機能です。管理対象プロンプトは Agent Observability を有効にせずに取得できますが、LLM スパンを作成してプロンプトのメタデータを関連付けるには、Agent Observability を有効にする必要があります。

プロンプトのバージョンを作成した後、[Prompt Experimentation][10] を使用して A/B テストで比較するか、Guarded Rollout を使用して1つを段階的にデプロイできます。

[Prompt Tracking][1] を使用して、各 LLM 呼び出しで使用された管理対象プロンプトを確認します。セットアップについては、[プロンプト使用状況の追跡](#track-prompt-usage)を参照してください。

## 前提条件 {#prerequisites}

{{< agent-only >}}
アプリケーション統合では、オプションの Prompt Management を追加する前に、[インストルメンテーション](/llm_observability/instrument.md)と、要求されたコンテキスト共有を完了します。ユーザーがプロンプト ID、環境、変数名を指定した場合は、確認を求めたり、Prompt Management を再度有効にするか尋ねたりせずに、それらを使用します。

アプリケーションの言語、パッケージマネージャー、構成とシークレット管理のワークフロー、起動コマンド、既存のインストルメンテーション、LLM プロバイダー、プロンプトの構築方法、プロバイダーの呼び出し箇所を調査します。アプリケーションの言語がここに記載されていない場合は、SDK(ソフトウェア開発キット)のドキュメントで、実行時の取得がサポートされているか確認します。サポートされていない場合は [Prompt Tracking](/llm_observability/instrument/prompt_tracking.md) を使用し、直接 HTTP クライアントを実装したり、アプリケーションを別の言語で書き直したりしないようにします。

プロバイダー、モデル、ビジネス上の動作、パッケージマネージャー、起動ワークフローを維持します。プロンプトまたはプロバイダーの呼び出し箇所が複数考えられる場合は、どれを変更するか尋ね、回答を待ちます。

リポジトリ内の責任範囲を守ります。ライブラリがプロンプトの構築を担当し、利用できないホストアプリケーションが構成、シークレット、インストルメンテーション、起動を担当している場合は、ライブラリが担当する変更のみを実装します。ホストの構成を勝手に作成したり、ライブラリ内でトレーシングを初期化したりしないようにします。残りのホスト側の作業を報告し、必要な変更がホストアプリケーション側の責任範囲にある場合にのみ、ホストアプリケーションの提供を求めます。

提供された API(アプリケーションプログラミングインターフェース)キーとアプリケーションキーをシークレットとして扱います。ユーザーに再入力を求めず、既存のコミット対象外の構成またはシークレット管理ワークフローを通じて設定します。コード、バージョン管理対象のファイル、ログ、最終的な回答にキーを再掲しないようにします。キーの値をコマンド引数や検索パターンに含めないようにします。値そのものを検索せず、ファイルパス、`git status`、`git diff`を使用して、シークレットがバージョン管理の対象外であることを確認します。会話内で提供されたタスクの、資格情報を含むローカルコピーを出力したり、再読み込みしたりしないようにします。
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

### サポートされているバージョン{#supported-versions}

- Python 3.9 以降
- `ddtrace` version 4.13.0 以降

### 認証情報{#credentials}

#### プロンプトの取得 {#retrieve-prompts}

[Datadog サイト][2] と、取得方法に必要な認証情報が必要です: 

- **Datadog から環境にデプロイされたプロンプトを直接取得**: [API キー][3] と [アプリケーションキー][4] を指定します。アプリケーションキーには、`llm_observability_read`、`feature_flag_config_read`、および`feature_flag_environment_config_read`の権限が必要です。
- **Agent 経由で取得**: API キーを指定します。[プロンプト取得の設定](#configure-prompt-retrieval)セクションに従います。
- **特定のバージョンまたは最新バージョンを取得**: アプリケーションが Agent を使用している場合でも、API キーを指定します。

#### プロンプトの管理 {#manage-prompts}

API または SDK を通じてプロンプトを作成、更新、削除するには、API キーとアプリケーションキーを指定します。アプリケーションキーには、`llm_observability_read`、`feature_flag_config_read`、`feature_flag_environment_config_read`、`llm_observability_write`、および`feature_flag_config_write`が必要です。

[2]: /ja/getting_started/site/
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/account_management/api-app-keys/#application-keys
{{% /tab %}}
{{% tab "Node.js" %}}

### サポートされているバージョン{#supported-versions-1}

- `dd-trace` 5.x の場合は Node.js 18 以降、6.x の場合は 22 以降
- `dd-trace` 5.x リリースラインのバージョン 5.128.0 以降、または 6.17.0 以降

### 認証情報 {#credentials-1}

#### プロンプトの取得 {#retrieve-prompts-1}

[Datadog サイト][2] と、取得方法に必要な認証情報が必要です: 

- **Datadog から環境にデプロイされたプロンプトを直接取得**: [API キー][3] と [アプリケーションキー][4] を指定します。アプリケーションキーには、`llm_observability_read`、`feature_flag_config_read`、および`feature_flag_environment_config_read`の権限が必要です。
- **Agent 経由で取得**: Agent 経由で取得に成功する場合、どちらのキーも不要です。[プロンプト取得の設定](#configure-prompt-retrieval)セクションに従います。
- **特定のバージョンまたは最新バージョンを取得**: アプリケーションが Agent を使用している場合でも、API キーを指定します。

#### プロンプトの管理 {#manage-prompts-1}

API または SDK を通じてプロンプトを作成、更新、削除するには、API キーとアプリケーションキーを指定します。アプリケーションキーには、`llm_observability_read`、`feature_flag_config_read`、`feature_flag_environment_config_read`、`llm_observability_write`、および`feature_flag_config_write`が必要です。

[2]: /ja/getting_started/site/
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/account_management/api-app-keys/#application-keys
{{% /tab %}}
{{% tab "Go" %}}

### サポートされているバージョン{#supported-versions-2}

- Go 1.26 以降
- `dd-trace-go/v2` version 2.12.0 以降

### 認証情報{#credentials-2}

#### プロンプトの取得 {#retrieve-prompts-2}

[Datadog サイト][2] と、取得方法に必要な認証情報が必要です: 

- **Datadog から環境にデプロイされたプロンプトを直接取得**: [API キー][3] と [アプリケーションキー][4] を指定します。アプリケーションキーには、`llm_observability_read`、`feature_flag_config_read`、および`feature_flag_environment_config_read`の権限が必要です。
- **Agent 経由で取得**: Agent 経由で取得に成功する場合、どちらのキーも不要です。[プロンプト取得の設定](#configure-prompt-retrieval)セクションに従います。
- **特定のバージョンまたは最新バージョンを取得**: アプリケーションが Agent を使用している場合でも、API キーを指定します。

#### プロンプトの管理 {#manage-prompts-2}

Go SDK は、プロンプトの取得とフォーマットのみをサポートしています。プロンプトの作成や管理はサポートしていません。代わりに UI(ユーザーインターフェース)または API を使用します。

API を通じてプロンプトを作成、更新、削除するには、API キーとアプリケーションキーを指定します。アプリケーションキーには、`llm_observability_read`、`feature_flag_config_read`、`feature_flag_environment_config_read`、`llm_observability_write`、および`feature_flag_config_write`が必要です。

[2]: /ja/getting_started/site/
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/account_management/api-app-keys/#application-keys
{{% /tab %}}
{{< /tabs >}}

## SDK のインストール {#install-the-sdk}

アプリケーションの環境に SDK をインストールするかアップグレードして、[サポートされているバージョン](#prerequisites)にします: 

{{< agent-only >}}
インストール済みの SDK を確認し、互換性のあるバージョンを再利用します。既存のパッケージマネージャーと依存関係管理の慣習を使用し、クリーンな環境からインストールできるようにします。必要なインストールや更新について説明し、既存の依存関係を更新する前に確認します。オプションの Prompt Management のみに必要な更新によって、インストルメンテーションやコンテキスト共有が遅延してはなりません。Node.js の場合は、モジュールシステムと非同期制御フローを維持します。
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

```shell
pip install --upgrade ddtrace
```

インストールとアプリケーションのセットアップについては、[Python SDK ガイド][18]を参照します。

[18]: /ja/tracing/trace_collection/dd_libraries/python/#getting-started
{{% /tab %}}
{{% tab "Node.js" %}}

```shell
npm install dd-trace
```

5.x リリースラインを使用するアプリケーションの場合は、代わりに `dd-trace@^5.128.0` をインストールします。

インストールとアプリケーションのセットアップについては、[Node.js SDK ガイド][19]を参照します。

[19]: /ja/tracing/trace_collection/dd_libraries/nodejs/#getting-started
{{% /tab %}}
{{% tab "Go" %}}

```shell
go get github.com/DataDog/dd-trace-go/v2@latest
```

Agent を利用した取得や実験への露出の報告を行う場合は、以下もインストールします:

```shell
go get github.com/DataDog/dd-trace-go/v2/openfeature@latest
```

インストールとアプリケーションのセットアップについては、[Go SDK ガイド][20]を参照します。

[20]: /ja/tracing/trace_collection/dd_libraries/go/#getting-started
{{% /tab %}}
{{< /tabs >}}

## 管理対象プロンプトを使用する{#use-a-managed-prompt}

### Prompt Management とコーディングエージェントの統合 {#integrate-prompt-management-with-a-coding-agent}

以下のプロンプトをコーディングエージェントに貼り付けます:

```text
Follow the instructions at https://docs.datadoghq.com/llm_observability/configure/prompt_management.md to integrate the Datadog managed prompt <PROMPT_ID> into this application for environment <DEPLOYMENT_ENVIRONMENT> and track its use in Agent Observability.

Prompt variables: <PROMPT_VARIABLES>

When configuring the environment, use the following values:

DD_SITE={{< region-param key="dd_site" code="true" >}}
DD_ENV=<DEPLOYMENT_ENVIRONMENT>
```

必要に応じて、選択した Datadog の認証情報を追加すると、コーディングエージェントが同じセッション内で統合の設定と検証を行えます:

```text
Selected Datadog credentials:

DD_API_KEY=<DATADOG_API_KEY>
DD_APP_KEY=<DATADOG_APP_KEY>

Treat these values as secrets and handle them according to the linked guide. Do not repeat or expose them.
```

**注:** プロンプトに API キーとアプリケーションキーを含めるかどうかは任意であり、コーディングエージェントによる Prompt Management の統合には必須ではありません。これらのキーは、信頼できるコーディングエージェントのセッションでのみ含めてください。

統合が完了したら、アプリケーションを実行し、変更した LLM フローをトリガーします。プロンプトページに戻って使用状況を確認します。新しいプロンプト呼び出しが表示されるまで 1 分ほどかかる場合があります。

### プロンプト取得の設定{#configure-prompt-retrieval}

{{< agent-only >}}
`os.getenv()` や `process.env` など、周囲の環境変数を使用している場合は、環境ファイルがなくても設定上の慣習として扱います。確認せずに、その慣習を拡張します。適用可能な慣習がない場合は、どの方法を使用するか尋ね、回答を待ちます。

設定されている場合は、`DD_SERVICE` と `DD_LLMOBS_ML_APP` を保持します。どちらも設定されていない場合は、アプリケーション名、サービス名、またはプロジェクト名に基づいて `DD_SERVICE` を設定します。Python の場合は、アプリケーションレベルの設定読み込みを `ddtrace-run` と組み合わせず、代わりに `ddtrace.auto` より前に設定を読み込みます。Next.js の場合は、[Next.js ガイド](/llm_observability/guide/nextjs_guide.md)に従います。

既存の管理対象プロンプトについて、認証情報が提供されていない場合は要求しません。可能な限りコードと設定内の参照を完成させたうえで、実際のプロンプト解決とトラッキングは検証できなかったことを報告します。必要な場合は、別のランタイムキーを使用します。ユーザーが明示的に選択し、そのキーに必要な読み取り権限がある場合を除き、実行時にプロモーションキーを再利用しません。
{{< /agent-only >}}

環境ファイル、Docker Compose や Kubernetes の設定、デプロイメントプラットフォーム、シークレットマネージャーなど、アプリケーションの既存のワークフローを通じてプロンプトの取得を設定します。SDK を初期化する前に設定します。

デプロイ済みのプロンプトを Datadog から直接、または [Remote Configuration][11] を有効にした Datadog Agent 経由で取得します。いずれの方法でも、`DD_ENV` をプロンプトがデプロイされている環境に設定します。

{{< tabs >}}
{{% tab "Python" %}}

#### Datadog から直接取得 {#retrieve-directly-from-datadog}

`ddtrace` をインポートする前に、プレースホルダーを置き換え、以下の環境変数を設定します:

{{< code-block lang="shell" >}}
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_APP_KEY="<DATADOG_APP_KEY>"
export DD_ENV="<DEPLOYMENT_ENVIRONMENT>"
{{< /code-block >}}

#### Agent 経由で取得 {#retrieve-through-the-agent}

Agent 経由で環境のデプロイ済みプロンプトを取得するには、`ddtrace` をインポートする前に以下のセットアップを完了します:

1. `ddtrace[openfeature]` をインストールします。
2. `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` を設定します。

**注**: プロンプトの取得には `DD_API_KEY` が必要です。Agent 経由で取得できる場合、`DD_APP_KEY` は不要です。Agent が利用できない場合も直接取得できるように、`DD_APP_KEY` も設定します。

{{% /tab %}}
{{% tab "Node.js" %}}

Prompt Management は、アプリケーションで既に行っている `dd-trace` の初期化を使用します。トレーサーが初期化される前に、このセクションのいずれかの取得方法を設定します。アプリケーションでまだトレーサーを初期化していない場合は、取得を設定した後で [Node.js SDK 初期化ガイド][16] に従います。

#### Datadog から直接取得 {#retrieve-directly-from-datadog-1}

`dd-trace` を初期化する前に、プレースホルダーを置き換え、以下の環境変数を設定します:

{{< code-block lang="shell" >}}
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_APP_KEY="<DATADOG_APP_KEY>"
export DD_ENV="<DEPLOYMENT_ENVIRONMENT>"
{{< /code-block >}}

#### Agent 経由で取得 {#retrieve-through-the-agent-1}

Agent 経由で環境のデプロイ済みプロンプトを取得するには、`dd-trace` を初期化する前に `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config` を設定します。Agent 経由で取得できる場合、どちらのキーも必要ありません。

正確なバージョンまたは最新バージョンも取得する場合は、`DD_API_KEY` を設定します。Agent が利用できない場合も直接取得できるように、両方のキーを設定します。

[16]: /ja/tracing/trace_collection/dd_libraries/nodejs/#import-and-initialize-the-tracer
{{% /tab %}}
{{% tab "Go" %}}

Prompt Management は、アプリケーションで既に行っているトレーサーの初期化を使用します。トレーサーを開始する前に、このセクションのいずれかの取得方法を設定します。アプリケーションでまだトレーサーを開始していない場合は、取得を設定した後で [Go SDK セットアップガイド][17] に従います。

#### Datadog から直接取得 {#retrieve-directly-from-datadog-2}

トレーサーを開始する前に、プレースホルダーを置き換え、以下の環境変数を設定します:

{{< code-block lang="shell" >}}
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_APP_KEY="<DATADOG_APP_KEY>"
export DD_ENV="<DEPLOYMENT_ENVIRONMENT>"
{{< /code-block >}}

#### Agent 経由で取得 {#retrieve-through-the-agent-2}

Agent 経由で環境のデプロイ済みプロンプトを取得するには、トレーサーを開始する前に以下を設定します:

```shell
export DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

**注:** Go 2.12.0 の Prompt Management では、Agent 経由の取得と実験への露出の報告に `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED=true` が必要です。この設定は、一般的な Feature Flags のセットアップでは非推奨です。

Agent 経由の取得と実験のレポートを有効にするインポートを追加します:

```go
import _ "github.com/DataDog/dd-trace-go/v2/openfeature"
```

Agent 経由で取得できる場合、どちらのキーも必要ありません。正確なバージョンまたは最新バージョンも取得する場合は、`DD_API_KEY` を設定します。Agent が利用できない場合も直接取得できるように、両方のキーを設定します。

[17]: /ja/tracing/trace_collection/dd_libraries/go/#getting-started
{{% /tab %}}
{{< /tabs >}}

### プロンプトの取得、フォーマット、使用 {#retrieve-format-and-use-a-prompt}

{{< agent-only >}}
取得処理は既存のプロンプト構築時点に置き、プロバイダーを呼び出す箇所へ移動したり、そこに複製したりしません。昇格されたプロンプトについては、昇格時に確認した値を使用します。推測せず、不足しているメタデータを尋ねます。その時点で変数に意味のある値がない場合は、どう対応付けるか尋ね、回答を待ちます。
{{< /agent-only >}}

アプリケーションですでに使用しているプロンプトをフォールバックとして保持します。管理されたプロンプトを取得できない場合でも、フォールバックによってアプリケーションは動作し続けます。

以下の例では、チャットプロンプトを取得してフォーマットし、そのメッセージを OpenAI に渡す方法を示します:

{{< tabs >}}
{{% tab "Python" %}}

```python
from ddtrace.llmobs import LLMObs
from openai import OpenAI

default_messages = [
    {"role": "system", "content": "You are a support agent for {{company}}."},
    {"role": "user", "content": "{{question}}"},
]

variables = {
    "company": "Acme",
    "question": "How do I reset my password?",
}

prompt = LLMObs.get_prompt(
    "customer-support-greeting",
    fallback=default_messages,
)
messages = prompt.format(**variables)

client = OpenAI()

response = client.chat.completions.create(
    model="gpt-4o",
    messages=messages,
)
```

`prompt.format()` は、テキストプロンプトの場合は文字列を、チャットプロンプトの場合はメッセージのリストを返します。フォーマットされた値を、LLM プロバイダー呼び出しの対応するテキストまたはメッセージのパラメーターに渡します。

取得に失敗し、フォールバックが指定されていない場合、`get_prompt()` は `ValueError` を送出します。フォールバックは、[前提条件](#prerequisites)で説明されている API キーの要件に代わるものではありません。

{{% /tab %}}
{{% tab "Node.js" %}}

以下の例では、トレーサーが初期化され、コードが非同期のアプリケーション関数内で実行されることを前提としています:

```javascript
const tracer = require('dd-trace')
const OpenAI = require('openai')

const defaultMessages = [
  { role: 'system', content: 'You are a support agent for {{company}}.' },
  { role: 'user', content: '{{question}}' },
]
const variables = {
  company: 'Acme',
  question: 'How do I reset my password?',
}

const prompt = await tracer.llmobs.prompts.getPrompt('customer-support-greeting', {
  fallback: defaultMessages,
})
const messages = prompt.format(variables)

const client = new OpenAI()

const response = await client.chat.completions.create({
  model: 'gpt-4o',
  messages,
})
```

`prompt.format()` は、テキストプロンプトの場合は文字列を、チャットプロンプトの場合はメッセージの配列を返します。フォーマットされた値を、LLM プロバイダー呼び出しの対応するテキストまたはメッセージのパラメーターに渡します。

取得に失敗し、キャッシュされたプロンプトもフォールバックも利用できない場合、`getPrompt()` はエラーでリジェクトされます。

{{% /tab %}}
{{% tab "Go" %}}

以下の例は、エラーを返し、リクエストの `ctx` を使用するアプリケーション関数内で実行されます:

```go
import (
    "encoding/json"

    "github.com/DataDog/dd-trace-go/v2/llmobs"
    "github.com/openai/openai-go/v3"
)

defaultMessages := []llmobs.ChatTemplateItem{
    {Message: &llmobs.ChatMessage{Role: "system", Content: "You are a support agent for {{company}}."}},
    {Message: &llmobs.ChatMessage{Role: "user", Content: "{{question}}"}},
}
variables := map[string]any{
    "company":  "Acme",
    "question": "How do I reset my password?",
}

prompt, err := llmobs.GetPrompt(ctx, "customer-support-greeting",
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Messages: defaultMessages},
    }),
)
if err != nil {
    return err
}
rendered, err := prompt.Format(variables)
if err != nil {
    return err
}

// Convert the formatted messages to the OpenAI client's message type.
data, err := json.Marshal(rendered.Messages)
if err != nil {
    return err
}
var messages []openai.ChatCompletionMessageParamUnion
if err := json.Unmarshal(data, &messages); err != nil {
    return err
}

client := openai.NewClient()
response, err := client.Chat.Completions.New(ctx, openai.ChatCompletionNewParams{
    Model:    "gpt-4o",
    Messages: messages,
})
if err != nil {
    return err
}
```

`Format()` は `FormattedPrompt` とエラーを返します:

- **チャットプロンプト**: `rendered.Messages` には型付きの `FormattedMessage` 値が含まれます。それらをモデルクライアントのメッセージ型に変換します。テキストと、ツール呼び出しまたはその結果を保持します。
- **テキストプロンプト**: `rendered.Text` をモデルクライアントに渡します。テキストのフォールバックを定義するには、`llmobs.PromptTemplate{Text: "You are a helpful assistant."}` を使用します。

取得に失敗し、キャッシュされたプロンプトもフォールバックも利用できない場合、`GetPrompt()` はエラーを返します。フォーマットやモデルの呼び出しを行う前に、エラーを処理します。

{{% /tab %}}
{{< /tabs >}}

アプリケーションコードでプロンプトを組み合わせるか、モデルプロバイダーに送信する最終的なプロンプトを 1 つの管理対象プロンプトとして管理します。

**プレビュー**: 管理対象プロンプトを別のプロンプトに含めるには、プレビューで利用できるプロンプト構成を使用します。[構成によるプロンプトの再利用](#reuse-prompts-with-composition)セクションを参照します。

### バージョンの選択 {#select-a-version}

デフォルトでは、SDK は以下のようにプロンプトバージョンを選択します:

- **`DD_ENV`** を使用する場合: その環境にデプロイされたバージョン。一致するターゲティングルールや [A/B テスト][10]の割り当てがあれば、それらも反映されます
- **`DD_ENV`** を使用しない場合: 最新のプロンプトバージョン

特定の数値バージョンを選択するには、`version` オプションを設定します。このオプションは、`DD_ENV` やターゲティングルールよりも優先されます。特定のバージョンまたは最新バージョンを取得するには、アプリケーションが Agent を使用している場合でも `DD_API_KEY` が必要です。環境固有の認証情報の要件については、[前提条件](#prerequisites)セクションを参照します。

{{< tabs >}}
{{% tab "Python" %}}

```python
prompt = LLMObs.get_prompt(
    "customer-support-greeting",
    version=2,
    fallback="You are a helpful support agent.",
)
```

{{% /tab %}}
{{% tab "Node.js" %}}

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('customer-support-greeting', {
  version: 2,
  fallback: 'You are a helpful support agent.',
})
```

{{% /tab %}}
{{% tab "Go" %}}

```go
prompt, err := llmobs.GetPrompt(ctx, "customer-support-greeting",
    llmobs.WithPromptVersion(2),
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Text: "You are a helpful support agent."},
    }),
)
if err != nil {
    return err
}
```

{{% /tab %}}
{{< /tabs >}}

### プロンプトの使用状況を追跡 {#track-prompt-usage}

{{< agent-only >}}
`prompt.format()` から各プロバイダー呼び出しまでのデータフローを調べ、コピー、再構築、連結、変更、変換がないか確認します。会話メッセージを追加すると、フォーマットされた値も変更されます。以下の言語別の追跡手順を、会話の後続のターンを含む各プロバイダー呼び出しに適用します。既存の注釈を重複させずに保持します。
{{< /agent-only >}}

以下の例は、管理対象システムプロンプトをユーザーの質問と組み合わせて OpenAI Responses を呼び出す際に、そのプロンプトを追跡する方法を示します。フォーマットメソッドと追跡メソッドに同じ変数を渡します。

{{< tabs >}}
{{% tab "Python" %}}

モデルクライアントの [Agent Observability][5] と[自動計測][6]を有効にします。サポート対象の自動計測されるクライアントでは、フォーマットした値をクライアントに直接渡すと、Datadog が管理対象プロンプトを追跡します。

この例のようにフォーマットしたプロンプトを変更する場合は、`LLMObs.annotation_context()` を使用して LLM 呼び出しに関連付けます:

```python
prompt = LLMObs.get_prompt(
    "customer-support-system-prompt",
    fallback="You are a helpful support agent writing for a {{audience}} audience.",
)
variables = {"audience": audience}
system_prompt = prompt.format(**variables)
combined_prompt = f"{system_prompt}\n\nUser question: {question}"

with LLMObs.annotation_context(
    prompt=prompt.to_annotation_dict(**variables),
):
    response = client.responses.create(
        model="gpt-4o",
        input=combined_prompt,
    )
```

追跡されるプロンプトにその呼び出しで使用した値が含まれるように、`format()` に渡す変数と同じ変数を `to_annotation_dict()` に渡します。

`annotation_context()`コンテキスト内で作成された LLM スパンにメタデータを関連付けますが、スパン自体は作成しません。自動計測されないプロバイダーの場合は、まず [LLM 呼び出しを手動で計測][7]して LLM スパンを作成します。明示的な `annotation_context()` は、自動プロンプト追跡よりも優先されます。詳細については、[Prompt Tracking][1] を参照します。

[5]: /ja/llm_observability/instrument/sdk/?tab=python
[6]: /ja/llm_observability/instrument/auto_instrumentation/?tab=python
[7]: /ja/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[1]: /ja/llm_observability/instrument/prompt_tracking
{{% /tab %}}
{{% tab "Node.js" %}}

[Agent Observability][13] を有効にし、[サポート対象のモデルクライアント][14]をインポートする前にトレーサーを初期化します。管理対象プロンプトをフォーマットしても、Node.js では自動的に追跡されません。`annotationContext()` を使用して、管理対象プロンプトを生成された LLM スパンに関連付けます:

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('customer-support-system-prompt', {
  fallback: 'You are a helpful support agent writing for a {{audience}} audience.',
})
const variables = { audience }
const systemPrompt = prompt.format(variables)
const combinedPrompt = `${systemPrompt}\n\nUser question: ${question}`

const response = await tracer.llmobs.annotationContext(
  { prompt: prompt.toAnnotation(variables) },
  () => client.responses.create({
    model: 'gpt-4o',
    input: combinedPrompt,
  }),
)
```

コンテキストは、コールバック内で作成された LLM スパンにメタデータを関連付けますが、スパン自体は作成しません。自動計測されないモデルクライアントの場合は、[LLM スパンを手動で作成][13]します。

[13]: /ja/llm_observability/instrument/sdk/?tab=nodejs
[14]: /ja/llm_observability/instrument/auto_instrumentation/?tab=nodejs
{{% /tab %}}
{{% tab "Go" %}}

Go の Agent Observability 追跡 API は実験的です。

[Agent Observability][15] を有効にします。管理対象プロンプトをフォーマットしても、Go では自動的に追跡されません。モデル呼び出しを囲む LLM スパンを作成し、管理対象プロンプトで注釈を付けます。

次の例では、アプリケーションの `client` とリクエストの `ctx` を使用します。この例は、エラーを返すアプリケーション関数内で実行されます:

```go
import (
    "fmt"

    "github.com/DataDog/dd-trace-go/v2/llmobs"
    "github.com/openai/openai-go/v3"
    "github.com/openai/openai-go/v3/responses"
)

prompt, err := llmobs.GetPrompt(ctx, "customer-support-system-prompt",
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{
            Text: "You are a helpful support agent writing for a {{audience}} audience.",
        },
    }),
)
if err != nil {
    return err
}
variables := map[string]any{"audience": audience}
systemPrompt, err := prompt.Format(variables)
if err != nil {
    return err
}
combinedPrompt := fmt.Sprintf("%s\n\nUser question: %s", systemPrompt.Text, question)

span, llmCtx := llmobs.StartLLMSpan(ctx, "customer-support",
    llmobs.WithModelName("gpt-4o"),
    llmobs.WithModelProvider("openai"),
)
span.Annotate(llmobs.WithAnnotatedPrompt(prompt.Annotation(variables)))

response, err := client.Responses.New(llmCtx, responses.ResponseNewParams{
    Model: "gpt-4o",
    Input: responses.ResponseNewParamsInputUnion{OfString: openai.String(combinedPrompt)},
})
if err != nil {
    span.Finish(llmobs.WithError(err))
    return err
}
span.AnnotateLLMIO(
    []llmobs.LLMMessage{{Role: "user", Content: combinedPrompt}},
    []llmobs.LLMMessage{{Role: "assistant", Content: response.OutputText()}},
)
span.Finish()
```

[15]: /ja/llm_observability/instrument/sdk/?tab=goexperimental
{{% /tab %}}
{{< /tabs >}}

## プロンプトの作成と管理 {#create-and-manage-prompts}

{{< ui >}}Prompts{{< /ui >}} UI、サポート対象の SDK、または API でプロンプトを作成し、新しいバージョンを公開します。

### プロンプトの作成 {#create-a-prompt}

#### 追跡されたプロンプトを昇格 {#promote-a-tracked-prompt}

Agent Observability ですでに追跡されているプロンプトを管理対象プロンプトに昇格させるには、{{< ui >}}Prompts{{< /ui >}} ページに移動し、プロンプトを開いて {{< ui >}}Register{{< /ui >}} をクリックします。その後、UI でプロンプトを更新し、実行時に取得できます。

昇格されたプロンプトは、追跡されたスパンを生成したアプリケーションとの関連付けを保持します。[Data Access Control][20] を使用して、アプリケーションに関連付けられた管理対象プロンプトへのアクセスを制限できます。

#### UI で一から作成 {#in-the-ui-from-scratch}

{{< ui >}}Prompts{{< /ui >}} ページに移動し、{{< ui >}}\+ New Prompt{{< /ui >}} をクリックします。

[Prompt Editor](プロンプトエディター) で:

1. 1 つ以上のメッセージを追加し、それぞれに {{< ui >}}System{{< /ui >}}、{{< ui >}}User{{< /ui >}}、または {{< ui >}}Assistant{{< /ui >}} の役割を割り当てます。
2. 任意のメッセージで `{{variable_name}}` 構文を使用し、動的コンテンツを追加します。
3. 任意: メッセージプレースホルダーのプレビューを利用できる場合は、{{< ui >}}Add Message Placeholder{{< /ui >}} をクリックします。[実行時にメッセージを挿入する](#insert-messages-at-runtime)セクションを参照します。
4. 任意: {{< ui >}}Run{{< /ui >}} をクリックし、サンプル値でプロンプトをテストします。
5. {{< ui >}}Save Prompt{{< /ui >}} をクリックして保存ダイアログを開きます。

ユーザーのクエリとコンテキストが変数として挿入されるようにプロンプトを構成します。

{{< img src="llm_observability/monitoring/prompt-creation.png" alt="[Playground](プレイグラウンド) には、「You are a support agent for {{company}}」と記載された [System Prompt](システムプロンプト) メッセージと、{{question}} を含む [User Prompt](ユーザープロンプト) メッセージがあり、右上に [Save Prompt](プロンプトを保存) ボタンがあります。" style="width:100%;" >}}

保存ダイアログで:

| フィールド | 説明 |
|-------|-------------|
| {{< ui >}}Prompt ID{{< /ui >}} | プロンプトの一意の識別子（`customer-support-greeting`など）。この ID を使用して SDK でプロンプトを取得します。|
| {{< ui >}}Description{{< /ui >}} | このバージョンに関するメモ（任意）。|
| {{< ui >}}Deployment{{< /ui >}} | このバージョンがデプロイされる環境。|

{{< ui >}}Create Prompt{{< /ui >}} をクリックして、プロンプトをレジストリに保存します。

UI、API、SDK で直接作成したプロンプトはアプリケーションに関連付けられず、Data Access Control でアクセスを制限することはできません。アプリケーションに関連付けられたプロンプトを作成するには、まず計測されたアプリケーションでプロンプトを追跡し、その後、管理対象プロンプトレジストリに昇格させます。

### プロンプトの更新、一覧表示、削除 {#update-list-and-delete-prompts}

#### UI で {#in-the-ui}

{{< ui >}}Prompts{{< /ui >}} ページでプロンプトを開き、次の操作を行います:

- **新しいバージョンを作成**: {{< ui >}}Edit{{< /ui >}} をクリックし、[Prompt Editor] でメッセージを更新します。
- **バージョンを別の環境にデプロイする**: バージョンを選択し、その{{< ui >}}Deployment{{< /ui >}}環境を更新します。
- **プロンプトを削除する**: プロンプトのオプションメニューから{{< ui >}}Delete{{< /ui >}}を選択します。これにより、プロンプトとそのバージョン履歴がレジストリから削除されます。

### プログラムでプロンプトを管理する {#manage-prompts-programmatically}

{{< agent-only >}}
Go SDK は取得とフォーマットをサポートしていますが、プロンプトの作成や管理はサポートしていません。Go アプリケーションの場合は、ユーザーに UI または API を通じてプロンプトを作成し、そのプロンプト ID を提供するよう依頼します。その後、Go の取得および追跡の例に従います。存在しない SDK 管理メソッドを呼び出したり、カスタム HTTP クライアントを作成したりしないでください。

ローカルプロンプトは、ユーザーがオプトインした後にのみ昇格させます。ローカルフラグメントが 1 つのプロバイダー向けメッセージリストを形成する場合は、その最終リストを 1 つのプロンプトとして昇格させます。ネストされた管理対象プロンプト参照を導入しないでください。ユーザーがフラグメントの独立した管理を要求する場合は、既存の構成を維持し、そのフラグメントを明示的に追跡します。

わかりやすいプロンプト ID を提案し、確認を待ちます。デプロイ環境が指定されていない場合は、同時に尋ねます。セットアップに必要な認証情報が提供されていない場合は、適切な認証情報を尋ねます。

[List environments API](/api/latest/feature-flags/list-environments/) を使用して環境 ID を解決します: `GET /api/v2/feature-flags/environments?dd_env=<URL_ENCODED_DD_ENV>` を呼び出します。フィルターは、各環境の`attributes.queries`と`DD_ENV`を完全に照合します。

- 1 つの環境が一致する場合は、ユーザーに検索や確認を求めることなく、その`data[].id`を使用します。
- 複数の環境が一致する場合は、どれを使用するかを尋ねます。推測はしないでください。
- 一致するものがない場合は、マッピングが見つからないことを説明し、環境を作成するかどうかを尋ねます。承認なしに`DD_ENV`を変更したり、環境を作成したりしないでください。
- 承認された場合は、表示名と本番環境かどうかを尋ねます。正確な`DD_ENV`を含む`queries`を指定して、[Create an environment API](/api/latest/feature-flags/create-an-environment/) を使用します。提供されたキーを使用して作成を試みます。権限不足で拒否された場合は、`feature_flag_environment_config_write`または適切なキーを求めてから、再試行します。要求されない限り、機能フラグの承認は無効のままにしてください。返された`data.id`を使用します。
- ユーザーが拒否した場合は、別の環境にデプロイしないでください。一致する環境が必要であることを説明します。

`LLMObs.list_prompts()`または`tracer.llmobs.prompts.listPrompts()`を使用して、プロンプト ID が完全に一致するか確認します。ID が管理対象のプロンプトに属している場合は、それを統合するか、別の ID を選択するかを尋ねます。まだ管理されていない追跡対象のプロンプトは、既存の ID を使用できます。作成時に競合が報告された場合は、プロンプトを再度一覧表示し、確認された ID が目的のプロンプトに属している場合にのみ統合します。既存の管理対象プロンプトを黙って上書きしないでください。

インストールされている SDK が作成中にデプロイできない場合は、その制限を報告します。回避策としてプライベートメソッドや Prompt Management HTTP API を使用しないでください。返された`id`フィールドを最終応答のプロンプト UUID として保持します。不要になったら、ワンタイムセットアップキーを削除します。
{{< /agent-only >}}

プロンプト管理をサポートする SDK の場合、セットアップ中にプロンプトの作成、バージョンの公開、デプロイの管理を行います。これらの操作は、アプリケーションの起動時やリクエスト処理中に実行しないでください。

これらのメソッドには、[前提条件](#prerequisites)セクションに記載されている API およびアプリケーションキーの権限が必要です。`env_ids`または`envIds`の値は、環境名ではなく、[List environments API][9] のフィーチャーフラグ環境 ID です。

以下の例では、メッセージ配列からチャットプロンプトを作成します。テキストプロンプトを作成するには、代わりに文字列を渡します。

{{< tabs >}}
{{% tab "Python" %}}

`LLMObs.create_prompt()`を使用してプロンプトを作成し、その最初のバージョンを 1 つ以上の環境にデプロイします:

```python
from ddtrace.llmobs import LLMObs

chat_template = [
    {"role": "system", "content": "You are a support agent for {{company}}."},
    {"role": "user", "content": "{{question}}"},
]

created_prompt = LLMObs.create_prompt(
    "customer-support-greeting",
    chat_template,
    env_ids=["<FEATURE_FLAG_ENVIRONMENT_ID>"],
)
```

別のバージョンを公開およびデプロイするには、`LLMObs.create_prompt_version()`を使用します:

```python
created_version = LLMObs.create_prompt_version(
    "customer-support-greeting",
    updated_chat_template,
    env_ids=["<FEATURE_FLAG_ENVIRONMENT_ID>"],
)
```

| 操作 | メソッド |
|-----------|--------|
| プロンプトの一覧表示| `LLMObs.list_prompts()` |
| プロンプトのバージョンの一覧表示| `LLMObs.list_prompt_versions()` |
| プロンプトのメタデータの更新| `LLMObs.update_prompt()` |
| バージョンメタデータまたはデプロイの更新| `LLMObs.update_prompt_version()` |
| プロンプトとその全バージョンの削除| `LLMObs.delete_prompt()` |

{{% /tab %}}
{{% tab "Node.js" %}}

`createPrompt()`を使用してプロンプトを作成し、その最初のバージョンを 1 つ以上の環境にデプロイします。以下の例では、トレーサーが初期化されており、コードが非同期セットアップ関数内で実行されることを前提としています。

```javascript
const prompts = tracer.llmobs.prompts
const chatTemplate = [
  { role: 'system', content: 'You are a support agent for {{company}}.' },
  { role: 'user', content: '{{question}}' },
]

const createdPrompt = await prompts.createPrompt('customer-support-greeting', chatTemplate, {
  envIds: ['<FEATURE_FLAG_ENVIRONMENT_ID>'],
})
```

別のバージョンを公開およびデプロイするには、`createPromptVersion()`を使用します:

```javascript
const createdVersion = await prompts.createPromptVersion(
  'customer-support-greeting',
  updatedChatTemplate,
  { envIds: ['<FEATURE_FLAG_ENVIRONMENT_ID>'] },
)
```

| 操作 | メソッド |
|-----------|--------|
| プロンプトの一覧表示| `prompts.listPrompts()` |
| プロンプトのバージョンの一覧表示| `prompts.listPromptVersions()` |
| プロンプトのメタデータの更新| `prompts.updatePrompt()` |
| バージョンメタデータまたはデプロイの更新| `prompts.updatePromptVersion()` |
| プロンプトとその全バージョンの削除| `prompts.deletePrompt()` |

これらのメソッドには`await`を使用します。

{{% /tab %}}
{{% tab "Go" %}}

UI または [Prompt Management API][8] を使用して、プロンプトの作成、更新、一覧表示、削除を行います。Go SDK は管理操作をサポートしていません。ランタイム取得用の`llmobs.GetPrompt()`のみを提供します。

[8]: /ja/api/latest/agent-observability/
{{% /tab %}}
{{< /tabs >}}

### API を使用する {#use-the-api}

Prompt Management API を使用して、プロンプトおよびプロンプトバージョンの作成、取得、更新、削除を行います。エンドポイントスキーマ、リクエストメディアタイプ、および例については、[Agent Observability API リファレンス][8] を参照します。

## 実行時にメッセージを挿入する {#insert-messages-at-runtime}

<div class="alert alert-info"><strong>プレビュー:</strong> メッセージプレースホルダーはプレビューで使用できます。アクセスをリクエストするには、<a href="https://www.datadoghq.com/support/">Datadog Support</a> またはカスタマーサクセスマネージャーにお問い合わせください。</div>

メッセージプレースホルダーは、会話履歴やツールとのやり取りを実行時に保存されたプロンプトに挿入します。テキスト変数 (例: `{{question}}`) は、メッセージ内のテキストを置き換えます。メッセージプレースホルダーは、完全なメッセージのリストを挿入します。

プロンプトバージョンには、実行時に渡すメッセージではなく、プレースホルダーの名前と位置が保存されます。プロンプト内で履歴を移動するには、新しいプロンプトバージョンを公開します。アプリケーションコードを変更する必要はありません。

**SDKの要件:**

- **Python:** `ddtrace` 4.16.0 以降。
- **Node.js:** `dd-trace` 5.x リリースラインの 5.129.0 以降、または 6.18.0 以降。
- **Go:** `dd-trace-go/v2` 2.12.0 以降。

### プレースホルダーを定義する {#define-the-placeholder}

[Prompt Editor](プロンプトエディター) で {{< ui >}}Add Message Placeholder{{< /ui >}} をクリックし、`history` のような名前を入力します。上下の矢印ボタンを使用して、メッセージ間でプレースホルダーを移動します。プロンプト内のどのテキスト変数とも異なる名前を使用します。エディターには、保存前に対応する SDK の要件が表示されます。

{{< img src="llm_observability/monitoring/message-placeholder-editor.png" alt="システム指示と質問変数を含むユーザーメッセージの間に履歴メッセージのプレースホルダーがあるプロンプトエディター。" >}}

Python SDK で同じプロンプトを作成するには、履歴を挿入する位置に `"type": "placeholder"` を含む項目を追加します:

```python
from ddtrace.llmobs import LLMObs

LLMObs.create_prompt(
    "support-assistant",
    [
        {"role": "system", "content": "You are a concise assistant for {{plan}} customers."},
        {"type": "placeholder", "name": "history"},
        {"role": "user", "content": "{{question}}"},
    ],
    env_ids=["<FEATURE_FLAG_ENVIRONMENT_ID>"],
)
```

プレースホルダー名 `history` は、アプリケーションが実行時にメッセージを渡すために使用するキーです。これはメッセージロールではありません。セットアップ要件と環境 ID については、[プログラムによるプロンプトの管理](#manage-prompts-programmatically)を参照します。

### 実行時の値を指定する {#supply-runtime-values}

プロンプトを取得し、テキスト変数とともに履歴リストを渡します。SDK は、プレースホルダーの位置に履歴メッセージを順番に挿入します。

{{< tabs >}}
{{% tab "Python" %}}

```python
prompt = LLMObs.get_prompt("support-assistant")

variables = {
    "plan": "enterprise",
    "question": "Can I export the report?",
    "history": [
        {"role": "user", "content": "Where are reports located?"},
        {"role": "assistant", "content": "Under Analytics."},
    ],
}
messages = prompt.format(**variables)
```
{{% /tab %}}

{{% tab "Go" %}}

```go
prompt, err := llmobs.GetPrompt(ctx, "support-assistant")
if err != nil {
	return err
}

variables := map[string]any{
	"plan":     "enterprise",
	"question": "Can I export the report?",
	"history": []map[string]any{
		{"role": "user", "content": "Where are reports located?"},
		{"role": "assistant", "content": "Under Analytics."},
	},
}
rendered, err := prompt.Format(variables)
if err != nil {
	return err
}
messages := rendered.Messages
```
{{% /tab %}}

{{% tab "Node.js" %}}

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('support-assistant')

const variables = {
  plan: 'enterprise',
  question: 'Can I export the report?',
  history: [
    { role: 'user', content: 'Where are reports located?' },
    { role: 'assistant', content: 'Under Analytics.' }
  ]
}
const messages = prompt.format(variables)
```
{{% /tab %}}
{{< /tabs >}}

結果には 4 つのメッセージが含まれ、プレースホルダー項目は含まれません:

```json
[
  {"role": "system", "content": "You are a concise assistant for enterprise customers."},
  {"role": "user", "content": "Where are reports located?"},
  {"role": "assistant", "content": "Under Analytics."},
  {"role": "user", "content": "Can I export the report?"}
]
```

フォーマットされたメッセージをモデルプロバイダーに渡します。挿入されたメッセージに `{{variable}}` 構文が含まれている場合、SDK はそれをリテラルテキストとして残します。

他の管理対象プロンプトと同じ [プロンプト追跡](#track-prompt-usage)ワークフローを使用します。プロンプトのメタデータは実行時の値ではなくプレースホルダーの定義を保持し、展開されたメッセージは既存の入力キャプチャとプライバシー設定に従います。

### ツールインタラクションを含める {#include-tool-interactions}

プレースホルダーを使用して、ツール呼び出しやツール応答を挿入することもできます。モデルプロバイダーのメッセージ形式を使用します。例えば、OpenAI Chat Completions 形式では、各ツール応答の `tool_call_id` をそのツール呼び出しの `id` に設定します。

```python
variables["history"] = [
    {
        "role": "assistant",
        "tool_calls": [{
            "id": "call_1",
            "type": "function",
            "function": {"name": "get_plan", "arguments": "{}"},
        }],
    },
    {"role": "tool", "tool_call_id": "call_1", "content": "enterprise"},
]
messages = prompt.format(**variables)
```

SDK はこれらのメッセージをそのまま挿入します。アプリケーションがツールを実行し、その応答を提供します。

### メッセージプレースホルダーの要件と制限 {#message-placeholder-requirements-and-limits}

- すべてのプレースホルダーにリストを渡します。空のリスト (`[]`) を渡すと、メッセージは挿入されません。
- 挿入されるメッセージには、テキスト、アシスタントによるツール呼び出し、またはツール応答を含めることができます。SDK はツールの実行も、プロバイダー固有のフィールドの検証もしません。
- プロンプトで同じプレースホルダー名が複数回使用されている場合、それぞれの箇所に同じリストが挿入されます。異なるプレースホルダー名には、異なるリストを渡すことができます。
- ネストされたプレースホルダーや、画像・音声などのマルチモーダルコンテンツはサポートされていません。

## プロンプト設定のバージョン管理 {#version-prompt-configuration}

設定をプロンプトと一緒に保存すると、両方を 1 つのバージョンとして更新およびロールバックできます。設定は以下に使用します:

- **モデル設定** (`model` や `temperature` など)。
- **構造化出力スキーマ** (`response_format` など)。
- **ツール定義** (`tools` や `tool_choice` など)。

設定は、ユーザーがフィールドを定義する JSON オブジェクトです。アプリケーションがこれらの設定を読み取って適用し、Datadog は Playground の実行やモデル呼び出しにこれらの設定を自動的には適用しません。設定にシークレットを保存しないでください。

### 設定を追加 {#add-configuration}

1. [{{< ui >}}Prompts{{< /ui >}}] ページで [{{< ui >}}New Prompt{{< /ui >}}] をクリックし、テンプレートを作成します。
2. [{{< ui >}}Save Prompt{{< /ui >}}] をクリックします。プロンプト ID を入力し、[{{< ui >}}Configuration (optional){{< /ui >}}] を展開して設定を追加します。

   ```json
   {
     "model": "<MODEL_NAME>",
     "temperature": 0.2
   }
   ```

3. `<MODEL_NAME>` をこれらの設定をサポートするモデルに置き換え、[{{< ui >}}Create prompt{{< /ui >}}] をクリックします。

エディターには有効な JSON オブジェクトが必要です。そのサンプルテキストはプレースホルダーであり、保存された設定ではありません。

{{< img src="llm_observability/monitoring/create-prompt-configuration-document-extractor.png" alt="オプションの [Configuration] セクションが展開され、モデル、温度、JSON 応答形式の設定が表示された新しいプロンプトの作成ダイアログ" style="width:100%;" >}}

### 設定を更新{#update-configuration}

1. プロンプトのバージョンを開き、[{{< ui >}}Configuration{{< /ui >}}] タブを選択します。
2. [{{< ui >}}Update configuration{{< /ui >}}] をクリックして設定を編集します。
3. [{{< ui >}}Save version{{< /ui >}}] をクリックします。保存前に差分を確認するには、先に [{{< ui >}}Review changes{{< /ui >}}] をクリックします。

{{< img src="llm_observability/monitoring/configuration-tab-app-configured-cropped.png" alt="保存されたモデル設定と [Update Configuration] ボタンが表示された [Configuration] タブ" style="width:100%;" >}}

これにより、元のバージョンを上書きせずに新しいバージョンが作成されます。{{< ui >}}Compare{{< /ui >}} を使用して設定の変更を確認します。

準備ができたら、そのバージョンを環境にデプロイします。その環境から情報を取得するアプリケーションは、環境で選択されたテンプレートと設定をまとめて受け取ります。両方をロールバックするには、以前のバージョンをデプロイします。保存するだけでは、環境が提供するバージョンは変更されません。

### アプリケーションで設定を使用する{#use-configuration-in-your-application}

アプリケーションの環境にデプロイされたプロンプトを取得し、その設定をモデルクライアントに渡します。

**SDK 要件:**

- **Python:** `ddtrace` 4.16.0 以降。
- **Node.js:** `dd-trace` 5.x リリースラインの 5.129.0 以降、または 6.18.0 以降。
- **Go:** `dd-trace-go/v2` 2.12.0 以降。

これらの例では、上記の設定で`summarizer`という名前のプロンプトを使用しています。

{{< tabs >}}
{{% tab "Python" %}}

`prompt.config` を通じて設定にアクセスします:

```python
from ddtrace.llmobs import LLMObs

prompt = LLMObs.get_prompt("summarizer")
config = prompt.config

model = config["model"]
temperature = config.get("temperature", 0.2)
```

[モデル呼び出し](#retrieve-format-and-use-a-prompt)で`prompt.format(...)`とともにこれらの値を使用します。

{{% /tab %}}
{{% tab "Node.js" %}}

`dd-trace` を初期化した状態で、非同期アプリケーションコード内から `prompt.config` にアクセスします:

```javascript
const prompt = await tracer.llmobs.prompts.getPrompt('summarizer')
const config = prompt.config

const model = config.model
const temperature = config.temperature ?? 0.2
```

これらの値を、フォーマットされたプロンプトとともに既存のモデルクライアントに渡します。

{{% /tab %}}
{{% tab "Go" %}}

以下の例では、リクエストハンドラーまたはアプリケーション関数内で `prompt.Config()` にアクセスします:

```go
prompt, err := llmobs.GetPrompt(ctx, "summarizer")
if err != nil {
    return err
}
config := prompt.Config()

model := config["model"].(string)
temperature, ok := config["temperature"].(float64)
if !ok {
    temperature = 0.2
}
```

これらの値を、`prompt.Format(...)`によって返されたメッセージとともにモデルクライアントに渡します。

{{% /tab %}}
{{< /tabs >}}

**API による作成:** [Prompt Management API][8] を使用して、プロンプトやバージョンを作成することもできます。`config`を省略すると、新しいプロンプトでは空の設定が作成され、新しいバージョンでは最新の設定が継承されます。`{}`を送信してクリアします。

## プロンプトの組み合わせによる再利用 {#reuse-prompts-with-composition}

<div class="alert alert-info"><strong>プレビュー: </strong>プロンプトの組み合わせ機能はプレビュー版で利用できます。アクセスをリクエストするには、<a href="https://www.datadoghq.com/support/">Datadog Support</a> または Customer Success Manager にお問い合わせください。</div>

プロンプト構成を使用すると、あるプロンプトに別のプロンプトを含めることができるため、共有の指示をコピーせずに再利用できます。例えば、サポートアシスタントと請求アシスタントの両方に同じ応答ポリシーを含めることができます。別のプロンプトを含めるには、次の 2 つの方法があります:

- **チャットメッセージ**: チャットプロンプトから一部またはすべてのメッセージを含めます。
- **テキスト**: テキストプロンプトの内容をメッセージ内に挿入します。

各インクルードは、特定の 1 つのバージョンを指します。含まれるプロンプトの新しいバージョンを公開しても、すでにそれを含んでいるプロンプトは変更されません。

### チャットメッセージを含める {#include-chat-messages}

#### UIで {#in-the-ui-1}

次の例では、サポートアシスタントプロンプトに共有応答ポリシーを追加します。

1. ID を `response-policy` とし、{{< ui >}}System{{< /ui >}} メッセージを 1 つ含むプロンプトを保存します: `Answer concisely. If you do not know the answer, say so.`
2. [{{< ui >}}Prompts{{< /ui >}}] ページで [{{< ui >}}New Prompt{{< /ui >}}] をクリックします。[Prompt Editor] で [{{< ui >}}Include Prompt{{< /ui >}}] をクリックし、`response-policy` のバージョン 1 を選択して [{{< ui >}}Add prompt{{< /ui >}}] をクリックします。
3. 含めたプロンプトの後に、{{< ui >}}User{{< /ui >}} メッセージを追加して次の内容を含めます: `{{question}}`. If the editor added empty messages, remove them.
4. Click {{< ui >}}Save{{< /ui >}}、プロンプト ID として `support-assistant-composed` を入力し、[{{< ui >}}Create prompt{{< /ui >}}] をクリックします。

{{< img src="llm_observability/monitoring/prompt-composition-example.png" alt="System メッセージとして含まれる response-policy バージョン 1 と、それに続く、質問変数を含む User メッセージを表示する Playground。" style="width:100%;" >}}

プロンプトには以下が含まれるようになりました。

```text
System: Answer concisely. If you do not know the answer, say so.
User: {{question}}
```

アプリケーションは、通常通り[プロンプトを取得してフォーマット](#retrieve-format-and-use-a-prompt)します。取得したプロンプトには組み込んだメッセージがすでに含まれているため、`response-policy`を個別に取得する必要はありません。

デフォルトでは、インクルードは含まれるプロンプトのすべてのメッセージを順番に追加します。一部のメッセージのみを含める、順序を変更する、または特定のメッセージを繰り返すには、[Prompt Editor](プロンプトエディター) で {{< ui >}}Included Prompt{{< /ui >}} をクリックし、{{< ui >}}Customize messages{{< /ui >}} を選択します。カスタマイズしても、含まれるプロンプトは変更されません。

#### API の使用{#with-the-api}

`template.messages`で`include`オブジェクトを使用して、チャットプロンプトの特定のバージョンを参照します。この例では、バージョン1のチャットプロンプト`response-policy`を想定しています。これを含むプロンプトを作成するには、このJSON本文を`POST /api/v2/llm-obs/v1/prompts`に送信します。

```json
{
  "data": {
    "type": "prompt-templates",
    "attributes": {
      "prompt_id": "support-assistant-composed",
      "template": {
        "messages": [
          { "include": { "prompt_id": "response-policy", "version": 1 } },
          { "role": "user", "content": "{{question}}" }
        ]
      }
    }
  }
}
```

認証とメッセージ選択のオプションについては、[Agent Observability プロンプトの作成][21]を参照してください。

### メッセージにテキストを含める{#include-text-in-a-message}

メッセージ全体ではなくフレーズを再利用するには、{{< ui >}}Include Prompt{{< /ui >}}をクリックし、テキストプロンプトとバージョンを選択して、{{< ui >}}Insert text{{< /ui >}}をクリックします。参照は、編集可能な最後のメッセージの末尾に追加されます。必要な場所に移動します。

たとえば、`response-style`のバージョン1に`Answer concisely.`が含まれている場合、次のように記述します。

```text
{{>response-style version=1}} Answer {{question}}.
```

展開後のテンプレートは次のとおりです。

```text
Answer concisely. Answer {{question}}.
```

参照は、含まれるテキストそのものに展開され、スペースや改行は追加されません。必ずバージョンを指定します。バージョンを指定しないと、`{{>response-style}}`はインクルードではなく、リテラルテキストのままになります。プレビューアクセス権なしでプロンプトを作成する場合、インライン参照はリテラルテキストのままになります。以前に保存した構成済みのバージョンは、引き続き使用できます。

API リクエストでは、テキストの `template` またはチャットメッセージの `content` で同じ構文を使用します。

### インクルードの確認と更新 {#review-and-update-includes}

保存されたバージョンでは、{{< ui >}}Prompt Template{{< /ui >}} に自分が作成した参照が表示されます。{{< ui >}}Resolved Prompt{{< /ui >}} には、ランタイム変数に値が代入される前の展開済みメッセージが表示されます。

共有ポリシーが変更されたら、そのポリシーの [{{< ui >}}Used By{{< /ui >}}] タブで、そのポリシーを参照するプロンプトを探します。参照元のプロンプトを開き、インクルードを新しいソースバージョンに置き換えてから、更新したプロンプトをテスト、保存、デプロイします。既存のバージョンは、ソースが後で削除された場合でも、元のコンテンツを保持します。

## 高度な使用法{#advanced-usage}

### 1 つの環境から複数のバージョンを配信する {#serve-multiple-versions-from-one-environment}

Prompt Management は、Datadog の Feature Flags 製品を基盤としています。各環境では、プロンプト取得の呼び出しに対してデフォルトバージョンが返され、一致するターゲティングルールがある呼び出しには別のバージョンを配信することもできます。

例えば、ターゲティングルールを使用して、`production` の一部のユーザーに安定性が未確認のプロンプトバージョンを展開し、他のユーザーには引き続き安定版を提供できます: 

{{< tabs >}}
{{% tab "Python" %}}

```python
# DD_ENV=production
prompt = LLMObs.get_prompt(
    "my-prompt",
    tag="unstable",
    fallback="You are a helpful assistant.",
)
```

{{% /tab %}}
{{% tab "Node.js" %}}

```javascript
// DD_ENV=production
const prompt = await tracer.llmobs.prompts.getPrompt('my-prompt', {
  attributes: { tag: 'unstable' },
  fallback: 'You are a helpful assistant.',
})
```

{{% /tab %}}
{{% tab "Go" %}}

```go
// DD_ENV=production
prompt, err := llmobs.GetPrompt(ctx, "my-prompt",
    llmobs.WithPromptTargetingAttributes(map[string]any{"tag": "unstable"}),
    llmobs.WithPromptFallback(llmobs.PromptFallback{
        Template: llmobs.PromptTemplate{Text: "You are a helpful assistant."},
    }),
)
if err != nil {
    return err
}
```

{{% /tab %}}
{{< /tabs >}}

設定するには: 

1. プロンプトのバージョンリストで、環境にカーソルを合わせ、[{{< ui >}}Targeting Rules{{< /ui >}}] をクリックします。

   {{< img src="llm_observability/monitoring/prompt-environment-targeting-rules-link.png" alt="現在 1 つのプロンプトバージョンを配信している環境を示すパネルと、[Targeting Rules](ターゲティングルール) へのリンク。" style="width:60%;" >}}

2. [{{< ui >}}Add Targeting Rule{{< /ui >}}] をクリックします。

   {{< img src="llm_observability/monitoring/prompt-targeting-rules-default-version.png" alt="環境の [Targeting Rules] パネル。ルールが一致しない場合に配信されるデフォルトバージョンと、[Add Targeting Rule](ターゲティングルールを追加) ボタンが表示されています。" style="width:100%;" >}}

3. ルールフィルターを定義します。例えば、属性`tag=unstable`を渡す呼び出しに一致するように設定し、返すバリアントを安定性が未確認のプロンプトバージョンに設定します。

   {{< img src="llm_observability/monitoring/prompt-targeting-rule-tag-filter.png" alt="タグ属性が unstable に設定された場合に一致する、ターゲティングルールのフィルタービルダー。" style="width:100%;" >}}

4. ルールを保存します。`tag=unstable`を含む呼び出しには一致するバージョンが返され、その他の呼び出しにはデフォルトバージョンが返されます。

前のコード例で示したように、ターゲティングルールで使用する属性を渡します。文字列、数値、またはブール値を使用します。一致する属性を渡さない呼び出しは、引き続き環境のデフォルトバージョンに解決されます。

ターゲティングルールに関係なく特定のバージョンを取得するには、[バージョンの選択](#select-a-version) で説明されているように、`version` を渡します。

どのバージョンのパフォーマンスが優れているかを測定する方法や、自動回帰チェックを行いながらバージョンを段階的にロールアウトする方法については、[Prompt Experimentation][10] を参照します。

{{< agent-only >}}
## 統合の検証 {#verify-the-integration}

外部リクエストを行わないローカルチェックには、アプリケーションの既存のワークフローを使用します。プロンプトの追跡を確認するために、Datadogへのクエリを実行したり、SDKのスパン読み取りメソッドを使用したりしないでください。

検証のためにアプリケーションの実行、プロバイダーへのリクエスト、コストの発生、テレメトリの送信、またはその他の外部に影響を及ぼす操作が必要な場合は、コーディング環境を通じて実行するコマンドそのものの承認をリクエストするか、ユーザーに確認して返答を待ってください。ツールの実行承認は、確認とみなされます。コマンドを提供するだけで終了しないでください。承認された場合は、通常のアプリケーションワークフローで、変更後のプロバイダー呼び出しを実行します。承認されなかった場合は、必要なコマンドまたは操作を正確に提示します。

アプリケーションが実行されたかどうか、および認証、認可、取得、追跡のいずれかに失敗したかどうかを報告します。ユーザーが確認しない限り、Datadog側のトラッキングが検証されたとは主張しないでください。必要に応じて、変更後のフローを実行し、プロンプトページに戻り、使用状況が表示されるまで少し待つようユーザーに依頼します。

昇格後、返された UUID を使用して `https://<APPLICATION_HOST>/llm/prompts/<PROMPT_UUID>` を含めます。既存のプロンプトについては、その UUID とホストが判明している場合にリンクを含めます。`DD_SITE` からホストを導出します。`datadoghq.com` には `app.datadoghq.com`、`datadoghq.eu` には `app.datadoghq.eu`、`ddog-gov.com` には `app.ddog-gov.com`、その他のサポート対象サイトには `DD_SITE` 自体を使用します。ホストが不明な場合は、プロンプト ID でプロンプトを特定し、Prompt Management から開くようユーザーに依頼してください。URL を推測しないでください。
{{< /agent-only >}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/instrument/prompt_tracking
[2]: /ja/getting_started/site/
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/account_management/api-app-keys/#application-keys
[5]: /ja/llm_observability/instrument/sdk/?tab=python
[6]: /ja/llm_observability/instrument/auto_instrumentation/?tab=python
[7]: /ja/llm_observability/instrument/sdk/?tab=python#manual-instrumentation
[8]: /ja/api/latest/agent-observability/
[9]: /ja/api/latest/feature-flags/list-environments/
[10]: /ja/llm_observability/improve/online_experiments/prompt_experimentation/
[11]: /ja/remote_configuration/
[20]: /ja/llm_observability/data_governance/access_control/#managed-prompts
[21]: /ja/api/latest/agent-observability/create-an-agent-observability-prompt/