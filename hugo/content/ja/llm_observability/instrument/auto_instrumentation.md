---
aliases:
- /ja/tracing/llm_observability/auto_instrumentation
- /ja/llm_observability/auto_instrumentation
- /ja/llm_observability/setup/auto_instrumentation
- /ja/llm_observability/sdk/auto_instrumentation
- /ja/llm_observability/instrumentation/auto_instrumentation/
- /ja/llm_observability/instrument/agentic/python/
- /ja/llm_observability/instrument/agentic/nodejs/
- /ja/llm_observability/instrument/agentic/java/
- /ja/llm_observability/instrumentation/agentic/python/
- /ja/llm_observability/instrumentation/agentic/nodejs/
- /ja/llm_observability/instrumentation/agentic/java/
description: Agent Observability インテグレーションを使用して、Python または Node.js アプリケーション内の LLM
  フレームワークおよびライブラリの自動トレースを有効にします。
further_reading:
- link: /llm_observability/instrument/sdk/
  tag: ドキュメント
  text: Agent Observability SDK リファレンス
- link: https://www.datadoghq.com/blog/llm-prompt-tracking
  tag: ブログ
  text: Datadog LLM Observability を使用した LLM プロンプトの追跡、比較、最適化
- link: https://www.datadoghq.com/blog/mcp-client-monitoring
  tag: ブログ
  text: Datadog LLM Observability を使用して MCP クライアントのエンドツーエンドの可視性を取得する
title: Agent Observability のための自動インスツルメンテーション
---
## 概要 {#overview}

Agent Observability は、さまざまな [LLM インテグレーション](#llm-integrations)を通じて、サポートされている LLM フレームワークやライブラリへの呼び出しを自動的にトレースし、注釈を付けることができます。[Agent Observability SDK][2] を使用して LLM アプリケーションを実行すると、これらの LLM インテグレーションはデフォルトで有効になり、コードを変更することなく、すぐにトレースと監視可能性を提供します。

<div class="alert alert-info">自動インスツルメンテーションは、<a href="#supported-frameworks-and-libraries">サポートされているフレームワークやライブラリ</a>への呼び出しに対して機能します。他の呼び出し (例: API 呼び出し、データベースクエリ、内部関数など) をトレースするには、<a href="/llm_observability/instrument/sdk">Agent Observability SDK リファレンス</a>を参照し、手動でインスツルメンテーションを追加する方法を確認してください。</div>


## 自動インスツルメンテーションをセットアップする {#set-up-automatic-instrumentation}

SDK を初期化する前に、[インスツルメンテーション環境変数][20]を構成します。それから、使用する言語のセットアップに従います。

{{< agent-only >}}
セットアップ全体を通して、[インスツルメンテーションの概要](/llm_observability/instrument.md)のガイドラインを適用します。インストール済みの SDK バージョンを確認し、必要なインスツルメンテーションをサポートしている場合はそれを再利用してください。更新が必要な場合は、その理由を説明し、依存関係を変更する前に確認してください。オプションの Prompt Management でのみ必要な更新のためにインスツルメンテーションを遅らせないようにします。ロックファイルから特定した、プロジェクトの既存のパッケージマネージャーを使用します。
{{< /agent-only >}}

{{< tabs >}}
{{% tab "Python" %}}

1. まだインストールされていない場合は、アプリケーションのパッケージマネージャーを使用して `ddtrace` をインストールします。

   ```bash
   pip install ddtrace
   # Or, for Poetry:
   poetry add ddtrace
   # Or, for uv:
   uv add ddtrace
   ```

2.  アプリケーションの構成を読み込み、他のアプリケーションインポートより前に `ddtrace.auto` をインポートします。`python-dotenv` を使用するアプリケーションの場合:

   ```python
   from dotenv import load_dotenv

   load_dotenv()

   import ddtrace.auto

   # Import and run the application after SDK initialization.
   ```

プロセス起動前に構成が利用可能な場合は、代わりに [SDK コマンドラインセットアップ][1]を使用できます。アプリケーションレベルの構成の読み込みと `ddtrace-run` を組み合わせないでください。

{{< agent-only >}}
既存の構成の読み込み方法を使用します。この例では `python-dotenv` を追加する必要はありません。環境や構成を読み込むためのインポートの後、`ddtrace.auto` を最初にインポートします。アプリケーションコードに余計なコメントを追加しないようにします。
{{< /agent-only >}}

[1]: /ja/llm_observability/instrument/sdk/?tab=python#command-line-setup
{{% /tab %}}
{{% tab "Node.js" %}}

Datadog Node.js SDK は、`dd-trace` 6.x の場合は Node.js 22 以降、`dd-trace` 5.x の場合は Node.js 18 以降を必要とします。[Node.js 互換性要件][3]を参照してください。Node.js 20.6 より前のバージョンでは、以下のローダーセットアップではなく、[SDK コマンドラインセットアップ][2]に従います。Next.js アプリケーションでは、以下の手順ではなく、[Next.js インスツルメンテーションガイド][1]に従います。

1. まだインストールされていない場合は、アプリケーションのパッケージマネージャーを使用して `dd-trace` をインストールします。

   ```bash
   npm install dd-trace
   # Or, for pnpm:
   pnpm add dd-trace
   # Or, for Yarn:
   yarn add dd-trace
   ```

   Node.js 18 または 20 の場合は、代わりに `dd-trace@5` をインストールします。

2. Node.js プロセスが開始される前に、ローダーフックを構成します。このフックは、ESM と TypeScript のインポートを使用するサポート対象フレームワークをインスツルメントします。たとえば、既存の `package.json` 起動コマンドで `NODE_OPTIONS` を設定します。

   ```json
   {
     "scripts": {
       "start": "NODE_OPTIONS=\"--import dd-trace/register.js\" node app.js"
     }
   }
   ```

   既存の `Dockerfile` または起動スクリプトでオプションを設定することもできます。ほかに必要な `NODE_OPTIONS` の値も保持します。

3. 構成を読み込み、他のアプリケーションインポートより前に `dd-trace/init` をインポートします。`dotenv` を使用するアプリケーションの場合:

   ```typescript
   import 'dotenv/config';
   import 'dd-trace/init';

   // Import and run the application after SDK initialization.
   ```

プロセス起動時にすべての初期化を行う場合は、[SDK コマンドラインセットアップ][2]を参照してください。1 つの初期化方法を使用します。

{{< agent-only >}}
これらの手順は他の JavaScript ランタイムには適用しないでください。Next.js の場合は、代わりに [Next.js ガイド](/llm_observability/guide/nextjs_guide.md)に従います。

上記のローダーフックおよびエントリーポイントインポートを使用する方法では、Node.js プロセスの起動前に `NODE_OPTIONS="--import dd-trace/register.js"` を設定します。読み込み後に設定しても機能しません。既存の起動インフラストラクチャーを使用します。`dd-trace/init` より前にアプリケーションの構成を読み込み、そのインポートをほかのアプリケーションのインポートより前に保持します。例に合わせるためだけに構成ローダーを導入したり、余計なコメントを追加したりしないでください。
{{< /agent-only >}}

[1]: /ja/llm_observability/guide/nextjs_guide/
[2]: /ja/llm_observability/instrument/sdk/?tab=nodejs#command-line-setup
[3]: /ja/tracing/trace_collection/compatibility/nodejs/
{{% /tab %}}
{{% tab "Java" %}}

1. [Datadog Java エージェントのリリース][1]から `dd-java-agent` JAR をダウンロードします。
2. JVM 引数を渡して、アプリケーションの起動前にエージェントをアタッチします。

   ```bash
   java -javaagent:/path/to/dd-java-agent.jar -jar your-application.jar
   ```

   既存の起動スクリプトまたは `Dockerfile` の場合は、代わりに `JAVA_TOOL_OPTIONS` を設定できます。例として、シェルでは以下のようになります。

   ```bash
   export JAVA_TOOL_OPTIONS="-javaagent:/path/to/dd-java-agent.jar"
   ```

   ほかに必要な JVM オプションも保持します。

エージェントは、追加のコード変更なしで、起動時にサポート対象の LLM プロバイダーとフレームワークをインスツルメントします。

[1]: https://github.com/DataDog/dd-trace-java/releases
{{% /tab %}}
{{< /tabs >}}

セットアップ後、[プロンプトをインスツルメント][21]し、アプリケーションを実行して、トレースを表示します。

[20]: /ja/llm_observability/instrument/#configure-environment-variables
[21]: /ja/llm_observability/instrument/#instrument-prompts

## サポート対象のフレームワークとライブラリ {#supported-frameworks-and-libraries}
{{< tabs >}}
{{% tab "Python" %}}
| フレームワーク                                       | サポートされているバージョン | トレーサーバージョン |
|-------------------------------------------------|--------------------|----------------|
| [Amazon Bedrock](#amazon-bedrock)               | >= 1.31.57         | >= 2.9.0       |
| [Amazon Bedrock Agents](#amazon-bedrock-agents) | >= 1.38.26         | >= 3.10.0      |
| [Anthropic](#anthropic)                         | >= 0.28.0          | >= 2.10.0      |
| [Claude Agent SDK](#claude-agent-sdk)           | >= 0.0.23          | >= 4.5.0       |
| [CrewAI](#crewai)                               | >= 0.105.0         | >= 3.5.0       |
| [Google ADK](#google-adk)                       | >= 1.0.0           | >= 3.15.0      |
| [Google GenAI](#google-genai)                   | >= 1.21.1          | >= 3.11.0      |
| [LangChain](#langchain)                         | >= 0.1.0           | >= 2.9.0       |
| [LangGraph](#langgraph)                         | >= 0.2.23          | >= 3.10.1      |
| [LiteLLM](#litellm)                             | >= 1.65.4          | >= 3.9.0       |
| [MCP](#mcp)                                     | >= 1.10.0          | >= 3.11.0      |
| [MistralAI](#mistralai)                         | >= 2.0.0           | >= 4.12.0      |
| [OpenAI](#openai), [Azure OpenAI](#openai)      | >= 1.0.0           | >= 2.9.0       |
| [OpenAI Agents](#openai-agents)                 | >= 0.0.2           | >= 3.5.0       |
| [Pydantic AI](#pydantic-ai)                     | >= 0.3.0           | >= 3.11.0      |
| [Strands Agents](#strands-agents) (OpenTelemetry 経由) | >= 1.11.0     | すべて            |
| [Vertex AI](#vertex-ai)                         | >= 1.71.1          | >= 2.18.0      |
| [vLLM](#vllm)                                   | >= 0.10.2          | >= 4.2.0       |


{{% /tab %}}
{{% tab "Node.js" %}}
| フレームワーク                                  | サポートされているバージョン | トレーサーバージョン                              |
|--------------------------------------------|--------------------|---------------------------------------------|
| [Amazon Bedrock](#amazon-bedrock)          | >= 3.422.0         | >= 5.35.0 (CJS)、>=5.35.0 (ESM)             |
| [Anthropic](#anthropic)                    | >= 0.14.0          | >= 5.71.0 (CJS)、>=5.71.0 (ESM)             |
| [Claude Agent SDK](#claude-agent-sdk)      | >= 0.2.113         | >= 5.112.0 (v5)、>= 6.1.0 (v6)             |
| [LangChain](#langchain)                    | >= 0.1.0           | >= 5.32.0 (CJS)、>=5.38.0 (ESM)             |
| [LangGraph](#langgraph)                    | >= 1.1.2           | >= 5.91.0 (CJS)、>= 5.91.0 (ESM)           |
| [MCP](#mcp)                                | >= 1.27.1          | >= 5.99.0 (CJS)、>=5.99.0 (ESM)             |
| [OpenAI](#openai)、[Azure OpenAI](#openai) | >= 3.0.0           | >= 4.49.0、>= 5.25.0 (CJS)、>= 5.38.0 (ESM) |
| [OpenAI Agents](#openai-agents)            | >= 0.7.0           | >= 5.118.0 (v5)、>= 6.7.0 (v6)             |
| [Vercel AI SDK](#vercel-ai-sdk)            | >=4.0.0            | >= 5.63.0 (CJS)、>=5.63.0 (ESM)             |
| [VertexAI](#vertex-ai)                     | >= 1.0.0           | >= 5.44.0 (CJS)、>=5.44.0 (ESM)             |
| [Google GenAI](#google-genai)              | >= 1.19.0          | >= 5.81.0 (CJS)、>=5.81.0 (ESM)             |

{{% collapse-content title="ESMAScript Modules (ESM) のサポート" level="h4" expanded=false id="esm-support" %}}
ESM プロジェクトの自動インスツルメンテーションは、`dd-trace@>=5.38.0` からサポートされています。ESM プロジェクトで自動インスツルメンテーションを有効にするには、[コマンドラインセットアップ][1]を使用し、アプリケーションの実行時に以下の Node.js オプションを指定します。

```bash
--import dd-trace/initialize.mjs
```

例:

```bash
node --import dd-trace/initialize.mjs app.js
# or
NODE_OPTIONS="--import dd-trace/initialize.mjs" node app.js
```

[1]: /ja/llm_observability/instrument/sdk/?tab=nodejs#command-line-setup
{{% /collapse-content %}}

{{% collapse-content title="バンドルされたアプリケーション (esbuild、Webpack) のサポート" level="h4" expanded=false id="bundling-support" %}}
バンドルされたアプリケーション (esbuild、Webpack) で Agent Observability インテグレーションを使用するには、これらのインテグレーションのモジュールをバンドルから除外する必要があります。

##### esbuild {#esbuild}
esbuild を使用している場合は、[Node.js トレーサーによるバンドル](/tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/#bundling)を参照してください。

##### Webpack {#webpack}
Webpack の場合、webpack 設定の `externals` セクションに対応するインテグレーションを指定します。

```javascript
// webpack.config.js
module.exports = {
  resolve: {
    fallback: {
      graphql: false,
    }
  },
  externals: {
    openai: 'openai'
  }
}
```
{{% /collapse-content %}}

{{% collapse-content title="Next.js のサポート" level="h4" expanded=false id="nextjs-support" %}}
Next.js アプリで Agent Observability を適切に設定する方法については、[Agent Observability の Next.js アプリケーションをインスツルメントする][1]を参照してください。

[1]: /ja/llm_observability/guide/nextjs_guide
{{% /collapse-content %}}

{{% /tab %}}
{{% tab "Java" %}}
| フレームワーク                                  | サポートされているバージョン | トレーサーバージョン |
|--------------------------------------------|--------------------|----------------|
| [OpenAI](#openai)、[Azure OpenAI](#openai) | >= 3.0.0           | >= 1.59.0      |

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">Agent Observability は、ネイティブに <a href="https://opentelemetry.io/docs/specs/semconv/gen-ai/">OpenTelemetry GenAI セマンティック規約 v1.37+</a> に準拠したスパンを発行する任意のフレームワークもサポートしており、Datadog SDK を必要としません。セットアップの詳細および<a href="/llm_observability/instrument/otel_instrumentation#tested-frameworks-and-libraries">テスト済みフレームワーク</a>については <a href="/llm_observability/instrument/otel_instrumentation">OpenTelemetry インスツルメンテーション</a>を参照してください。</div>

## LLM インテグレーション {#llm-integrations}

Datadog の LLM インテグレーションは、トレースされた呼び出しのレイテンシー、エラー、入力パラメーター、入力および出力メッセージ、トークン使用量 (利用可能な場合) をキャプチャします。

{{% collapse-content title="Amazon Bedrock" level="h3" expanded=false id="amazon-bedrock" %}}
{{< tabs >}}
{{% tab "Python" %}}
[Amazon Bedrock インテグレーション][1]は、Amazon Bedrock Runtime Python SDK のチャットモデル呼び出しに対して自動インスツルメンテーションを提供します ([Boto3][2]/[Botocore][3] を使用)。

**パッケージ名:** `boto3`\
**インテグレーション名:** `botocore`

### トレース対象メソッド {#traced-methods}

Amazon Bedrock インテグレーションは、以下のメソッドをインスツルメントします。

- [チャットメッセージ][4]:
  - `InvokeModel`
- [ストリーミングされたチャットメッセージ][5]:
  -  `InvokeModelWithResponseStream`
- [チャットメッセージ][6]:
  - `Converse` (`ddtrace>=3.4.0` が必要)
- [ストリーミングされたチャットメッセージ][7]:
  - `ConverseStream` (`ddtrace>=3.5.0` が必要)

<div class="alert alert-info">Amazon Bedrock インテグレーションは、埋め込み呼び出しのトレースをサポートしていません。</div>

[1]: /ja/integrations/amazon-bedrock
[2]: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[3]: https://botocore.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[4]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
[5]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModelWithResponseStream.html
[6]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html
[7]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ConverseStream.html
{{% /tab %}}

{{% tab "Node.js" %}}
[Amazon Bedrock インテグレーション][1]は、Amazon Bedrock Runtime Node.js SDK のチャットモデル呼び出しに対して自動トレースを提供します ([BedrockRuntimeClient][2] を使用)。

**パッケージ名:** `@aws-sdk/client-bedrock-runtime`\
**インテグレーション名:** `aws-sdk`

### トレース対象メソッド {#traced-methods-1}

Amazon Bedrock インテグレーションは、以下のメソッドをインスツルメントします。

- [チャットメッセージ][3]:
  - `InvokeModel`
  - `InvokeModelWithResponseStream`
- [会話][4] (`dd-trace>=5.106.0` が必要):
  - `Converse`
  - `ConverseStream`

[1]: /ja/integrations/amazon-bedrock
[2]: https://www.npmjs.com/package/@aws-sdk/client-bedrock-runtime
[3]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
[4]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html

{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Amazon Bedrock Agents" level="h3" expanded=false id="amazon-bedrock-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
Amazon Bedrock Agents インテグレーションは、Amazon Bedrock Agents Runtime Python のエージェント呼び出しに対して自動トレースを提供します ([Boto3][1]/[Botocore][2] を使用)。

**パッケージ名:** `boto3`\
**インテグレーション名:** `botocore`

### トレース対象メソッド {#traced-methods-2}

Amazon Bedrock Agents インテグレーションは、以下のメソッドをインスツルメントします。

- [Invoke Agent][3]:
  - `InvokeAgent` (ddtrace>=3.10.0 が必要)

<div class="alert alert-info">Amazon Bedrock Agents インテグレーションは、デフォルトでは全体の <code>InvokeAgent</code> メソッドのみをトレースします。エージェント内のステップをトレースする
を有効にするには、 <code>enableTrace=True</code> を <code>InvokeAgent</code> リクエストパラメーターで設定する必要があります。</div>

[1]: https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[2]: https://botocore.amazonaws.com/v1/documentation/api/latest/reference/services/bedrock-runtime.html
[3]: https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_InvokeAgent.html
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Anthropic" level="h3" expanded=false id="anthropic" %}}
{{< tabs >}}
{{% tab "Python" %}}
[Anthropic インテグレーション][1]は、[Anthropic Python SDK][2] のチャットメッセージ呼び出しに対して自動トレースを提供します。

**パッケージ名:** `anthropic`\
**インテグレーション名:** `anthropic`

### トレース対象メソッド {#traced-methods-3}

Anthropic インテグレーションは、以下のメソッドをインスツルメントします。

- [チャットメッセージ][3] (ストリーミングされた呼び出しを含む):
  - `Anthropic().messages.create()`、`AsyncAnthropic().messages.create()`
- [ストリーミングされたチャットメッセージ][4]:
  - `Anthropic().messages.stream()`、`AsyncAnthropic().messages.stream()`

[1]: /ja/integrations/anthropic
[2]: https://docs.anthropic.com/en/api/client-sdks#python
[3]: https://docs.anthropic.com/en/api/messages
[4]: https://docs.anthropic.com/en/api/messages-streaming
{{% /tab %}}

{{% tab "Node.js" %}}
[Anthropic インテグレーション][1]は、[Anthropic Node.js SDK][2] のチャットメッセージ呼び出しの自動トレースを提供します。

**パッケージ名:** `@anthropic-ai/sdk`\
**インテグレーション名:** `anthropic`

### トレース対象メソッド {#traced-methods-4}

Anthropic インテグレーションは、以下のメソッドをインスツルメントします。

- [チャットメッセージ][3] (ストリーミングされた呼び出しを含む):
  - `anthropic.messages.create()`
- [ストリーミングされたチャットメッセージ][4]:
  - `anthropic.messages.stream()`

[1]: /ja/integrations/anthropic
[2]: https://docs.claude.com/en/api/client-sdks#typescript
[3]: https://docs.anthropic.com/en/api/messages
[4]: https://docs.anthropic.com/en/api/messages-streaming
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Claude Agent SDK" level="h3" expanded=false id="claude-agent-sdk" %}}
{{< tabs >}}
{{% tab "Python" %}}
Claude Agent SDK インテグレーションは、[Python の Claude Agent SDK][1] を通じて行われるエージェントクエリの自動トレースを提供します。

**パッケージ名:** `claude-agent-sdk`\
**インテグレーション名:** `claude_agent_sdk`

### トレース対象メソッド {#traced-methods-5}

Claude Agent SDK インテグレーションは、以下のメソッドをインスツルメントします。

- [ワンショットクエリ][2]:
  - `claude_agent_sdk.query()`
- [インタラクティブクライアントクエリ][3]:
  - `ClaudeSDKClient.query()` (`ClaudeSDKClient.receive_messages()` によって終了)

[1]: https://github.com/anthropics/claude-agent-sdk-python
[2]: https://github.com/anthropics/claude-agent-sdk-python?tab=readme-ov-file#basic-usage
[3]: https://github.com/anthropics/claude-agent-sdk-python?tab=readme-ov-file#with-claudesdkclient-continuous-conversation
{{% /tab %}}

{{% tab "Node.js" %}}
Claude Agent SDK インテグレーションは、[TypeScript の Claude Agent SDK][1] を通じて行われるエージェントクエリを自動的にトレースします。

**パッケージ名:** `@anthropic-ai/claude-agent-sdk`\
**インテグレーション名:** `claude-agent-sdk`

### トレース対象メソッド {#traced-methods-6}

このインテグレーションは `query()` をインスツルメントし、エージェントの実行、エージェントのステップ、LLM 呼び出し、ツール呼び出し、およびサブエージェントアクティビティを記録します。

この SDK は ES モジュールです。自動インスツルメンテーションを有効にするには、[ESM セットアップ手順](#esm-support)に従います。

[1]: https://code.claude.com/docs/en/agent-sdk/typescript
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="CrewAI" level="h3" expanded=false id="crewai" %}}
{{< tabs >}}
{{% tab "Python" %}}
[CrewAI インテグレーション][1]は、[CrewAI の Python SDK][2] を通じて行われるタスク/エージェント/ツールの呼び出しを含む Crew キックオフの実行を自動的にトレースします。

**パッケージ名:** `crewai`\
**インテグレーション名:** `crewai`

### トレース対象メソッド {#traced-methods-7}

CrewAI インテグレーションは、以下のメソッドをインスツルメントします。

- [Crew キックオフ][3]:
  - `crew.kickoff()`
  - `crew.kickoff_async()`
  - `crew.kickoff_for_each()`
  - `crew.kickoff_for_each_async()`

- [タスク実行][4]:
  - `task.execute_sync()`
  - `task.execute_async()`

- [Agent 実行][5]:
  - `agent.execute_task()`

- [ツール呼び出し][6]:
  - `tool.invoke()`

[1]: /ja/integrations/crewai
[2]: https://docs.crewai.com/introduction
[3]: https://docs.crewai.com/concepts/crews#kicking-off-a-crew
[4]: https://docs.crewai.com/concepts/tasks
[5]: https://docs.crewai.com/concepts/agents
[6]: https://docs.crewai.com/concepts/tools
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Google ADK" level="h3" expanded=false id="google-adk" %}}
{{< tabs >}}
{{% tab "Python" %}}
Google ADK インテグレーションは、[Google の ADK Python SDK][1] を通じて行われるエージェントの実行、ツールの呼び出し、およびコードの実行を自動的にトレースします。

**パッケージ名:** `google-adk`\
**インテグレーション名:** `google_adk`

### トレース対象メソッド {#traced-methods-8}

Google ADK インテグレーションは、以下のメソッドをインスツルメントします。

- [Agent 実行][2]
- [ツール呼び出し][3]
- [コード実行][4]

`run_live` メソッドと `run_async` メソッドの両方がサポートされています。

[1]: https://google.github.io/adk-docs/#python
[2]: https://google.github.io/adk-docs/agents/
[3]: https://google.github.io/adk-docs/tools
[4]: https://google.github.io/adk-docs/agents/llm-agents/#code-execution
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Google GenAI" level="h3" expanded=false id="google-genai" %}}
{{< tabs >}}
{{% tab "Python" %}}
Google GenAI インテグレーションは、[Google GenAI Python SDK][1] 内のメソッドを自動的にトレースします。

**パッケージ名:** `google-genai`\
**インテグレーション名:** `google_genai`

**注:** [Google GenAI Python SDK][1] は Google GenerativeAI SDK の後継であり、Gemini Developer API と Vertex の両方に対応しています。

### トレース対象メソッド {#traced-methods-9}

Google GenAI インテグレーションは、以下のメソッドをインスツルメントします。

- [コンテンツの生成][2] (ストリーミング呼び出しを含む):
  - `models.generate_content()` (`chat.send_message()` もキャプチャ)
  - `aio.models.generate_content()` (`aio.chat.send_message()` もキャプチャ)
- [コンテンツの埋め込み][3]
  -`models.embed_content()`
  -`aio.models.embed_content()`

[1]: https://ai.google.dev/gemini-api/docs
[2]: https://ai.google.dev/api/generate-content#method:-models.generatecontent
[3]: https://ai.google.dev/api/embeddings#method:-models.embedcontent
{{% /tab %}}
{{% tab "Node.js" %}}
Google GenAI インテグレーションは、[`@google/genai` パッケージ][4]をインスツルメントすることにより、[Google GenAI Node.js SDK][1] 内のメソッドを自動的にトレースします。

**注:** [Google GenAI Node.js SDK][1] は [Google GenerativeAI SDK][6] の後継であり、Gemini Developer API と Vertex の両方に対応しています。

**パッケージ名:** `@google/genai`\
**インテグレーション名:** `google-genai`

### トレース対象メソッド {#traced-methods-10}

Google GenAI インテグレーションは、以下のメソッドをインスツルメントします。

- [コンテンツの生成][2] ([ストリーミング呼び出し][5]を含む)
- [コンテンツの埋め込み][3]

[1]: https://ai.google.dev/gemini-api/docs#javascript
[2]: https://ai.google.dev/api/generate-content#text_gen_text_only_prompt-JAVASCRIPT
[3]: https://ai.google.dev/api/embeddings#embed_content-JAVASCRIPT
[4]: https://www.npmjs.com/package/@google/genai
[5]: https://ai.google.dev/api/generate-content#text_gen_text_only_prompt_streaming-JAVASCRIPT
[6]: https://www.npmjs.com/package/@google/generative-ai
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LangChain" level="h3" expanded=false id="langchain" %}}
{{< tabs >}}
{{% tab "Python" %}}
[LangChain インテグレーション][1]は、[LangChain Python SDK][2] の LLM、チャットモデル、チェーン呼び出しの自動トレースを提供します。

**パッケージ名:** `langchain`、`langchain_openai`、`langchain_anthropic`、および[その他の langchain パートナーパッケージ][10]\
**インテグレーション名:** `langchain`

### トレース対象メソッド {#traced-methods-11}

LangChain インテグレーションは、以下のメソッドをインスツルメントします。

- [LLM][3]:
  - `llm.invoke()`、`llm.ainvoke()`
  - `llm.stream()`、`llm.astream()`
- [チャットモデル][4]
  - `chat_model.invoke()`、`chat_model.ainvoke()`
  - `chat_model.stream()`、`chat_model.astream()`
- [チェーン/LCEL][5]
  - `chain.invoke()`、`chain.ainvoke()`
  - `chain.batch()`、`chain.abatch()`
  - `chain.stream()`、`chain.astream()`
- [埋め込み][6]
  - OpenAI: `OpenAIEmbeddings.embed_documents()`、`OpenAIEmbeddings.embed_query()`
- [ツール][7]
  - `BaseTool.invoke()`、`BaseTool.ainvoke()`
- [Retrieval][8]
  - `langchain_community.<vectorstore>.similarity_search()`
  - `langchain_pinecone.similarity_search()`
- [プロンプトテンプレート][9]
  - `BasePromptTemplate.invoke()`、`BasePromptTemplate.ainvoke()`

  <div class="alert alert-info">最良の結果を得るために、テンプレートに意味のある名前の変数を割り当ててください。自動インスツルメンテーションは、これらの名前を使用してプロンプトを特定します。</div>

  ```python
  # "translation_template" will be used to identify the template in Datadog
  translation_template = PromptTemplate.from_template("Translate {text} to {language}")
  chain = translation_template | llm
  ```
[1]: /ja/integrations/langchain/
[2]: https://python.langchain.com/docs/introduction/
[3]: https://python.langchain.com/v0.2/docs/concepts/#llms
[4]: https://python.langchain.com/docs/concepts/chat_models/
[5]: https://python.langchain.com/docs/concepts/runnables/
[6]: https://python.langchain.com/docs/concepts/embedding_models/
[7]: https://python.langchain.com/docs/concepts/tools/
[8]: https://python.langchain.com/docs/concepts/retrieval/
[9]: https://docs.langchain.com/langsmith/manage-prompts-programmatically#pull-a-prompt
[10]: https://docs.langchain.com/oss/python/integrations/providers/all_providers
{{% /tab %}}

{{% tab "Node.js" %}}
[LangChain インテグレーション][1]は、[LangChain Node.js SDK][2] の LLM、チャットモデル、チェーン、埋め込み、ツール、およびベクトルストアの呼び出しの自動トレースを提供します。

**パッケージ名:** `langchain`、`@langchain/openai`、`@langchain/anthropic`、および[その他の LangChain パートナーパッケージ][7]\
**インテグレーション名:** `langchain`

### トレース対象メソッド {#traced-methods-12}

LangChain インテグレーションは、以下のメソッドをインスツルメントします。

- [LLM][3]:
  - `llm.invoke()`
- [チャットモデル][4]
  - `chat_model.invoke()`
- [チェーン][5]
  - `chain.invoke()`
  - `chain.batch()`
- [埋め込み][6]
  - `embeddings.embedQuery()`
  - `embeddings.embedDocuments()`
- ツール (`dd-trace>=5.59.0` が必要):
  - `tool.invoke()`
- ベクトルストア (`dd-trace>=5.59.0` が必要):
  - `vectorStore.similaritySearch()`
  - `vectorStore.similaritySearchWithScore()`

[1]: /ja/integrations/langchain/
[2]: https://js.langchain.com/docs/introduction/
[3]: https://js.langchain.com/docs/integrations/llms/
[4]: https://js.langchain.com/docs/concepts/chat_models
[5]: https://js.langchain.com/docs/how_to/sequence/
[6]: https://js.langchain.com/docs/integrations/text_embedding/
[7]: https://docs.langchain.com/oss/javascript/integrations/providers/all_providers
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LangGraph" level="h3" expanded=false id="langgraph" %}}
{{< tabs >}}
{{% tab "Python" %}}
LangGraph インテグレーションは、[LangGraph Python SDK][1] を通じて行われた `Pregel/CompiledGraph` および `RunnableSeq (node)` の呼び出しを自動的にトレースします。

**パッケージ名:** `langgraph`\
**インテグレーション名:** `langgraph`

### トレース対象メソッド {#traced-methods-13}

LangGraph インテグレーションは、以下のメソッドの同期および非同期バージョンをインスツルメントします。

- [CompiledGraph.invoke()、Pregel.invoke()、CompiledGraph.stream()、Pregel.stream()][2]
- [RunnableSeq.invoke()][3]

[1]: https://langchain-ai.github.io/langgraph/concepts/sdk/
[2]: https://blog.langchain.dev/langgraph/#compile
[3]: https://blog.langchain.dev/langgraph/#nodes
{{% /tab %}}

{{% tab "Node.js" %}}
LangGraph インテグレーションは、[LangGraph JavaScript SDK][1] によるグラフ実行を自動的にトレースします。

**パッケージ名:** `@langchain/langgraph`\
**インテグレーション名:** `langgraph`

### トレース対象メソッド {#traced-methods-14}

このインテグレーションは `Pregel.stream()` をインスツルメントし、コンパイルされたグラフ呼び出しもキャプチャします。

- `graph.invoke()`
- `graph.stream()`

このインテグレーションは、グラフのワークフロースパンを作成します。[LangChain インテグレーション](#langchain)は、グラフノードの子ワークフロースパンを記録します。

[1]: https://docs.langchain.com/oss/javascript/langgraph/overview
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="LiteLLM" level="h3" expanded=false id="litellm" %}}
{{< tabs >}}
{{% tab "Python" %}}
[LiteLLM インテグレーション][1]は、[LiteLLM Python SDK][2] および[プロキシサーバールーター呼び出し][3]の自動トレースを提供します。

**パッケージ名:** `litellm`\
**インテグレーション名:** `litellm`

### トレース対象メソッド {#traced-methods-15}

LiteLLM インテグレーションは、以下のメソッドをインスツルメントします。

- [チャット完了][4] (ストリーミング呼び出しを含む):
  - `litellm.completion`
  - `litellm.acompletion`
- [完了][5] (ストリーミング呼び出しを含む):
  - `litellm.text_completion`
  - `litellm.atext_completion`
- ルーターチャット完了 (ストリーミング呼び出しを含む):
  - `router.Router.completion`
  - `router.Router.acompletion`
- ルーター完了 (ストリーミング呼び出しを含む):
  - `router.Router.text_completion`
  - `router.Router.atext_completion`

[1]: /ja/integrations/litellm
[2]: https://docs.litellm.ai/docs/#litellm-python-sdk
[3]: https://docs.litellm.ai/docs/routing
[4]: https://docs.litellm.ai/docs/completion
[5]: https://docs.litellm.ai/docs/text_completion
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="MCP" level="h3" expanded=false id="mcp" %}}
{{< tabs >}}
{{% tab "Python" %}}
Model Context Protocol (MCP) インテグレーションは、[MCP][1] SDK におけるクライアントおよびサーバーツール呼び出しをインスツルメントします。

**パッケージ名:** `mcp`\
**インテグレーション名:** `mcp`

### トレース対象メソッド {#traced-methods-16}

MCP インテグレーションは、MCP クライアントとサーバーの両方をインスツルメントします。

#### MCP クライアント {#mcp-clients}

MCP クライアントサイドのインスツルメンテーションは、クライアントツール呼び出しを記録します。

- [クライアントツール呼び出し][2]:
  - `mcp.client.session.ClientSession.call_tool`

#### MCP サーバー {#mcp-servers}

MCP サーバーサイドのインテグレーションは、[`initialize`][3] および [`tools/call`][4] MCP メソッドをインスツルメントします。インテントキャプチャが有効な場合、[`tools/list`][5] 呼び出しはオプションでインターセプトされます。

以下のタグがサーバースパンに記録されます。
- `mcp_method`: 呼び出された MCP メソッド。
- `mcp_session_id`: リクエスト内で利用可能な場合に記録される MCP [セッション ID][6]。
- `client_name`: `initialize` に提供されたクライアント名。
- `client_version`: `initialize` に提供されたクライアントのバージョン。

- インスツルメントされたサーバーメソッド:
  - `mcp.server.shared.session.RequestResponder.__enter__`
  - `mcp.server.shared.session.RequestResponder.__exit__`
  - `mcp.server.shared.session.RequestResponder.respond`

[1]: https://modelcontextprotocol.io/docs/getting-started/intro
[2]: https://github.com/modelcontextprotocol/python-sdk?tab=readme-ov-file#writing-mcp-clients
[3]: https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle#initialization
[4]: https://modelcontextprotocol.io/specification/2025-11-25/server/tools#calling-tools
[5]: https://modelcontextprotocol.io/specification/2025-11-25/server/tools#listing-tools
[6]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
{{% /tab %}}

{{% tab "Node.js" %}}
Model Context Protocol (MCP) インテグレーションは、[MCP JavaScript SDK][1] におけるクライアントツール呼び出しをインスツルメントします。

**パッケージ名:** `@modelcontextprotocol/sdk`\
**インテグレーション名:** `modelcontextprotocol-sdk`

### トレース対象メソッド {#traced-methods-17}

MCP インテグレーションは、以下のメソッドをインスツルメントします。

- [クライアントツール呼び出し][2]:
  - `Client.callTool()`
  - `Client.listTools()`

[1]: https://github.com/modelcontextprotocol/typescript-sdk
[2]: https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/client.md#tools
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="MistralAI" level="h3" expanded=false id="mistralai" %}}
{{< tabs >}}
{{% tab "Python" %}}
MistralAI インテグレーションは、[MistralAI Python SDK][1] のチャット完了および埋め込み呼び出しの自動トレースを提供します。

**パッケージ名:** `mistralai`\
**インテグレーション名:** `mistralai`

### トレース対象メソッド {#traced-methods-18}

MistralAI インテグレーションは、以下のメソッドをインスツルメントします。

- [チャット完了][2]:
  - `Chat.complete()`、`Chat.complete_async()`
- [ストリーミングチャット完了][2]:
  - `Chat.stream()`、`Chat.stream_async()`
- [埋め込み][3]:
  - `Embeddings.create()`、`Embeddings.create_async()`

[1]: https://docs.mistral.ai/getting-started/clients
[2]: https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post
[3]: https://docs.mistral.ai/api/#tag/embeddings/operation/embeddings_v1_embeddings_post
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="OpenAI、Azure OpenAI" level="h3" expanded=false id="openai" %}}
{{< tabs >}}
{{% tab "Python" %}}
[OpenAI インテグレーション][1]は、[OpenAI Python SDK][2] の完了エンドポイントおよびチャット完了エンドポイントに対して、OpenAI および Azure OpenAI への自動トレースを提供します。

**パッケージ名:** `openai`\
**インテグレーション名:** `openai`

### トレース対象メソッド {#traced-methods-19}

OpenAI インテグレーションは、ストリーミングされた呼び出しを含め、以下のメソッドをインスツルメントします。

- [完了][3]:
   - `OpenAI().completions.create()`、`AzureOpenAI().completions.create()`
   - `AsyncOpenAI().completions.create()`、`AsyncAzureOpenAI().completions.create()`
- [チャット完了][4]:
   - `OpenAI().chat.completions.create()`、`AzureOpenAI().chat.completions.create()`
   - `AsyncOpenAI().chat.completions.create()`、`AsyncAzureOpenAI().chat.completions.create()`
- [応答][5]:
   - `OpenAI().responses.create()`
   - `AsyncOpenAI().responses.create()`
   - `OpenAI().responses.parse()` (`ddtrace==3.17.0` 時点)
   - `AsyncOpenAI().responses.parse()` (`ddtrace==3.17.0` 時点)
-  [OpenAI Python SDK を通じて DeepSeek に対して行われた呼び出し][6] (`ddtrace==3.1.0` 時点)

[1]: /ja/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://platform.openai.com/docs/api-reference/completions
[4]: https://platform.openai.com/docs/api-reference/chat
[5]: https://platform.openai.com/docs/api-reference/responses
[6]: https://api-docs.deepseek.com/

{{% /tab %}}

{{% tab "Node.js" %}}
[OpenAI インテグレーション][1]は、[OpenAI Node.js SDK][2] の完了エンドポイント、チャット完了エンドポイント、埋め込みエンドポイント、応答エンドポイントに対して、OpenAI および [Azure OpenAI][3] への自動トレースを提供します。

**パッケージ名:** `openai`\
**インテグレーション名:** `openai`

### トレース対象メソッド {#traced-methods-20}

OpenAI インテグレーションは、ストリーミングされた呼び出しを含め、以下のメソッドをインスツルメントします。

- [完了][4]:
  - `openai.completions.create()` および `azureopenai.completions.create()`
- [チャット完了][5]:
  - `openai.chat.completions.create()` および `azureopenai.chat.completions.create()`
- [埋め込み][6]:
  - `openai.embeddings.create()` および `azureopenai.embeddings.create()`
- [OpenAI Node.js SDK を通じて DeepSeek に行われた呼び出し][7] (`dd-trace@5.42.0` 時点)
- [応答][8]
  - `openai.responses.create()` (`dd-trace@5.76.0` 時点)

このインテグレーションは、`openai.decisions.create()` 呼び出しもトレースします。Decisions トレースには `openai>=7.30.0` に加え、v5 の場合は `dd-trace>=5.133.0`、v6 の場合は `>=6.22.0` が必要です。

[1]: /ja/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://www.npmjs.com/package/openai#microsoft-azure-openai
[4]: https://platform.openai.com/docs/api-reference/completions
[5]: https://platform.openai.com/docs/api-reference/chat
[6]: https://platform.openai.com/docs/api-reference/embeddings
[7]: https://api-docs.deepseek.com/
[8]: https://platform.openai.com/docs/api-reference/responses

{{% /tab %}}

{{% tab "Java" %}}
[OpenAI インテグレーション][1]は、[OpenAI Java.js SDK][2] の完了エンドポイント、チャット完了エンドポイント、埋め込みエンドポイント、応答エンドポイントに対して、OpenAI および Azure OpenAI への自動トレースを提供します。

### トレース対象メソッド {#traced-methods-21}

OpenAI インテグレーションは、ストリーミングされた呼び出しを含め、`OpenAIClient` 上の以下のメソッドをインスツルメントします。

- [完了][3]:
  - `openAiClient.completions().create()`
  - `openAiClient.completions().createStreaming()`
  - `openAiClient.async().completions().create()`
  - `openAiClient.async().completions().createStreaming()`
- [チャット完了][4]:
  - `openAiClient.chat().completions().create()`
  - `openAiClient.chat().completions().createStreaming()`
  - `openAiClient.async().chat().completions().create()`
  - `openAiClient.async().chat().completions().createStreaming()`
- [埋め込み][5]:
  - `openAiClient.embeddings().create()`
  - `openAiClient.async().embeddings().create()`
- [応答][6]:
  - `openAiClient.responses().create()`
  - `openAiClient.responses().createStreaming()`
  - `openAiClient.async().responses().create()`
  - `openAiClient.async().responses().createStreaming()`

プロバイダー (OpenAI と Azure OpenAI の区別) は、`ClientOptions` で設定された `baseUrl` に基づいて自動的に検出されます。すべてのメソッドは、ブロッキングおよび非同期 (CompletableFuture ベース) の形式の両方をサポートしています。

[1]: /ja/integrations/openai/
[2]: https://platform.openai.com/docs/api-reference/introduction
[3]: https://platform.openai.com/docs/api-reference/completions
[4]: https://platform.openai.com/docs/api-reference/chat
[5]: https://platform.openai.com/docs/api-reference/embeddings
[6]: https://platform.openai.com/docs/api-reference/responses

{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="OpenAI Agents" level="h3" expanded=false id="openai-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
OpenAI Agents インテグレーションは、[組み込みトレース][1]を [OpenAI Agents SDK][2] から
Agent Observability フォーマットに変換し、Datadog トレースプロセッサーを追加して Agent Observability 製品に送信します。

**パッケージ名:** `openai-agents`\
**インテグレーション名:** `openai_agents`

次の操作がサポートされています。
- [`traces`][3]
- [`agent`][4]
- [`generation`][5] (Datadog の [OpenAI](#openai) インテグレーションを使用)
- [`response`][6]
- [`guardrail`][7]
- [`handoff`][8]
- [`function`][9]
- [`custom`][10]

[1]: https://openai.github.io/openai-agents-python/tracing/
[2]: https://openai.github.io/openai-agents-python/
[3]: https://openai.github.io/openai-agents-python/ref/tracing/traces/
[4]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.agent_span
[5]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.generation_span
[6]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.response_span
[7]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.guardrail_span
[8]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.handoff_span
[9]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.function_span
[10]: https://openai.github.io/openai-agents-python/ref/tracing/#agents.tracing.custom_span
{{% /tab %}}

{{% tab "Node.js" %}}
OpenAI Agents インテグレーションは、[OpenAI Agents SDK for JavaScript][1] に Datadog トレースプロセッサーを追加します。SDK の組み込みトレースとスパンを Agent Observability トレースに変換します。

**パッケージ名:** `@openai/agents`\
**インテグレーション名:** `openai-agents`

このインテグレーションは、ストリーミングされたエージェント実行を含む、以下の操作をサポートしています。

- トレース (ワークフロー)
- Agent 実行
- LLM 生成および応答
- ガードレール
- ハンドオフ
- 関数ツール
- カスタムスパン

Datadog トレースプロセッサーがこれらの操作を受信できるように、SDK の[組み込みトレース][1]を有効のままにしてください。

[1]: https://openai.github.io/openai-agents-js/guides/tracing/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Pydantic AI" level="h3" expanded=false id="pydantic-ai" %}}
{{< tabs >}}
{{% tab "Python" %}}
Pydantic AI インテグレーションは、[Pydantic AI][1] エージェントフレームワークを使用して行われるエージェント呼び出しとツール呼び出しをインスツルメントします。

**パッケージ名:** `pydantic-ai`\
**インテグレーション名:** `pydantic_ai`

### トレース対象メソッド {#traced-methods-22}

Pydantic AI インテグレーションは、以下のメソッドをインスツルメントします。

- [Agent 呼び出し][2] (エージェントに関連するツールやツールセットを含む):
  - `agent.Agent.iter` (`agent.Agent.run` および `agent.Agent.run_sync` もトレース)
  - `agent.Agent.run_stream`

[1]: https://ai.pydantic.dev/
[2]: https://ai.pydantic.dev/agents/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Strands Agents" level="h3" expanded=false id="strands-agents" %}}
{{< tabs >}}
{{% tab "Python" %}}
[v1.11.0][1] 以降、[Strands Agents][2] は、[OpenTelemetry GenAI セマンティック規約 v1.37][3] に準拠したスパンをネイティブに発行し、Agent Observability が Datadog SDK を必要とせずに自動的に取り込むことができます。

セットアップ手順と完全な例については、[Strands Agent を使用した OpenTelemetry インスツルメンテーション][4]を参照してください。

[1]: https://github.com/strands-agents/sdk-python/releases/tag/v1.11.0
[2]: https://strandsagents.com
[3]: https://opentelemetry.io/docs/specs/semconv/gen-ai/
[4]: /ja/llm_observability/instrument/otel_instrumentation#using-strands-agents
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Vercel AI SDK" level="h3" expanded=false id="vercel-ai-sdk" %}}
{{< tabs >}}
{{% tab "Node.js" %}}
[Vercel AI SDK][1] インテグレーションは、基盤となるコア [Vercel AI SDK][2] によって作成された OpenTelemetry スパンをインターセプトし、それを Agent Observability スパンに変換することによって、テキストおよびオブジェクト生成、埋め込み、ツール呼び出しを自動的にトレースします。

**パッケージ名:** `ai`\
**インテグレーション名:** `ai`

### トレース対象メソッド {#traced-methods-23}
- [テキスト生成][3]:
  - `generateText`
  - `streamText`
- [オブジェクト生成][4]:
  - `generateObject`
  - `streamObject`
- [埋め込み][5]:
  - `embed`
  - `embedMany`
- [ツール呼び出し][6]:
  - `tool.execute`

### Vercel AI Core SDK テレメトリ {#vercel-ai-core-sdk-telemetry}

このインテグレーションは、[`experimental_telemetry` オプション][7]の下で追跡された各メソッドに渡されたトレーサーを自動的にパッチします。`experimental_telemetry` 構成が渡されない場合、インテグレーションは Agent Observability のスパンを送信できるようにそれを有効にします。

```javascript
require('dd-trace').init({
  llmobs: {
    mlApp: 'my-ml-app',
  }
});

const { generateText } = require('ai');
const { openai } = require('@ai-sdk/openai');

async function main () {
  let result = await generateText({
    model: openai('gpt-4o'),
    ...
    experimental_telemetry: {
      isEnabled: true,
      tracer: someTracerProvider.getTracer('ai'), // this tracer will be patched to format and send created spans to Agent Observability
    }
  });

  result = await generateText({
    model: openai('gpt-4o'),
    ...
  }); // since no tracer is passed in, the integration will enable it to still send Agent Observability spans
}
```

**注**: `experimental_telemetry.isEnabled` が `false` に設定されている場合、このインテグレーションはそれをオンにせず、Agent Observability にスパンを送信しません。

[1]: /ja/integrations/vercel-ai-sdk
[2]: https://ai-sdk.dev/docs/introduction
[3]: https://ai-sdk.dev/docs/ai-sdk-core/generating-text
[4]: https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data
[5]: https://ai-sdk.dev/docs/ai-sdk-core/embeddings
[6]: https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling
[7]: https://ai-sdk.dev/docs/ai-sdk-core/telemetry
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="Vertex AI" level="h3" expanded=false id="vertex-ai" %}}
{{< tabs >}}
{{% tab "Python" %}}
[Vertex AI インテグレーション][1]は、[Google の Vertex AI Python SDK][2] を通じて行われたコンテンツ生成とチャットメッセージ呼び出しを自動的に追跡します。

**パッケージ名:** `vertexai`\
**インテグレーション名:** `vertexai`

### トレース対象メソッド {#traced-methods-24}

Vertex AI インテグレーションは、以下のメソッドをインスツルメントします。

- [コンテンツの生成][3] (ストリーミング呼び出しを含む):
  - `model.generate_content()`
  - `model.generate_content_async()`

- [チャットメッセージ][4] (ストリーミングされた呼び出しを含む):
  - `chat.send_message()`
  - `chat.send_message_async()`

[1]: /ja/integrations/google-cloud-vertex-ai/
[2]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest
[3]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest/summary_method#vertexai_preview_generative_models_GenerativeModel_generate_content_summary
[4]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/python/latest/summary_method#vertexai_generative_models_ChatSession_send_message_summary
{{% /tab %}}

{{% tab "Node.js" %}}
[Vertex AI インテグレーション][1]は、[Google の Vertex AI Node.js SDK][2] を通じて行われたコンテンツ生成とチャットメッセージの呼び出しを自動的に追跡します。

**パッケージ名:** `@google-cloud/vertexai`\
**インテグレーション名:** `google-cloud-vertexai`

### トレース対象メソッド {#traced-methods-25}

Vertex AI インテグレーションは、以下のメソッドをインスツルメントします。

- [コンテンツの生成][3]:
  - `model.generateContent()`
  - `model.generateContentStream()`
- [チャットメッセージ][4]:
  - `chat.sendMessage()`
  - `chat.sendMessageStream()`

[1]: /ja/integrations/google-cloud-vertex-ai/
[2]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest
[3]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest#send-text-prompt-requests
[4]: https://cloud.google.com/vertex-ai/generative-ai/docs/reference/nodejs/latest#send-multiturn-chat-requests
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

{{% collapse-content title="vLLM" level="h3" expanded=false id="vllm" %}}
{{< tabs >}}
{{% tab "Python" %}}
vLLM インテグレーションは、[vLLM][1] 推論エンジンにおけるリクエスト処理とトークン生成を自動的にトレースします。モデル名、入力および出力トークン、レイテンシーメトリクス (最初のトークンまでの時間、キュー時間、プリフィル時間、デコード時間、推論時間) をキャプチャします。

**パッケージ名:** `vllm`\
**インテグレーション名:** `vllm`

### トレース対象メソッド {#traced-methods-26}

vLLM インテグレーションは、`LLMEngine` (オフライン) と `AsyncLLM` (オンライン) の両方で以下のメソッドをインスツルメントします。

- 入力処理:
  - `Processor.process_inputs`
- 出力処理:
  - `OutputProcessor.process_outputs`

[1]: https://docs.vllm.ai/
{{% /tab %}}
{{< /tabs >}}
{{% /collapse-content %}}

## LLM インテグレーションの有効化/無効化 {#enable-or-disable-llm-integrations}

すべてのインテグレーションは**デフォルトで有効になっています**。

### すべての LLM インテグレーションを無効にする {#disable-all-llm-integrations}

{{< tabs >}}
{{% tab "Python" %}}
[コード内 SDK セットアップ][1]を使用し、`integrations_enabled=False` を指定します。

**例**: すべての LLM インテグレーションを無効にするコード内 SDK セットアップ

```python
from ddtrace.llmobs import LLMObs

LLMObs.enable(
  ml_app="<YOUR_ML_APP_NAME>",
  api_key="<YOUR_DATADOG_API_KEY>",
  integrations_enabled=False
)
```

[1]: /ja/llm_observability/instrument/sdk?tab=python#in-code-setup
{{% /tab %}}

{{% tab "Node.js" %}}
[コード内 SDK セットアップ][1]を使用し、`plugins: false` を指定します。

**例**: すべての LLM インテグレーションを無効にするコード内 SDK セットアップ

```javascript
const tracer = require('dd-trace').init({
  llmobs: { ... },
  plugins: false
});
const { llmobs } = tracer;
```

[1]: /ja/llm_observability/instrument/sdk?tab=nodejs#in-code-setup
{{% /tab %}}
{{< /tabs >}}

### 特定の LLM インテグレーションのみを有効にする {#only-enable-specific-llm-integrations}

{{< tabs >}}
{{% tab "Python" %}}
1. [コード内 SDK セットアップ][1]を使用し、`integrations_enabled=False` ですべてのインテグレーションを無効にします。
2. 特定のインテグレーションを手動で有効にするには、`ddtrace.patch()` を使用します。

**例**: LangChain インテグレーションのみを有効にするコード内 SDK セットアップ

```python
from ddtrace import patch
from ddtrace.llmobs import LLMObs

LLMObs.enable(
  ml_app="<YOUR_ML_APP_NAME>",
  api_key="<YOUR_DATADOG_API_KEY>",
  integrations_enabled=False
)

patch(langchain=True)
```

[1]: /ja/llm_observability/instrument/sdk?tab=python#in-code-setup
{{% /tab %}}

{{% tab "Node.js" %}}
1. [コード内 SDK セットアップ][1]を使用し、`plugins: false` ですべてのインテグレーションを無効にします。
2. 特定のインテグレーションを手動で有効にするには、`use()` を使用します。

**例**: LangChain インテグレーションのみを有効にするコード内 SDK セットアップ

```javascript
const tracer = require('dd-trace').init({
  llmobs: { ... },
  plugins: false
});
const { llmobs } = tracer;
tracer.use('langchain', true);
```

[1]: /ja/llm_observability/instrument/sdk?tab=nodejs#in-code-setup
{{% /tab %}}
{{< /tabs >}}

ライブラリのパッチ適用やスパンを開始するインテグレーションをより細かく制御するには、以下の環境変数を設定します。

{{< tabs >}}
{{% tab "Python" %}}

`DD_PATCH_MODULES`
: パッチ適用を有効または無効にするモジュールのカンマ区切りリスト。デフォルトのパッチ適用動作を上書きします。`module:true,module:false` の形式を使用します。バージョン 2.17.4 以降で利用可能です。<br>
**例**: `DD_PATCH_MODULES=openai:false,langchain:false`

{{% /tab %}}

{{% tab "Node.js" %}}

`DD_TRACE_DISABLED_INSTRUMENTATIONS`
: トレーサーの初期化時にパッチが適用されないライブラリ名をカンマ区切りで並べた文字列。<br>
**例**: `DD_TRACE_DISABLED_INSTRUMENTATIONS=openai,http`

{{% /tab %}}
{{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/instrument/sdk
[2]: /ja/llm_observability/quickstart/