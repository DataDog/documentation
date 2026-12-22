---
description: プラグインまたはガードレールを追加して、Amazon Strands 上に構築されたエージェントと、LiteLLM Proxy を通過するモデルトラフィックを
  AI Guard で保護します。
title: 手動インテグレーション
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard は {{< region-param key="dd_site_name" >}} サイトでは利用できません。</div>
{{< /site-region >}}

AI Guard の手動インテグレーションは、Datadog SDK が自動的にインスツルメントしないフレームワーク上に構築されたエージェントを保護します。AI Guard コンポーネントをフレームワークに登録すると、フレームワークは各モデル呼び出しとツール呼び出しを評価のために AI Guard に送信します。

AI Guard は 2 つの手動インテグレーションを提供します。

- **Amazon Strands**: アプリケーションコード内の Strands エージェントに追加するプラグイン。
- **LiteLLM Proxy**: LiteLLM Proxy の構成に追加するガードレール。LiteLLM Proxy は、プロキシを経由してルーティングされるすべてのエージェントのモデルトラフィックを評価するため、プロキシの背後にあるエージェントの記述にはどの言語でも使用できます。

## サポート対象のフレームワークとライブラリ {#supported-frameworks-and-libraries}

手動インテグレーションは、特定のフレームワークおよび Datadog SDK のバージョンでのみ機能します。エージェントのフレームワークを調べて、手動インテグレーションが適用されることを確認してください。

| 言語 | フレームワーク | フレームワークのバージョン | Datadog SDK のバージョン |
| --- | --- | --- | --- |
| Python | Amazon Strands | `strands-agents` 1.29.0 以降 | `dd-trace-py` 4.13.0 以降 |
| Python | LiteLLM Proxy | `litellm` 1.78.5 以降 | `dd-trace-py` 4.13.0 以降 |

LiteLLM Proxy の場合、言語と Datadog SDK のバージョンはプロキシに適用され、プロキシ経由でトラフィックをルーティングするエージェントには適用されません。

その他のフレームワークについては、「[自動インテグレーション][1]」をご確認ください。お使いのフレームワークに対応するインテグレーションがない場合は、[SDK][2] を使用してください。

### 評価対象の操作 {#evaluated-operations}

各手動インテグレーションは、特定のポイントでエージェントのアクティビティを評価し、ポイントごとにブロックへの対応が異なります。これらのポイントを確認して、AI Guard の評価対象とブロックがエージェントにどのような影響を与えるかを把握してください。

Amazon Strands のインテグレーションは、以下の Strands イベントを評価します。

| イベント | AI Guard の評価対象 | AI Guard がブロックする条件 |
| --- | --- | --- |
| `BeforeModelCallEvent` | 各モデル呼び出し前のシステムプロンプトと会話履歴。| プラグインが `AIGuardAbortError` を出したとき。|
| `AfterModelCallEvent` | モデルの応答のテキスト。| プラグインが `AIGuardAbortError` を出したとき。|
| `BeforeToolCallEvent` | 会話履歴と保留中のツール呼び出し。| プラグインがツール呼び出しをキャンセルし、エージェントにキャンセルメッセージを返したとき。|
| `AfterToolCallEvent` | 会話履歴、ツール呼び出し、およびツールの結果。| プラグインがツールの結果をブロックされたメッセージに置き換えたとき。|

LiteLLM Proxy インテグレーションは、プロキシ構成で設定した各モードのトラフィックを評価します。

| モード | AI Guard の評価対象 | AI Guard がブロックする条件 |
| --- | --- | --- |
| `pre_call` | プロキシがモデルにリクエストを送信する前のリクエストメッセージ (ツール呼び出しを含む)。| プロキシがリクエストを拒否したとき。|
| `during_call` | モデル呼び出しと並行したリクエストメッセージ。| プロキシがリクエストを拒否したとき。|
| `post_call` | モデルの応答と、`pre_call` または `during_call` の評価で使用したリクエストメッセージ。| プロキシが応答を拒否したとき。|

### 制限事項 {#limitations}

手動インテグレーションを介して行われるアクティビティの中には、評価されないか、ブロックできないものがあります。手動インテグレーションのみを利用する前に、これらの制限を確認してください。

- AI Guard がエラーを返すか応答しない場合、どちらのインテグレーションもリクエストの続行を許可します。
- Amazon Strands プラグインは、画像、ドキュメント、動画を評価しません。プラグインは、テキスト以外のコンテンツのプレースホルダーを送信します。
- LiteLLM Proxy ガードレールは、ストリーミング応答をブロックできません。`post_call` を使用した場合、AI Guard はプロキシがすべてのデータをクライアントに配信した後で初めて、ストリーミング応答を評価します。
- LiteLLM Proxy ガードレールが `post_call` モードでのみ実行されている場合、AI Guard はリクエストメッセージなしで応答を評価します。`post_call` を `pre_call` または `during_call` と組み合わせて、AI Guard が完全な会話を取得できるようにします。

## Amazon Strands インテグレーションを有効化する {#enable-amazon-strands-integrations}

保護する各 Strands エージェントに対して Amazon Strands インテグレーションを有効にすると、エージェント内のすべてのモデル呼び出しとツール呼び出しが評価のために AI Guard に送信されます。

**始める前に**: [前提条件を確認][3]し、[API キーとアプリケーションキーを作成][4]し、アプリケーションに[サポートされている Datadog SDK バージョン](#supported-frameworks-and-libraries)をインストールします。

1. アプリケーションの環境で以下の環境変数を設定します。

   | 変数 | 値 |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`.この値を指定しない場合、AI Guard スパンに評価されたメッセージが含まれません。|
   | `DD_API_KEY` | Datadog API キー。|
   | `DD_APP_KEY` | `ai_guard_evaluate` スコープを持つアプリケーションキー。|
   | `DD_SERVICE` | エージェントが APM に報告するサービス名。|
   | `DD_ENV` | 環境名。|

1. アプリケーションコードで、作成する各 Strands エージェントに AI Guard プラグインを追加します。

   ```python
   from strands import Agent
   from ddtrace.aiguard.integrations.strands import AIGuardStrandsPlugin

   agent = Agent(
       model=model,
       # Send each model call and tool call to AI Guard.
       plugins=[AIGuardStrandsPlugin()],
   )
   ```

   `AIGuardStrandsPlugin()` は、以下のオプションの引数を受け入れます。

   - `detailed_error=True`: ブロックされたメッセージに AI Guard の理由を追加します。デフォルト: `False`。
   - `raise_error_on_tool_calls=True`: ツール呼び出しのキャンセルまたはツール結果の置換の代わりに、ブロックされたツール呼び出しに対して `AIGuardAbortError` を出しますデフォルト: `False`。

**次のステップ**[AI Guard スパンの保持フィルターを作成][5]し、必要に応じて [AI Guard スパンへのアクセスを制限][6]してから、[セットアップを確認][7]します。

## LiteLLM Proxy インテグレーションを有効化する {#litellm-proxy}

各 LiteLLM Proxy に対して LiteLLM Proxy インテグレーションを有効にして、エージェントが使用する言語に関係なく、プロキシを経由してルーティングされるすべてのエージェントのモデルトラフィックが AI Guard によって評価されるようにします。

**始める前に**: [前提条件を確認][3]し、[API キーとアプリケーションキーを作成][4]して、LiteLLM Proxy 環境に [サポートされている Datadog SDK バージョン](#supported-frameworks-and-libraries)をインストールします。保護するエージェントは、モデルリクエストをプロキシ経由で送信する必要があります。

1. LiteLLM Proxy 環境で以下の環境変数を設定します。

   | 変数 | 値 |
   | --- | --- |
   | `DD_AI_GUARD_ENABLED` | `true`.この値を指定しない場合、AI Guard スパンに評価されたメッセージが含まれません。|
   | `DD_API_KEY` | Datadog API キー。|
   | `DD_APP_KEY` | `ai_guard_evaluate` スコープを持つアプリケーションキー。|
   | `DD_SERVICE` | プロキシのサービス名。|
   | `DD_ENV` | 環境名。|

   プロキシを経由してルーティングされるすべてのエージェントは、これらの `DD_SERVICE` および `DD_ENV` 値を共有します。AI Guard はプロキシの背後にあるすべてのエージェントに同じポリシーを適用し、それらのエージェントからの AI Guard スパンはプロキシサービスの下に表示されます。

1. LiteLLM Proxy 構成ファイルのディレクトリに、AI Guard ガードレールをインポートする `guardrails.py` ファイルを作成します。

   ```python
   from ddtrace.aiguard.integrations.litellm import DatadogAIGuardGuardrail

   __all__ = ["DatadogAIGuardGuardrail"]
   ```

1. LiteLLM Proxy 構成ファイルの `guardrails` セクションにガードレールを追加します。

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

   `default_on: true` がない場合、LiteLLM Proxy は `guardrails` フィールドでガードレールを指定したリクエストに対してのみガードレールを実行します。その他のモードについては、「[評価対象の操作](#evaluated-operations)」セクションを参照してください。

1. LiteLLM Proxy を再起動して、プロキシにガードレールを読み込ませます。

LiteLLM Proxy のガードレールに関する詳細は、[LiteLLM カスタムガードレールのドキュメント][8]をご覧ください。

**次のステップ**[AI Guard スパンの保持フィルターを作成][5]し、必要に応じて [AI Guard スパンへのアクセスを制限][6]してから、[セットアップを確認][7]します。

[1]: /ja/security/ai_guard/setup/automatic_integrations/
[2]: /ja/security/ai_guard/setup/sdk/
[3]: /ja/security/ai_guard/setup/#prerequisites
[4]: /ja/security/ai_guard/setup/#create-keys
[5]: /ja/security/ai_guard/setup/#retention-filter
[6]: /ja/security/ai_guard/setup/#limit-access
[7]: /ja/security/ai_guard/setup/#verify
[8]: https://docs.litellm.ai/docs/proxy/guardrails/custom_guardrail