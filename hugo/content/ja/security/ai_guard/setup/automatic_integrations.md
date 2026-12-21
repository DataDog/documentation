---
description: コードに評価呼び出しを追加することなく、サポートされている AI フレームワークおよびクライアントライブラリ上に構築されたエージェントを
  AI Guard で保護します。
title: 自動インテグレーション
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard は {{< region-param key="dd_site_name" >}} サイトでは利用できません。</div>
{{< /site-region >}}

AI Guard の自動インテグレーションを使用すると、コードに AI Guard の評価呼び出しを追加することなく、サポートされている AI フレームワークおよびクライアントライブラリ上に構築されたエージェントを保護できます。エージェントがサポートされているパッケージを呼び出す場合、手動で評価呼び出しを追加するのではなく、環境変数と Datadog SDK の設定によって AI Guard を有効にします。

Datadog SDK が読み込まれた状態でアプリケーションが起動すると、SDK はサポートされているパッケージを検出してインスツルメントします。SDK は、インスツルメントされた各モデル呼び出しおよびツール呼び出しを評価のために AI Guard へ送信します。

## サポート対象のフレームワークとライブラリ {#supported-frameworks-and-libraries}

自動インテグレーションは、特定のパッケージおよびバージョンでのみ機能します。エージェントのパッケージを調べて、自動インテグレーションが適用されることを確認してください。

| 言語 | パッケージ | パッケージバージョン | Datadog SDK バージョン |
| --- | --- | --- | --- |
| Python | LangChain | 0.1.20 以降 | `dd-trace-py` 4.13.0 以降 |
| Python | OpenAI | 1.102.0 以降 | `dd-trace-py` 4.13.0 以降 |
| Python | Anthropic | 0.28.0 以降 | `dd-trace-py` 4.13.0 以降 |
| Node.js | AI SDK | v6 以降 | `dd-trace-js` 5.122.0 以降、または 6.11.0 以降 |
| Node.js | OpenAI | 4.87.0 以降 | `dd-trace-js` 5.122.0 以降、または 6.11.0 以降 |
| Node.js | Anthropic | 0.14.0 以降 | `dd-trace-js` 5.122.0 以降、または 6.11.0 以降 |
| Ruby | RubyLLM | 2.0.0 以降 | `dd-trace-rb` 2.44.0 以降 |

自動インテグレーションでは Java はサポートされません。Java エージェントには [SDK][1] を使用してください。Amazon Strands および LiteLLM Proxy には、[手動インテグレーション][2]を使用してください。

Python で LangChain が OpenAI などのサポート対象のプロバイダー SDK を呼び出す場合、AI Guard は LangChain インテグレーションを通じてその呼び出しを 1 回評価します。

### 評価対象の操作 {#evaluated-operations}

各自動インテグレーションは特定の操作セットを評価するため、エージェントが呼び出す操作が AI Guard の評価対象となることを確認してください。ほかの呼び出しを評価するには、コードに [SDK][1] の呼び出しを追加します。

| 言語 | パッケージ | 評価対象の操作 |
| --- | --- | --- |
| Python | LangChain | LLM の `invoke()` および `ainvoke()`、チャットモデルの `invoke()` および `ainvoke()`、LangChain エージェントが実行することを決定したツール呼び出し。ツール呼び出し評価では、AgentExecutor エージェントが対象となります。また `dd-trace-py` 4.12.0 以降では、LangChain 1.0 以降の `create_agent` エージェントも対象です。|
| Python | OpenAI | `client.chat.completions.create()`、`client.chat.completions.parse()`、`client.responses.create()`、`client.responses.parse()`。|
| Python | Anthropic | `client.messages.create()` および `client.messages.stream()`。`anthropic` パッケージ 0.37.0 以降では、`client.beta.messages.create()` および `client.beta.messages.stream()` も対象となります。|
| Node.js | AI SDK | `generateText`、`streamText`、`generateObject`、および `streamObject` からのモデル呼び出し。それらに含まれるツール呼び出しとツール結果も対象です。|
| Node.js | OpenAI | `client.chat.completions.create()`、`client.chat.completions.parse()`、`client.responses.create()`。|
| Node.js | Anthropic | `client.messages.create()`。`@anthropic-ai/sdk` パッケージ 0.33.0 以降では、`client.beta.messages.create()` も対象となります。|
| Ruby | RubyLLM | `RubyLLM::Chat#ask` および `RubyLLM::Chat#complete` (モデルが要求するツール呼び出しを含む)。|

### ストリーミング応答 {#streamed-responses}

ストリーミング応答は、一度にまとめて返されるのではなく、モデルが生成している間にばらばらに返されます。AI Guard はデフォルトではストリーミングモデル応答を評価しないため、エージェントが応答をストリーミングする場合、モデルの出力は評価されずにユーザーに返されます。

ストリーミング応答の評価を有効にするには、`DD_AI_GUARD_ANALYZE_STREAM_RESPONSES_ENABLED=true` を設定します。その場合、Datadog SDK は AI Guard が結果を返すまで各ストリーミング応答をバッファに保存するため、バッファによって最初のトークンが遅延します。

ストリーミング応答の評価は、指定された Datadog SDK バージョンの以下のパッケージで使用できます。

| 言語 | パッケージ | Datadog SDK バージョン |
| --- | --- | --- |
| Python | OpenAI および Anthropic | `dd-trace-py` 4.12.0 以降 |
| Node.js | AI SDK | `dd-trace-js` 5.127.0 以降、または 6.16.0 以降 |
| Node.js | OpenAI | `dd-trace-js` 5.128.0 以降、または 6.17.0 以降 |
| Node.js | Anthropic | `dd-trace-js` 5.130.0 以降、または 6.19.0 以降 |

AI Guard は、LangChain または RubyLLM からのストリーミング応答を評価しません。

## 自動インテグレーションを有効にする {#enable-automatic-integrations}

自動インテグレーションを有効にして、Datadog SDK から、エージェントからのサポートされるすべてのモデル呼び出しとツール呼び出しが評価のために AI Guard に送信されるようにします。

**始める前に**: [前提条件を確認][3]し、[API キーとアプリケーションキーを作成][4]し、アプリケーションに[サポートされている Datadog SDK バージョン](#supported-frameworks-and-libraries)をインストールします。

1. アプリケーションの環境で以下の環境変数を設定します。

   | 変数 | 値 |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`。この値がない場合、AI Guard は何も評価しません。|
   | `DD_API_KEY` | Datadog API キー。|
   | `DD_APP_KEY` | `ai_guard_evaluate` スコープを持つアプリケーションキー。|
   | `DD_SERVICE` | エージェントが APM に報告するサービス名。|
   | `DD_ENV` | 環境名。|

   <div class="alert alert-tip">Python で、ほかのインテグレーションの AI Guard を無効にせずに特定のインテグレーションの AI Guard を無効にするには、次の適切な変数を <code>false</code>に設定します:<code>DD_AI_GUARD_OPENAI_ENABLED</code>、<code>DD_AI_GUARD_ANTHROPIC_ENABLED</code>、または <code>DD_AI_GUARD_LANGCHAIN_ENABLED</code>。</div>

1. Datadog SDK が読み込まれた状態でアプリケーションを起動します。

   - **Python**: `ddtrace-run` を指定してアプリケーションを実行するか、アプリケーションの最初のインポートとして `import ddtrace.auto` を追加します。
   - **Node.js**: `node --require dd-trace/init` を指定してアプリケーションを起動するか、ほかのモジュールが読み込まれる前に `require('dd-trace').init()` を呼び出します。
   - **Ruby**: Datadog 設定で RubyLLM インテグレーションを有効にします。RubyLLM は自動的にはインスツルメントされないため、`require 'datadog/auto_instrument'` の設定のみでは RubyLLM インテグレーションは有効になりません。Datadog 設定にこのブロックを追加します:

     ```ruby
     Datadog.configure do |config|
       config.ai_guard.instrument :ruby_llm
     end
     ```

   その他の読み込みオプションについては、[各言語のトレーシング設定][5]を参照してください。

**次のステップ**[AI Guard スパンの保持フィルターを作成][6]し、必要に応じて [AI Guard スパンへのアクセスを制限][7]してから、[セットアップを確認][8]します。

[1]: /ja/security/ai_guard/setup/sdk/
[2]: /ja/security/ai_guard/setup/manual_integrations/
[3]: /ja/security/ai_guard/setup/#prerequisites
[4]: /ja/security/ai_guard/setup/#create-keys
[5]: /ja/tracing/trace_collection/
[6]: /ja/security/ai_guard/setup/#retention-filter
[7]: /ja/security/ai_guard/setup/#limit-access
[8]: /ja/security/ai_guard/setup/#verify