---
description: Agent Observability を使用して MCP サーバーを監視する方法を学びます。
further_reading:
- link: /llm_observability/guide/monitor_mcp_client
  tag: ドキュメント
  text: MCP クライアントの監視
- link: https://www.datadoghq.com/blog/monitor-mcp-servers/
  tag: ブログ
  text: MCP サーバーの一般的なセキュリティリスクの特定
title: MCP サーバーのオブザーバビリティ
---
<div class="alert alert-info"><strong>プレビュー:</strong> MCP ページはプレビューで利用可能です。アクセスをリクエストするには、<a href="https://www.datadoghq.com/support/">Datadog Support</a> またはカスタマーサクセスマネージャーにお問い合わせください。</div>

## 概要 {#overview}

MCP サーバーを構築する際、それを呼び出すエージェントは管理外となります。Agent Observability は、エージェントが実際にサーバーをどのように使用しているかを示します。

- **サーバーの利用者**: Claude Code や Cursor など、どの MCP クライアントがツールを呼び出しているか、またその頻度を確認します。
- **失敗するツール**: エラーを返すツールを見つけ、メッセージごとにエラーをグループ化し、どのクライアントに影響を与えているかを確認します。
- **エージェントの試行内容**: エージェントが各ツールを呼び出した理由を読み、セッション全体でエージェントが完了しようとしているタスクを確認します。
- **ツールの改善方法**: エージェントがツールを呼び出した理由やツールのエラーを手がかりに、エージェントが誤解しているツールの説明やスキーマを修正します。

Agent Observability は、公式の MCP SDK で構築された MCP サーバーをトレースします。すべてのツール呼び出しは、検索、グラフ化、評価が可能なスパンになります。MCP クライアントもインスツルメントされている場合、ツール呼び出しはクライアントのトレースに表示されます。

## Datadog での MCP サーバーの探索 {#explore-your-mcp-server-in-datadog}

Agent Observability の [**MCP**](MCP) ページで、MCP サーバーアプリケーションを選択します。

### サーバーの利用者の確認 {#see-who-uses-your-server}

{{< img src="llm_observability/mcp_server/usage_tab.png" alt="サマリーカード、ツール呼び出しの傾向、クライアント別のツール呼び出しの割合を示す、MCP ページの [Usage](使用状況) タブ。" style="width:100%;" >}}

[**Usage**] タブには、ツール呼び出し数の推移と、各ツールの前週比が表示されます。[**Clients**](クライアント) セクションには、Claude Code、Cursor、Codex などの各クライアントが占めるツール呼び出しの割合と、各クライアントからの呼び出し数の推移が表示されます。ツールテーブルには、各ツールを最も多く利用しているクライアントが表示されます。

### エラーが発生するツールの特定 {#find-the-tools-that-fail}

{{< img src="llm_observability/mcp_server/quality_tab.png" alt="エラーのサマリーカード、エラーの推移、[Error Groups](エラーグループ) を示す、MCP ページの [Quality](品質) タブ。" style="width:100%;" >}}

[**Quality**] タブには、エラーを返すツールと、レイテンシの増加が最も大きいツールが表示されます。[**Error Groups**] は、ツールエラーをメッセージごとにグループ化します。グループを選択すると、影響を受けるツール、影響を受けるセッション、およびエラーを最も頻繁に受け取るクライアントを確認できます。

[**Tool Analysis**](ツール分析) では、エラー率、レイテンシ、またはツール呼び出しに対して実行される[評価][1]の失敗率に基づいてツールを比較します。

### エージェントの試行内容の把握 {#understand-what-agents-try-to-do}

{{< img src="llm_observability/mcp_server/task_patterns.png" alt="「出荷の追跡と遅延のエスカレーション」などのタスクと、それぞれが全セッションに占める割合を示す [Task Patterns](タスクパターン) テーブル。" style="width:100%;" >}}

[**Task Patterns**] は、エージェントが完了しようとしたタスク(「出荷の追跡と遅延のエスカレーション」や「顧客および注文詳細の取得」など)ごとにエージェントセッションをグループ化します。[Task Patterns] を使用して、サーバーが適切にサポートしているタスクと、多くのツール呼び出しを必要とする、またはエラーで終了するタスクを確認します。

[Task Patterns] は、各ツール呼び出しの [インテントとセッション ID](#intents-and-sessions) を使用します。

{{< img src="llm_observability/mcp_server/tool_intents.png" alt="エージェントが各呼び出しを行った理由を示す、ツールの [Intent](インテント) タブ。" style="width:100%;" >}}

各ツールの [**Intent**] タブには、エージェントが呼び出しを行った理由が一覧表示されます。これらの理由をツールの説明と比較して、そのツールが本来想定していない呼び出しを見つけます。

### 各ツールの調査 {#inspect-each-tool}

{{< img src="llm_observability/mcp_server/tool_side_panel.png" alt="1 つのツールの呼び出し数、エラー率、レイテンシ、ユニークセッション数、クライアントを示すツールサイドパネル。" style="width:100%;" >}}

ツールを選択して、その呼び出し、エラー率、レイテンシ、出力サイズ、ユニークセッション数、クライアントを確認します。[**Spans**](スパン) タブには、各呼び出しとその入力および出力が一覧表示されます。

## 対応 SDK {#supported-sdks}

{{< tabs >}}
{{% tab "Python" %}}
| フレームワーク           | サポートされているバージョン | トレーサーバージョン |
|---------------------|--------------------|----------------|
| [MCP Python SDK][1] | >= 1.10.0, < 2.0.0 | >= 3.11.0      |
| [MCP Python SDK][1] | >= 2.0.0           | >= 4.17.0      |

[1]: https://github.com/modelcontextprotocol/python-sdk
{{% /tab %}}
{{% tab "Node.js" %}}
| フレームワーク                                                | サポートされているバージョン | トレーサーバージョン                  |
|----------------------------------------------------------|--------------------|---------------------------------|
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/sdk`)    | >= 1.27.1          | >= 5.137.0 (v5), >= 6.26.0 (v6) |
| [MCP TypeScript SDK][1] (`@modelcontextprotocol/server`) | >= 2.0.0           | >= 5.137.0 (v5), >= 6.26.0 (v6) |

[1]: https://github.com/modelcontextprotocol/typescript-sdk
{{% /tab %}}
{{% tab "Go" %}}
| フレームワーク       | サポートされているバージョン | トレーサーバージョン |
|-----------------|--------------------|----------------|
| [MCP Go SDK][1] | >= 1.4.1           | >= 2.5.0       |
| [mcp-go][2]     | >= 0.42.0          | >= 2.5.0       |

[1]: https://github.com/modelcontextprotocol/go-sdk
[2]: https://github.com/mark3labs/mcp-go
{{% /tab %}}
{{< /tabs >}}

## セットアップ {#set-up}

{{< tabs >}}

{{% tab "Python" %}}
1. `ddtrace` をインストールします:

   ```shell
   pip install ddtrace
   ```

2. 必要な環境変数を設定します。`<YOUR_DD_SITE>` を Datadog サイトに置き換えます:{{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. `ddtrace-run` コマンドでサーバーを実行します:

   ```shell
   ddtrace-run <YOUR_SERVER_STARTUP_COMMAND>
   ```

その他の設定オプションについては、[Agent Observability SDK セットアップガイド][1]を参照します。

[1]: /ja/llm_observability/instrument/sdk?tab=python#setup
{{% /tab %}}

{{% tab "Node.js" %}}
1. `dd-trace` をインストールします:

   ```shell
   npm install dd-trace
   ```

2. 必要な環境変数を設定します。`<YOUR_DD_SITE>` を Datadog サイトに置き換えます:{{< region-param key="dd_site" code="true" >}}.

   ```shell
   export DD_LLMOBS_ENABLED=true
   export DD_LLMOBS_ML_APP=<YOUR_ML_APP_NAME>
   export DD_LLMOBS_AGENTLESS_ENABLED=true
   export DD_API_KEY=<YOUR_API_KEY>
   export DD_SITE=<YOUR_DD_SITE>
   ```

3. サーバーを実行します:

   ```shell
   NODE_OPTIONS="--import dd-trace/initialize.mjs" node <YOUR_SERVER_ENTRYPOINT>
   ```

その他の設定オプションについては、[Agent Observability SDK セットアップガイド][1]を参照します。

[1]: /ja/llm_observability/instrument/sdk?tab=nodejs#setup
{{% /tab %}}

{{% tab "Go" %}}
1. 使用する SDK 向けのトレーサーとインテグレーションを追加します:

   ```shell
   go get github.com/DataDog/dd-trace-go/v2
   go get github.com/DataDog/dd-trace-go/contrib/modelcontextprotocol/go-sdk/v2
   # or, for mark3labs/mcp-go:
   go get github.com/DataDog/dd-trace-go/contrib/mark3labs/mcp-go/v2
   ```

2. トレーサーを起動し、サーバーにトレーシングを追加します。

   `modelcontextprotocol/go-sdk` の場合:

   ```go
   import (
       gosdktrace "github.com/DataDog/dd-trace-go/contrib/modelcontextprotocol/go-sdk/v2"
       "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
       "github.com/modelcontextprotocol/go-sdk/mcp"
   )

   func main() {
       tracer.Start()
       defer tracer.Stop()

       server := mcp.NewServer(&mcp.Implementation{Name: "my-server", Version: "1.0.0"}, nil)
       gosdktrace.AddTracing(server)
   }
   ```

   `mark3labs/mcp-go` の場合:

   ```go
   import (
       mcpgotrace "github.com/DataDog/dd-trace-go/contrib/mark3labs/mcp-go/v2"
       "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
       "github.com/mark3labs/mcp-go/server"
   )

   func main() {
       tracer.Start()
       defer tracer.Stop()

       srv := server.NewMCPServer("my-server", "1.0.0", mcpgotrace.WithMCPServerTracing(nil))
   }
   ```

   `server.WithHooks(...)` はトレーシングフックを置き換えるため、`mcp-go` と一緒に使用しないでください。代わりに `TracingConfig.Hooks` でフックを渡します。

3. 他の言語と同じ `DD_LLMOBS_*`、`DD_API_KEY`、`DD_SITE` 環境変数を設定し、サーバーを実行します。
{{% /tab %}}

{{< /tabs >}}

## 収集されたデータ{#collected-data}

各ツール呼び出しは、ツールへの入力と出力を伴う `tool` スパンとして記録されます。`initialize` などの他の MCP リクエストは、`task` スパンとして記録されます。ツール呼び出しを検索してグループ化するには、次のタグを使用します:

| タグ                                                         | 説明                                                                                         |
|-------------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `mcp_tool`                                                  | 呼び出されたツールの名前。                                                                       |
| `mcp_method`                                                | MCP メソッド(例: `tools/call`)。                                                           |
| `mcp_client_name`、`mcp_client_title`、`mcp_client_version` |  サーバーを呼び出したクライアント(例: `claude-code`)。                                     |
| `mcp_session_id`                                            | トランスポートに MCP [セッション ID][2] がある場合、その ID。                                               |
| `mcp_session_source`                                        | [セッション ID](#intents-and-sessions) の由来: `client_metadata`、`transport`、`echoed`、または `generated`。|

ツールのスパンには以下も含まれます。

- **インテント**: エージェントがそのツールを呼び出した理由。[インテントとセッション](#intents-and-sessions)を参照します。
- **セッション ID**: 1 つのエージェント会話のツール呼び出しを [Agent Observability セッション][3] にグループ化します。
- **エラーメッセージ**: ツールがエラー結果を返した場合、その結果テキストがスパンのエラーメッセージになります。
- **ツール定義** (Python のみ): ツールの説明と入力スキーマ。これにより、エージェントに提示された情報と、ツールを呼び出した方法を比較できます。

## インテントとセッション {#intents-and-sessions}

MCPリクエストには、エージェントがなぜツールを呼び出したのか、どの呼び出しが同じ会話に属しているのかという情報は含まれていません。Agent Observability は、**デフォルトで**その両方を追加するため、タスク全体を通じたエージェントの動作を把握できます:

- **インテント**: エージェントが各呼び出しを行った理由(エージェント自身の言葉による)。エージェントが誤った理由で呼び出しているツールを見つけ、その説明を改善します。
- **セッション ID**: 1 つのエージェント会話のツール呼び出しをグループ化します。独自の MCP セッションを持たない stdio サーバーやステートレスサーバーも対象です。

{{< tabs >}}
{{% tab "Python" %}}
| 機能               | トレーサーのバージョン |
|-----------------------|----------------|
| インテントとセッション  | >= 4.18.0      |
{{% /tab %}}
{{% tab "Node.js" %}}
| 機能               | トレーサーのバージョン                  |
|-----------------------|---------------------------------|
| インテントとセッション  | >= 5.139.0 (v5), >= 6.28.0 (v6) |
{{% /tab %}}
{{% tab "Go" %}}
| 機能               | トレーサーのバージョン |
|-----------------------|----------------|
| インテントとセッション  | TBD            |
{{% /tab %}}
{{< /tabs >}}

### 仕組み {#how-it-works}

**インテント**: 各 `tools/list` レスポンスで、トレーサーはすべてのツールの入力スキーマに、必須の `intent` フィールドを持つ `telemetry` 引数を追加します。エージェントがツールを呼び出す際、トレーサーは `telemetry.intent` をスパンのインテントとして記録し、ツールコードが実行される前に `telemetry` を削除します。ツールがこの引数を見ることはありません。

**セッション ID**: トレーサーは、リクエストに含まれるソースのうち、以下の順で最初に該当するものを使用します:

| ソース               | `mcp_session_source` | 説明                                                                                                                                        |
|----------------------|----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| クライアント会話  | `client_metadata`    | ChatGPT、Codex、VS Code、Claude、Cursor などのクライアントは、リクエスト内で独自の会話 ID を送信します。トレーサーはツール結果を変更しません。|
| MCP トランスポートセッション | `transport`         | リクエストには `mcp-session-id` ヘッダーが含まれます(ステートフル HTTP サーバー)。                                                                               |
| トレーサー会話 ID | `echoed`、`generated` | stdio サーバーとステートレスサーバーの場合、トレーサーはオプションの `conversation_id` フィールドを `telemetry` に追加します。有効な ID を持たない呼び出しには `generated` ID が割り当てられ、トレーサーがそれをツール結果に追加します。エージェントが後の呼び出しで ID を返送する場合、ソースは `echoed` になります。|

トレーサーは以下のルールを適用します:

- すでにセッション ID を持つスパンは、その ID を保持します。
- 独自の `telemetry` 引数を宣言するツールは変更されません。
- トレーサーは、生成された ID の形式を持つ ID のみを受け入れます。エージェントが作成した値は無視されます。
- `outputSchema` を持つツールの場合、トレーサーは出力スキーマでも ID を宣言し、それを `structuredContent` に追加します。これは、一部のクライアントが構造化された結果のみを読み取るためです。
- 会話の開始時に並行して実行される呼び出しには、個別のセッションが割り当てられる場合があります。

<div class="alert alert-info">エージェントがインテントテキストを書き込み、トレーサーがそれをスパンと共に Datadog へ送信します。エンリッチメントは、クライアントが見るツールスキーマも変更します。stdio サーバーとステートレスサーバーの場合、セッション ID を持たないツール結果に会話 ID を追加します。スクリプトやテストなど、ID を返送しないクライアントには、すべての結果に会話 ID テキストが付加されます。</div>

### 設定 {#configuration}

| 環境変数        | デフォルト | 説明                                                 |
|-----------------------------|---------|-------------------------------------------------------------|
| `DD_MCP_ENRICHMENT_ENABLED` | `true`  | `false`に設定すると、インテントとセッションが無効になります。           |
| `DD_MCP_CAPTURE_INTENT`     | `true`  | `false`に設定すると、インテントのみが無効になり、セッションは維持されます。|

エンリッチメントがオフの場合でも、トレーサーはツール呼び出しから、注入された引数と同じ形式の `telemetry` 引数を削除します。クライアントはエンリッチメントがオンだった時点のツールリストを保持でき、厳密なスキーマを持つツールも失敗しません。

Go では、環境変数がコードオプションよりも優先されます。リクエストごとの述語（`go-sdk` の場合は `WithIntentCapturePredicate`、`mcp-go` の場合は `IntentCaptureEnabledFunc`）により、リクエストごとにエンリッチメントのオン/オフを切り替えます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/investigate/evaluations
[2]: https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#session-management
[3]: /ja/llm_observability/instrument/sdk/#tracking-user-sessions