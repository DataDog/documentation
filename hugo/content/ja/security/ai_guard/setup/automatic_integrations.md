---
description: コードに評価呼び出しを追加せずに、AI Guard を使用して、サポートされている AI フレームワークとクライアントライブラリで構築されたエージェントを保護します。
title: 自動インテグレーション
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard は、次の場所では利用できません {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

AI Guard の自動インテグレーションを使用すると、コードに AI Guard の評価呼び出しを追加せずに、サポートされている AI フレームワークとクライアントライブラリで構築されたエージェントを保護できます。エージェントがサポートされているパッケージを呼び出す場合、評価呼び出しを手動で追加する代わりに、環境変数と Datadog SDK の構成を通じて AI Guard を有効にします。

Datadog SDK が読み込まれた状態でアプリケーションが起動すると、SDK はサポートされているパッケージを検出し、インストルメント化します。SDK は、インストルメント化された各モデル呼び出しとツール呼び出しを評価のために AI Guard に送信します。

## サポートされているフレームワークとライブラリ {#supported-frameworks-and-libraries}

自動インテグレーションは、特定のパッケージおよびバージョンでのみ機能します。エージェントのパッケージを確認し、自動インテグレーションが適用されるかどうかを確かめます。

| 言語 | パッケージ | パッケージバージョン | Datadog SDK バージョン |
| --- | --- | --- | --- |
| Python | LangChain | 0.1.20 以降 | `dd-trace-py` 4.13.0 以降 |
| Python | OpenAI | 1.102.0 以降 | `dd-trace-py` 4.13.0 以降 |
| Python | Anthropic | 0.28.0 以降 | `dd-trace-py` 4.13.0 以降 |
| Node.js | AI SDK | v6 以降 | `dd-trace-js` 5.122.0 以降、または 6.11.0 以降 |
| Node.js | OpenAI | 4.87.0 以降 | `dd-trace-js` 5.122.0 以降、または 6.11.0 以降 |
| Node.js | Anthropic | 0.14.0 以降 | `dd-trace-js` 5.122.0 以降、または 6.11.0 以降 |
| Ruby | RubyLLM | 2.0.0 以降 | `dd-trace-rb` 2.44.0 以降 |

自動インテグレーションは Java をサポートしていません。Java エージェントの場合は、[SDK][1] を使用します。Amazon Strands と LiteLLM Proxy には、[手動インテグレーション][2] を使用します。

Python で LangChain が OpenAI などのサポートされているプロバイダー SDK を呼び出す場合、AI Guard は LangChain インテグレーションを通じてその呼び出しを 1 回評価します。

### 評価対象の操作 {#evaluated-operations}

各自動インテグレーションは特定の操作を評価するため、エージェントが呼び出す操作を確認し、それらが AI Guard の評価対象に含まれるかどうかを確かめます。他の呼び出しを評価するには、コードに [SDK][1] の呼び出しを追加します。

| 言語 | パッケージ | 評価対象の操作 |
| --- | --- | --- |
| Python | LangChain | LLM `invoke()`および `ainvoke()`、チャットモデル `invoke()`および `ainvoke()`、ならびに LangChain エージェントが実行すると判断したツール呼び出し。ツール呼び出しの評価は、AgentExecutor エージェントと、`dd-trace-py` 4.12.0 以降では LangChain 1.0 以降の `create_agent` エージェントを対象とします。|
| Python | OpenAI | `client.chat.completions.create()`、`client.chat.completions.parse()`、`client.responses.create()`、および`client.responses.parse()`。|
| Python | Anthropic | `client.messages.create()`および`client.messages.stream()`。`anthropic` パッケージの 0.37.0 以降では、`client.beta.messages.create()` および `client.beta.messages.stream()` も対象となります。|
| Node.js | AI SDK | `generateText`、`streamText`、`generateObject`、`streamObject` からのモデル呼び出し(それらに含まれるツール呼び出しとツールの結果を含む)。|
| Node.js | OpenAI | `client.chat.completions.create()`、`client.chat.completions.parse()`、および`client.responses.create()`。|
| Node.js | Anthropic | `client.messages.create()`。`@anthropic-ai/sdk` パッケージの 0.33.0 以降では、`client.beta.messages.create()` も対象となります。|
| Ruby | RubyLLM | `RubyLLM::Chat#ask`および `RubyLLM::Chat#complete`(モデルが要求するツール呼び出しを含む)。|

### ストリーミング応答 {#streamed-responses}

ストリーミング応答は、一度にすべて届くのではなく、モデルが生成する間に少しずつ届きます。デフォルトでは AI Guard はストリーミング応答を評価しないため、エージェントが応答をストリーミングすると、モデルの出力は評価されずにユーザーに届きます。

ストリーミング応答の評価を有効にするには、`DD_AI_GUARD_ANALYZE_STREAM_RESPONSES_ENABLED=true` を設定します。Datadog SDK は AI Guard が結果を返すまで各ストリーミング応答をバッファリングし、そのため最初のトークンが届くまでの時間が延びます。

ストリーミング応答の評価は、指定された Datadog SDK バージョンで以下のパッケージに対応しています: 

| 言語 | パッケージ | Datadog SDK バージョン |
| --- | --- | --- |
| Python | OpenAI および Anthropic | `dd-trace-py` 4.12.0 以降 |
| Node.js | AI SDK | `dd-trace-js` 5.127.0 以降、または 6.16.0 以降 |
| Node.js | OpenAI | `dd-trace-js` 5.128.0 以降、または 6.17.0 以降 |
| Node.js | Anthropic | `dd-trace-js` 5.130.0 以降、または 6.19.0 以降 |

AI Guard は LangChain または RubyLLM からのストリーミング応答を評価しません。

## 自動インテグレーションの有効化 {#enable-automatic-integrations}

Datadog SDK がエージェントからのサポート対象のすべてのモデル呼び出しとツール呼び出しを評価のために AI Guard に送信できるよう、自動インテグレーションを有効にします。

**始める前に**: [前提条件を確認][3]し、[API キーとアプリケーションキーを作成][4]し、アプリケーションに [サポートされている Datadog SDK バージョン](#supported-frameworks-and-libraries)をインストールします。

1. アプリケーションの環境で、以下の環境変数を設定します。

   | 変数 | 値 |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`.この値がないと、AI Guard は何も評価しません。|
   | `DD_API_KEY` | Datadog API キー。|
   | `DD_APP_KEY` | `ai_guard_evaluate`スコープを持つアプリケーションキー。|
   | `DD_SERVICE` | エージェントが APM に報告するサービス名。|
   | `DD_ENV` | 環境名。 |

   <div class="alert alert-tip">Python で、ほかのインテグレーションでは AI Guard を有効にしたまま、特定のインテグレーションでのみ無効にするには、該当する変数を次のように設定します <code>false</code>:<code>DD_AI_GUARD_OPENAI_ENABLED</code>,<code>DD_AI_GUARD_ANTHROPIC_ENABLED</code>、または <code>DD_AI_GUARD_LANGCHAIN_ENABLED</code>.</div>

1. Datadog SDK を読み込んだ状態でアプリケーションを起動します: 

   - **Python**: `ddtrace-run` を使用してアプリケーションを実行するか、`import ddtrace.auto` をアプリケーションの最初のインポートとして追加します。
   - **Node.js**: `node --require dd-trace/init` を使用してアプリケーションを開始するか、他のモジュールが読み込まれる前に `require('dd-trace').init()` を呼び出します。
   - **Ruby**: Datadog 設定で RubyLLM インテグレーションを有効にします。RubyLLM は自動的に計測されないため、`require 'datadog/auto_instrument'` だけでは RubyLLM インテグレーションは有効になりません。Datadog 設定にこのブロックを追加します: 

     ```ruby
     Datadog.configure do |config|
       config.ai_guard.instrument :ruby_llm
     end
     ```

   その他の読み込みオプションについては、[お使いの言語のトレーシング設定][5] を参照してください。

**次のステップ**必要に応じて [AI Guard スパンへのアクセスを制限][7] し、その後 [設定を確認][8] します。

[1]: /ja/security/ai_guard/setup/sdk/
[2]: /ja/security/ai_guard/setup/manual_integrations/
[3]: /ja/security/ai_guard/setup/#prerequisites
[4]: /ja/security/ai_guard/setup/#create-keys
[5]: /ja/tracing/trace_collection/
[7]: /ja/security/ai_guard/setup/#limit-access
[8]: /ja/security/ai_guard/setup/#verify