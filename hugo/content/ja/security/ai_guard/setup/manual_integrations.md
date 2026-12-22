---
description: プラグインまたはガードレールを追加することで、Amazon Strands 上に構築されたエージェントと、LiteLLM Proxy を通過するモデルトラフィックを
  AI Guard で保護します。
title: 手動統合
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard は、次の環境では利用できません {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

AI Guard の手動統合は、Datadog SDK が自動的に計測しないフレームワーク上に構築されたエージェントを保護します。AI Guard コンポーネントをフレームワークに登録すると、フレームワークは各モデル呼び出しとツール呼び出しを評価のために AI Guard へ送信します。

AI Guard は 2 つの手動統合を提供します。

- **Amazon Strands**: アプリケーションコード内の Strands エージェントに追加するプラグインです。
- **LiteLLM Proxy**: LiteLLM Proxy の構成に追加するガードレールです。LiteLLM Proxy は、プロキシを経由するすべてのエージェントのモデルトラフィックを評価するため、プロキシの背後にあるエージェントはどの言語で記述されていても構いません。

## サポートされているフレームワークおよびライブラリ {#supported-frameworks-and-libraries}

手動統合は、特定のフレームワークと Datadog SDK のバージョンでのみ機能します。エージェントが使用するフレームワークを確認し、手動統合を適用できるか判断します。

| 言語 | フレームワーク | フレームワークのバージョン | Datadog SDK のバージョン |
| --- | --- | --- | --- |
| Python | Amazon Strands | `strands-agents` 1.29.0 以降 | `dd-trace-py` 4.13.0 以降 |
| Python | LiteLLM Proxy | `litellm` 1.78.5 以降 | `dd-trace-py` 4.13.0 以降 |

LiteLLM Proxy の場合、言語と Datadog SDK のバージョンはプロキシに適用され、プロキシ経由でトラフィックをルーティングするエージェントには適用されません。

その他のフレームワークについては、[自動統合][1]を確認します。お使いのフレームワークに対応する統合がない場合は、[SDK][2]を使用します。

### 評価される操作 {#evaluated-operations}

各手動統合は、特定の時点でエージェントのアクティビティを評価し、ブロックが発生した場合の対応は時点によって異なります。AI Guard の対象範囲と、ブロックがエージェントに与える影響を理解するために、これらのポイントを確認します。

Amazon Strands 統合は、以下の Strands イベントを評価します。

| イベント | AI Guard の評価対象 | AI Guard がブロックするタイミング |
| --- | --- | --- |
| `BeforeModelCallEvent` | 各モデル呼び出し前のシステムプロンプトと会話履歴。| プラグインは`AIGuardAbortError`を発生させます。|
| `AfterModelCallEvent` | モデルの応答テキスト。| プラグインは`AIGuardAbortError`を発生させます。|
| `BeforeToolCallEvent` | 会話履歴と保留中のツール呼び出し。| プラグインはツール呼び出しをキャンセルし、エージェントにキャンセルメッセージを返します。|
| `AfterToolCallEvent` | 会話履歴、ツール呼び出し、およびツールの結果。| プラグインは、ツールの結果をブロックを示すメッセージに置き換えます。|

LiteLLM Proxy 統合は、プロキシ構成で設定した各モードのトラフィックを評価します。

| モード | AI Guard の評価対象 | AI Guard がブロックするタイミング |
| --- | --- | --- |
| `pre_call` | プロキシがモデルにリクエストを送信する前の、ツール呼び出しを含むリクエストメッセージ。| プロキシはリクエストを拒否します。|
| `during_call` | モデル呼び出しと並行して評価されるリクエストメッセージ。| プロキシはリクエストを拒否します。|
| `post_call` | モデルの応答と、`pre_call`または `during_call`での評価に使用されたリクエストメッセージ。| プロキシは応答を拒否します。|

### 制限事項 {#limitations}

手動統合による一部のアクティビティは評価されないか、ブロックできない場合があります。手動統合のみに依存する前に、以下の制限事項を確認します。

- AI Guard がエラーを返すか応答しない場合、どちらの統合もリクエストの続行を許可します。
- Amazon Strands プラグインは、画像、ドキュメント、または動画を評価しません。プラグインは、テキスト以外のコンテンツに対してプレースホルダーを送信します。
- LiteLLM Proxy ガードレールは、ストリーミング応答をブロックできません。`post_call`を使用する場合、AI Guard はプロキシがすべてのチャンクをクライアントに配信した後にのみ、ストリーミング応答を評価します。
- LiteLLM Proxy ガードレールが `post_call` モードでのみ実行される場合、AI Guard はリクエストメッセージなしで応答を評価します。`post_call`を `pre_call`または `during_call`と組み合わせて、AI Guard が会話全体を評価できるようにします。

## Amazon Strands 統合の有効化 {#enable-amazon-strands-integrations}

保護する各 Strands エージェントに対して Amazon Strands 統合を有効にすると、エージェント内のすべてのモデル呼び出しとツール呼び出しが評価のために AI Guard へ送信されます。

**開始する前に**: [前提条件を確認][3]し、[API キーとアプリケーションキーを作成][4]し、アプリケーションに [サポートされている Datadog SDK バージョン](#supported-frameworks-and-libraries)をインストールします。

1. アプリケーションの環境で以下の環境変数を設定します。

   | 変数 | 値 |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`.この値がないと、AI Guard スパンには評価されたメッセージが含まれません。|
   | `DD_API_KEY` | Datadog API キー。|
   | `DD_APP_KEY` | `ai_guard_evaluate`スコープを持つアプリケーションキー。|
   | `DD_SERVICE` | エージェントが APM に報告するサービス名。|
   | `DD_ENV` | 環境名。|

1. アプリケーションコード内で、作成する各 Strands エージェントに AI Guard プラグインを追加します。

   ```python
   from strands import Agent
   from ddtrace.aiguard.integrations.strands import AIGuardStrandsPlugin

   agent = Agent(
       model=model,
       # Send each model call and tool call to AI Guard.
       plugins=[AIGuardStrandsPlugin()],
   )
   ```

   `AIGuardStrandsPlugin()`は、以下のオプションの引数を受け入れます。

   - `detailed_error=True`: ブロックを示すメッセージに AI Guard の理由を追加します。デフォルト: `False`。
   - `raise_error_on_tool_calls=True`: ツール呼び出しをキャンセルしたりツール結果を置き換えたりする代わりに、ブロックされたツール呼び出しに対して`AIGuardAbortError`を発生させます。デフォルト: `False`。

**次のステップ**必要に応じて [AI Guard スパンへのアクセスを制限][6]し、[セットアップを確認][7]します。

## LiteLLM Proxy 統合の有効化 {#litellm-proxy}

各 LiteLLM Proxy に対して LiteLLM Proxy 統合を有効にすると、エージェントの実装言語に関係なく、プロキシを経由するすべてのエージェントのモデルトラフィックを AI Guard が評価します。

**開始する前に**: [前提条件を確認][3]し、[API キーとアプリケーションキーを作成][4]し、LiteLLM Proxy 環境に [サポートされている Datadog SDK バージョン](#supported-frameworks-and-libraries)をインストールします。保護するエージェントは、プロキシ経由でモデルリクエストを送信する必要があります。

1. LiteLLM Proxy 環境で以下の環境変数を設定します。

   | 変数 | 値 |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`.この値がないと、AI Guard スパンには評価されたメッセージが含まれません。|
   | `DD_API_KEY` | Datadog API キー。|
   | `DD_APP_KEY` | `ai_guard_evaluate`スコープを持つアプリケーションキー。|
   | `DD_SERVICE` | プロキシのサービス名。|
   | `DD_ENV` | 環境名。|

   プロキシを経由するすべてのエージェントは、これらの`DD_SERVICE`値と`DD_ENV`値を共有します。AI Guard はプロキシの背後にあるすべてのエージェントに同じポリシーを適用し、それらのエージェントからの AI Guard スパンはプロキシサービスの下に表示されます。

1. LiteLLM Proxy の設定ファイルがあるディレクトリに、AI Guard ガードレールをインポートする `guardrails.py` ファイルを作成します。

   ```python
   from ddtrace.aiguard.integrations.litellm import DatadogAIGuardGuardrail

   __all__ = ["DatadogAIGuardGuardrail"]
   ```

1. LiteLLM Proxy の設定ファイルの `guardrails` セクションにガードレールを追加します。

   ```yaml
   guardrails:
     - guardrail_name: datadog_ai_guard
       litellm_params:
         guardrail: guardrails.DatadogAIGuardGuardrail
         # Evaluate each request before the model call and each response after it.
         mode: [pre_call, post_call]
         # Run the guardrail on every request, not only on requests that name it.
         default_on: true
   ```

   `default_on: true` がない場合、LiteLLM Proxy は、`guardrails` フィールドでガードレールを指定したリクエストに対してのみガードレールを実行します。その他のモードについては、[評価される操作](#evaluated-operations)セクションを参照してください。

1. LiteLLM Proxy を再起動して、プロキシがガードレールを読み込むようにします。

LiteLLM Proxy のガードレールの詳細については、[LiteLLM カスタムガードレールのドキュメント][8]を参照してください。

**次のステップ**必要に応じて [AI Guard スパンへのアクセスを制限][6] し、次に [セットアップを確認][7] します。

[1]: /ja/security/ai_guard/setup/automatic_integrations/
[2]: /ja/security/ai_guard/setup/sdk/
[3]: /ja/security/ai_guard/setup/#prerequisites
[4]: /ja/security/ai_guard/setup/#create-keys
[6]: /ja/security/ai_guard/setup/#limit-access
[7]: /ja/security/ai_guard/setup/#verify
[8]: https://docs.litellm.ai/docs/proxy/guardrails/custom_guardrail