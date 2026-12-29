---
aliases:
- /ja/llm_observability/mcp_server/
description: Datadog MCP Server を使用して、AI エージェントを Agent Observability のトレースとオフライン実験に接続します。
further_reading:
- link: mcp_server
  tag: ドキュメント
  text: Datadog MCP Server
- link: /llm_observability/improve/offline_experiments
  tag: ドキュメント
  text: Agent Observability オフライン実験のセットアップと使用
- link: /llm_observability/investigate/insights/
  tag: ドキュメント
  text: Agent Observability インサイトのレビュー
- link: /llm_observability/build_with_ai/claude_code_skills
  tag: ガイド
  text: Claude Code スキルを使用した LLM(大規模言語モデル)アプリケーションの分析
- link: https://www.datadoghq.com/blog/debug-and-evaluate-your-ai-app-from-your-coding-agent/
  tag: ブログ
  text: Datadog Agent Observability を使用した、コーディングエージェントによる AI アプリのデバッグと評価
- link: https://www.datadoghq.com/blog/bits-evals/
  tag: ブログ
  text: Bits Evals による AI エージェントの品質向上
title: Agent Observability MCP およびスキル
---
## 概要 {#overview}

[Datadog MCP Server][1] を使用すると、AI エージェントは Model Context Protocol (MCP) を介して [Agent Observability][2] のデータにアクセスできます。`llmobs` ツールセットは、トレース分析、[Insights][11] のレビュー、スパンの検査、実験の評価をサポートします。これらのツールを Cursor、Claude Code、OpenAI Codex などの MCP 互換クライアントで使用します。

## セットアップ {#setup}

`llmobs` ツールセットを有効にして、MCP 互換クライアントを Datadog MCP Server に接続します。

<div class="alert alert-info">Cursor や VS Code 拡張機能の設定を含む詳細なセットアップ手順については、<a href="/mcp_server/setup/">Datadog MCP Server のセットアップ</a>を参照します。</div>

### 前提条件 {#prerequisites}

- Agent Observability データへのアクセス権限を持つ Datadog アカウント。
- MCP 互換クライアント (例: Claude Code、Codex CLI、Cursor、Gemini CLI、Kiro CLI)。

### エンドポイント {#endpoint}

MCP Server のエンドポイントは、ご利用の [Datadog サイト][5] によって異なります。{{< ui >}}Datadog Site{{< /ui >}} セレクターを使用して、ご利用のサイトのエンドポイントを表示します。`?toolsets=llmobs,core` を追加して、Agent Observability とコアツールセットを有効にします。

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
選択したサイトのエンドポイント ({{< region-param key="dd_site_name" >}}):
<pre><code>{{< region-param key="mcp_server_endpoint" >}}?toolsets=llmobs,core</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### 接続 {#connect}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
リモート認証では、MCP 仕様の [Streamable HTTP][1] トランスポートを使用します。

**Claude Code** (コマンドライン):

<pre><code>claude mcp add --transport http datadog-mcp "{{< region-param key="mcp_server_endpoint" >}}?toolsets=llmobs,core"</code></pre>

**Codex CLI** (`~/.codex/config.toml`):

<pre><code>[mcp_servers.datadog]
url = "{{< region-param key="mcp_server_endpoint" >}}"
http_headers = { "X-Datadog-MCP-Toolsets" = "llmobs,core" }
</code></pre>

設定を追加した後、`codex mcp login datadog` を実行して OAuth フローを完了します。

**Gemini CLI、Kiro CLI、およびその他の MCP 互換クライアント**: 

<pre><code>{
  "mcpServers": {
    "datadog": {
      "type": "http",
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=llmobs,core"
    }
  }
}
</code></pre>

[1]: https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#streamable-http
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

### OAuth を使用しない認証 {#authenticate-without-oauth}

MCP Server はデフォルトで OAuth 2.0 を使用します。OAuth が利用できない場合は、Datadog の [Personal Access Token (PAT)][13] または [Service Access Token (SAT)][14] を `Authorization` ヘッダーのベアラートークンとして渡します: 

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
<pre><code>{
  "mcpServers": {
    "datadog": {
      "type": "http",
      "url": "{{< region-param key="mcp_server_endpoint" >}}?toolsets=llmobs,core",
      "headers": {
          "Authorization": "Bearer &lt;YOUR_ACCESS_TOKEN&gt;"
      }
    }
  }
}
</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

個人ユーザーには PAT を、[サービスアカウント][7] には SAT を使用します。[API キーおよびアプリケーションキー][6] を含むその他の認証方法については、[MCP Server の認証][15] を参照します。

## エージェントスキル {#agent-skills}

エージェントスキルは、一般的な Agent Observability ワークフローを自動化する、AI コーディングエージェント向けの構築済みの命令セットです。`agent-observability` スキルセットは [Datadog agent-skills][8] リポジトリで利用できます。セッションの分類、障害の診断、オフライン実験の分析、`ddtrace.llmobs` SDK を使用した実験コードの生成、本番環境のライブデータに基づく評価器の初期構築などを行う 6 つのスキルを提供します。

### インストール {#install}

次のコマンドを使用して `agent-observability` スキルをインストールします: 

```shell
npx skills add datadog-labs/agent-skills/agent-observability --full-depth -y
```

スキルを使用するには、`llmobs` MCPツールセットが接続されている必要があります。まだ接続していない場合は、次のコマンドを実行します: 

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
<pre><code>claude mcp add --scope user --transport http "datadog-llmo-mcp" \
  '{{< region-param key="mcp_server_endpoint" >}}?toolsets=llmobs,core'</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

両方のコマンドを実行した後、スキルを表示するために Claude Code を再起動します。

### 利用可能なスキル {#available-skills}

| スキル | 呼び出し方法 | 機能 |
|-------|-------------|-------------|
| セッション分類 | `/agent-observability-session-classify` | セッション、トレース、またはバッチでユーザーの意図が満たされたかどうかの分類 |
| トレース RCA(根本原因分析) | `/agent-observability-trace-rca` | 失敗した本番環境のトレースの根本原因分析 |
| 実験アナライザー | `/agent-observability-experiment-analyzer` | オフライン実験の結果の分析と比較 |
| 実験用 Python コード生成 | `/agent-observability-experiment-py-bootstrap` | `ddtrace.llmobs` SDK を使用した Python 実験コードの生成。アプリの内部構造を調べて実際の `task_fn` を接続し、`.env` の認証情報を自動検出し、評価器の選択を指定する自由形式の `--purpose` を受け入れる |
| 評価器の初期構築 | `/agent-observability-eval-bootstrap` | 評価器コードの生成、オンライン LLM ジャッジ評価器の公開、または実験で使用するデータセットへのトレースのサンプリング |
| 評価パイプライン | `/agent-observability-eval-pipeline` | 本番環境のトレースから評価器、データセット、オフライン実験、分析へと進む 6 段階のガイド付きパイプライン。`--stop-after` で早期に停止し、`--start-at` | で途中から再開

#### セッション分類 {#session-classification}

`/agent-observability-session-classify` は、特定のやり取りでユーザーの意図が満たされたかどうかを分類します。最大 3 つのシグナルソース: Agent Observability のトレース、RUM(リアルユーザーモニタリング)の行動データ、Audit Trail のイベントから情報を取得します。このスキルは、裏付けとなる証拠とともに `yes / partial / no` の判定を返します。シグナルソースが増えるごとに信頼度が向上します。

```
/agent-observability-session-classify session_id=<SESSION_ID>
/agent-observability-session-classify trace_id=<TRACE_ID>
/agent-observability-session-classify ml_app=my-chatbot --timeframe now-7d
```

#### トレースの根本原因分析{#trace-root-cause-analysis}

`/agent-observability-trace-rca` は、LLM アプリケーションがなぜ不十分な結果を出力しているのかを診断します。利用可能な最も有力なシグナル (LLM ジャッジによる評価の判定、実行時エラー、構造上の異常) に基づいて分析モードを選択し、構造化された RCA レポートを作成します。レポートには、障害の分類と、トレースの証拠に基づく具体的な `BEFORE` / `AFTER` の修正案が含まれます。

Claude Code がコードベースにアクセスできる場合、このスキルは関連するソースファイルを検索し、インラインで差分を提案できます。

```
/agent-observability-trace-rca ml_app=my-chatbot
/agent-observability-trace-rca ml_app=my-chatbot eval_name=faithfulness --timeframe now-24h
```

#### 評価器の初期構築{#evaluator-bootstrap}

`/agent-observability-eval-bootstrap` は本番環境のトレースを分析し、観測された障害モードを対象とする評価器のセットを提案します。次の 4 種類の成果物のいずれかを出力します: オフライン実験用の Python `BaseEvaluator` / `LLMJudge` クラス、フレームワークに依存しない JSON 仕様、Datadog に直接公開されるオンライン LLM ジャッジ評価器、または `--emit-dataset <path>` を介して本番環境のトレースからサンプリングし、`LLMObs.create_dataset(records=...)` 用に整形した `DatasetRecordRaw[]` JSON です。dataset-emit モードでは評価器のワークフローを完全に省略し、実験の入力に適したデータセットを生成します。

```
/agent-observability-eval-bootstrap ml_app=my-chatbot
/agent-observability-eval-bootstrap ml_app=my-chatbot --publish
/agent-observability-eval-bootstrap ml_app=my-chatbot --data-only
/agent-observability-eval-bootstrap ml_app=my-chatbot --emit-dataset ./datasets/my_chatbot_seed.json
```

#### 実験アナライザー{#experiment-analyzer}

`/agent-observability-experiment-analyzer` は実験結果を取得し、候補とベースラインの間の変化: 改善したメトリクス、悪化したメトリクス、候補がベースラインを下回った箇所を明らかにします。

```
/agent-observability-experiment-analyzer experiment_id=<EXPERIMENT_ID>
/agent-observability-experiment-analyzer experiment_id=<CANDIDATE_ID> baseline_id=<BASELINE_ID>
```

#### Python SDK を使用した実験コードの生成 {#generate-experiment-code-with-the-python-sdk}

`/agent-observability-experiment-py-bootstrap` は、`ddtrace.llmobs` SDK を使用し、標準のリファレンスノートブックのスタイルに準拠した、自己完結型の `.py` スクリプトまたは Jupyter `.ipynb` ノートブックを出力します。

データセットには、ローカルの `DatasetRecordRaw[]` JSON (ファイルに埋め込み)、CSV (`LLMObs.create_dataset_from_csv` を介して実行時に読み込み)、名前で指定する既存の Datadog データセット (`LLMObs.pull_dataset`)、またはデフォルトの 3 レコードからなる小さなインラインサンプルを使用できます。生成されたすべての実験には、`config`と`tags`の両方で`generated_by=claude-code`と解決済みの`--purpose`がタグ付けされます。

```
/agent-observability-experiment-py-bootstrap --purpose "validate output accuracy"
/agent-observability-experiment-py-bootstrap --purpose "test tool selection" --dataset ./data/qa.json
/agent-observability-experiment-py-bootstrap --dataset-name <DATASET_NAME> --project-name <PROJECT_NAME>
/agent-observability-experiment-py-bootstrap --task-source mymodule.handlers:respond
```

#### エンドツーエンドの評価パイプライン{#end-to-end-eval-pipeline}

`/agent-observability-eval-pipeline`は、本番環境のトレースから評価器、データセット、オフライン実験、分析までを説明付きの 6 つのフェーズで順に進め、各フェーズの間にユーザーによる確認のチェックポイントを設けます。

1. **ml_app トレースの分類** — `ml_app`から最近のトレースをサンプリングして分類します
2. **根本原因分析** — 失敗したトレースの原因を診断します
3. **評価器の初期構築** — 観測された失敗パターンを対象とした評価器スイートを提案します
4. **データセットの作成と公開** — input / expected_output のペアを `DatasetRecordRaw[]` JSON に抽出し、必要に応じて作成されるプロジェクトの下で Datadog に公開します
5. **実験の生成と実行** — データセットをプルしてアプリのタスク関数に接続する実行可能な`.py`または`.ipynb`を出力し、それをエンドツーエンドで実行して`experiment.url`をキャプチャします。コード生成と実行の間に、そのフェーズ内で確認するステップ（`run` / `edit` / `stop`）があるため、生成されたファイルを実行前に確認できます
6. **実験の分析** — メトリクスの内訳と推奨事項を含む分析レポートを作成します

各フェーズには標準的な短い名前があり、`--start-at`と`--stop-after`で受け入れられる値と同じです。以下の表は、フェーズごとにパイプラインが呼び出す可能性のあるMCPツールと、そのロジックの1行の説明をまとめたものです。

| # | フェーズタイトル | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">ステージ名</span> | 呼び出されたMCPツール | 概要 |
|---|-------------|----------------------------------------------------------------------------------------|------------------|---------|
| 1 | ml_appトレースの分類 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`classify`</span> | `search_llmobs_spans` | `ml_app`の最近のルートスパンをサンプリングし、それぞれを成功/部分成功/失敗に分類して、一般的なパターンを明らかにします。|
| 2 | 根本原因分析 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`rca`</span> | `search_llmobs_spans` | フェーズ1で失敗したスパンの完全なトレースを取得し、トレースツリーをたどって各失敗をルートスパンと失敗モードに帰属させます。|
| 3 | 評価者のブートストラップ | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`eval-bootstrap`</span> | なし（フェーズ2レポートに基づくローカル推論）。`--publish`が設定されている場合は、オンラインLLMジャッジ評価者を公開するためのオプションのDatadog API呼び出しを行います。| Python評価者スイート（`sdk_code`）、フレームワークに依存しないJSON仕様（`data_only`）を出力するか、オンライン評価者を公開（`publish`）します。|
| 4 | データセットの作成と公開 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`dataset`</span> | `search_llmobs_spans`（サンプリング用）、`LLMObs.create_dataset()`（公開にはddtrace SDKを使用し、MCPは使用しない）| ルートスパンをサンプリングし、入力/期待される出力のペアを抽出し、PIIを除去・マスキングしてローカルJSONに書き込んだ後、Datadogに公開します。|
| 5 | 実験の生成と実行 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`experiment`</span> | `list_llmobs_evals`（ワンショット起動ビーコン — 接続性とテレメトリ）。ランタイムはddtrace SDKを使用します。| LLM呼び出しサイトについてアプリをイントロスペクトし、自己完結型の`.py`または`.ipynb`を出力して`task_fn`を実際のエントリーポイントに接続し、実行します。|
| 6 | 実験の分析 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`analyze`</span> | `get_llmobs_experiment_summary`、`get_llmobs_experiment_metric_values`、`list_llmobs_experiment_events`、`get_llmobs_experiment_event`、`get_llmobs_experiment_dimension_values` | トップラインメトリクス、レコードごとのスコア、セグメントディメンション、ドリルダウンイベントを取得し、構造化された分析レポートを合成します。|

どのチェックポイントでも `stop`して中断でき、再実行せずに後で `--start-at <stage-name>`で再開できます。`--stop-after eval-bootstrap`を渡すと、従来の 3 フェーズの評価器のみを使用する動作が維持されます。

```
/agent-observability-eval-pipeline my-chatbot --project-name my-chatbot
/agent-observability-eval-pipeline my-chatbot --stop-after eval-bootstrap          # classic 3-phase
/agent-observability-eval-pipeline my-chatbot --start-at experiment                # resume mid-flow
/agent-observability-eval-pipeline my-chatbot --start-at analyze --experiment-id <UUID>
```

これらのスキルに関する完全なガイドと推奨されるエンドツーエンドのワークフローについては、[Claude CodeスキルでLLMアプリケーションを分析する][9]を参照してください。

## ユースケース {#use-cases}

Agent Observability MCPツールは、以下のAI支援ワークフローを実現します。

- **エージェント実行のデバッグ**: MLアプリ、エラー状態、またはカスタムタグでトレースを検索し、スパン階層とコンテンツを調べて障害を特定します。
- **トレース構造の分析**: トレースの完全なスパンツリーを可視化し、エージェント、LLM、ツール、および取得処理がどのように相互作用するかを理解します。
- **エージェントループの調査**: エージェントのステップバイステップの実行ループを確認し、意思決定とツール呼び出しのパターンを理解します。
- **Insights の確認**: Datadog が特定した繰り返し発生するコストと信頼性の問題に優先順位を付け、その根拠と推奨される修正方法を確認し、ステータスを更新して、必要に応じてフィードバックを送信します。
- **オフライン実験の評価**: 実験メトリクスの要約統計を取得し、ディメンションセグメント間で結果を比較し、個々のイベントを確認します。
- **オフライン実験の作成**: `create_llmobs_experiment`を使用して新しい実験オブジェクトを登録し、モデル推論を実行せずに実験メタデータ（プロジェクト、データセット、説明、構成）を記録します。その後、`submit_llmobs_experiment_events`を使用して評価メトリクスを添付します。
- **実験パターンの発見**: メトリクスのパフォーマンスに基づいて実験イベントをフィルタリングおよび並べ替えし、最もパフォーマンスの高いケースと低いケースを見つけます。
- **評価器の管理**: 1 つの ML アプリケーションまたは組織全体の評価器設定を一覧表示、確認、作成、更新、削除します。
- **Patternsの設定と探索**: [Patterns][12]の実行コストを見積もり、Patternsの設定を作成・更新し、オンデマンド実行を開始し、発見されたトピック階層を参照して、ユーザーの質問内容やトラフィックの分布を把握します。
- **データセットの管理**: プロジェクトとデータセットを検索し、データセットレコードを参照・確認し、オフライン実験で使用する新しいレコードをデータセットに追加します。

## 利用可能なツール {#available-tools}

`llmobs`ツールセットには、以下のツールが含まれています。

### トレースおよびスパンツール {#trace-and-span-tools}

`search_llmobs_spans`
: フィルターまたは未加工のクエリに一致するスパンを検索します。

`get_llmobs_trace`
: トレースの完全な構造を、種類別のスパン数、エラーの有無、合計所要時間を含むスパン階層ツリーとして取得します。

`get_llmobs_span_details`
: 1 つ以上のスパンについて、タイミング、エラー情報、LLM の詳細(モデル、トークン数)、メトリクス、評価を含む詳細なメタデータを取得します。

`get_llmobs_span_content`
: スパンフィールド（入力、出力、メッセージ、ドキュメント、またはメタデータ）の実際のコンテンツを、オプションのJSONPath抽出を使用して取得します。

`find_llmobs_error_spans`
: トレース内のすべてのエラースパンを伝播コンテキストとともに検索し、スパンの種類ごとにグループ化して、エラーメッセージとスタックトレースを表示します。

`expand_llmobs_spans`
: `get_llmobs_trace`が折りたたまれたノードを返す場合、ツリーを段階的に探索できるように、特定のスパンの子を読み込みます。

`get_llmobs_agent_loop`
: エージェントの実行ループを時系列で表示し、各ステップ(LLM(大規模言語モデル) の呼び出し、ツールの呼び出し、判断)を順番に示します。

### インサイトツール {#insights-tools}

`list_llmobs_agent_insights`
: レビュー用に Agent Observability のインサイトを一覧表示します。ML(機械学習) アプリケーション、ライフサイクルステータス、またはインサイトタイプでフィルタリングします。

`get_llmobs_agent_insight`
: ID(識別子) を指定して、詳細情報、推奨事項の概要、フィードバックの対象を含む 1 件のインサイトを取得します。

`update_llmobs_agent_insight_status`
: インサイトのライフサイクルステータスを `for_review`、`in_progress`、`completed`、または `ignored` に設定します。

`submit_llmobs_agent_insight_feedback`
: インサイトまたは推奨事項に対する有用性のフィードバックを送信します。`list_llmobs_agent_insights` または `get_llmobs_agent_insight` が返したターゲットキーを使用し、その対象を評価した後にのみフィードバックを送信します。

インサイトの一覧表示と取得には、Agent Observability の読み取り権限が必要です。ステータスの更新やフィードバックの送信には、Agent Observability の読み取り権限と書き込み権限が必要です。ステータスの更新は、ステータスフィードバックも記録します。

### 実験ツール {#experiment-tools}

`create_llmobs_experiment`
: プロジェクト内に新しい Agent Observability のオフライン実験オブジェクトを作成します。モデルの推論を実行せずに、イベントやメトリクスを関連付けて報告できるオフライン実験を記録します。`project_id` と `experiment_name` が必要です。作成された `experiment_id` と、その確定した名前を返します。評価メトリクスを追加するには `submit_llmobs_experiment_events` を使用し、プロパティを変更するには `update_llmobs_experiment` を使用します。

`get_llmobs_experiment_summary`
: すべての評価メトリクスの事前計算された統計を含む、高レベルの実験サマリーを取得します。他の実験ツールを使用する前に、ここから始めます。

`list_llmobs_experiment_events`
: ディメンションまたはメトリクスでフィルタリングし、メトリクス値でソートして実験イベントを一覧表示します。

`get_llmobs_experiment_event`
: 入力、出力、期待される出力、すべてのメトリクス、ディメンションを含む、単一の実験イベントの詳細を取得します。

`get_llmobs_experiment_metric_values`
: 特定の評価メトリクスの統計分析を取得します。比較のためにディメンション別に分類することもできます。

`get_llmobs_experiment_dimension_values`
: ディメンションの一意の値とそれぞれの件数を取得します。これは有効なフィルター値やセグメント値の確認に役立ちます。

### 評価器ツール {#evaluator-tools}

`list_llmobs_evals`
: すべての ML アプリケーションに設定された、すべての LLM ジャッジ評価器を一覧表示します。各評価器の名前、ml_app、有効化の状態を返します。

`list_llmobs_evals_by_ml_app`
: 特定の ML アプリケーションに設定されたすべての LLM ジャッジ評価器を一覧表示します。

`list_llmobs_feedback_labels`
: 特定の ML アプリケーションについてエンドユーザーが送信したすべてのフィードバックラベルを一覧表示します。

`list_llmobs_feedback_events`
: 個々のエンドユーザーのフィードバックイベントを新しい順に一覧表示し、結果をページ分割します。必要に応じて、ML アプリケーション、ラベル、評価、値、または生のクエリでフィルタリングできます。各イベントには、その値、自由記述のコメント、およびそれが関連付けられているスパン、トレース、セッション、または結合キーが含まれます。

`get_llmobs_evaluator`
: LLM ジャッジ評価器の構成を名前で取得し、そのターゲット(ml_app、サンプリング、フィルター)、LLM プロバイダー、ジャッジのプロンプトテンプレートも返します。

`create_or_update_llmobs_evaluator`
: LLM ジャッジ評価器の構成を作成または更新します。特定の ML アプリケーションを対象とし、必要に応じてフィルターまたはサンプリング率を指定します。ジャッジのモデルとプロンプトテンプレートによって、各スパンのスコアリング方法が決まります。

`delete_llmobs_evaluator`
: LLM ジャッジ評価器の構成を名前で削除します。

### プロジェクトおよびデータセットツール {#project-and-dataset-tools}

`list_llmobs_projects`
: 組織内のオフライン実験用の Agent Observability プロジェクトをすべて、作成日の新しい順に一覧表示します。各プロジェクトの `id`、`name`、タイムスタンプ、ページネーションフィールド(`next_cursor`、`truncated`)を返します。プロジェクト名や ID が不明な場合は、これを使用して確認します。

`get_llmobs_project`
: ID または名前で、オフライン実験用の Agent Observability プロジェクトを検索します。データセットツールを呼び出す前に、これを使用して `project_id` UUID(汎用一意識別子) を特定します。

`list_llmobs_datasets`
: プロジェクト内のデータセットを一覧表示します。ID または名前でフィルタリングすることもできます。データセットのメタデータとページネーションフィールドを返します。`get_llmobs_dataset_records` または `add_llmobs_dataset_records` を使用する前に、これを使用します。これらのツールにはデータセットの UUID が必要です。

`get_llmobs_dataset_records`
: データセットのレコードを読み取り、構造化されたプレビューとスキーマの概要を表示します。任意の JSON フィールド(`input`、`expected_output`、`metadata`)を読みやすいプレビューに整形します。新しいレコードを作成する前に、`compute_schema=true` を使用して、型を考慮したレコード構造の概要を取得します。

`get_llmobs_full_dataset_records`
: 特定のレコードを最大 3 件、内容を省略せずに取得します。`get_llmobs_dataset_records` でレコード ID を見つけた後、これを使用して個々のレコードを詳しく確認します。

`add_llmobs_dataset_records`
: プレビュー後に確認する 2 段階のフローで、データセットにレコードを作成します。`confirmed=false` を呼び出して予定されている書き込みをプレビューし、ユーザーの承認後に `confirmed=true` を呼び出して確定します。

### Patternsツール {#patterns-tools}

<div class="alert alert-warning">Patterns の実行では、LLM 統合アカウントを通じて設定のモデルが呼び出され、プロバイダーはその実行料金を同アカウントに請求します。Datadog MCP(モデルコンテキストプロトコル) Server は、エージェントに実行開始前の確認を求めるよう指示します。</div>

`estimate_llmobs_topic_discovery_cost`
: レコードあたりの予想平均入力トークン数とサンプリングするレコード数に基づき、モデルの Patterns 実行コストを見積もります。推定出力トークン数と推定コストを返します。デフォルトでは、見積もりは予算上限で制限され、上限を適用しない場合のコストがその上限に達すると、`is_budget_reached` は `true` になります。キャッシュコストとツールコストは含まれていません。設定を作成する前に、これを使用してクエリとサンプリングの規模を見積もります。

`create_llmobs_pattern_config`
: Patterns 設定を作成します。`evp_query`、`sampling_ratio`、`num_records`、`time_frame_duration_ms` を使用して、クラスタリングするスパンを定義します。`integration_provider`、`account_id`、`model_name` を使用して、クラスタリングを実行する LLM 統合を定義します。必要に応じて、`clustering_instructions`、`hierarchy_depth`、最大 30 個の `seed_topics` を使用してクラスタリングをカスタマイズし、`coverage` でデータセットにおける各トピックのカバー率を計算し、定期実行用の `schedule` と `notification_recipients` を設定します。設定を作成しても、実行は開始されません。設定名は組織内で一意である必要があります。

`update_llmobs_pattern_config`
: 既存の Patterns 設定を更新します。渡したフィールドのみが変更されます。リストフィールド(`coverage`、`seed_topics`、`notification_recipients`)はフィールド全体が置き換えられます。定期実行を停止するには、`clear_schedule=true` を渡します。設定を更新しても、実行は開始されません。

`list_llmobs_pattern_configs`
: 組織のすべての Patterns 設定を一覧表示します。各設定の `id`、`name`、`evp_query`、サンプリング、モデル、スケジュール、通知設定を含む完全な構成を返します。`config_id` を探すには、ここから始めます。

`get_llmobs_pattern_config`
: `config_id` を指定して Patterns 設定を取得します。組織内で最後に変更された設定を取得するには、`config_id` を省略します。

`trigger_llmobs_pattern_run`
: 既存の設定に対してオンデマンドの Patterns 実行を開始します。新しい実行の `run_id`、`config_id`、`status` を返します。実行には数分かかります。`config_id` を指定して `get_llmobs_pattern_run_status` をポーリングし、返された `id` が保存済みの `run_id` と一致し、その `status` が `completed` になるまで待ちます。その後、`config_id` と `run_id` の両方を渡して `get_llmobs_patterns` でトピックを読み取ります。

`get_llmobs_pattern_run_status`
: 構成に対する最新の Patterns 実行のステータスとアクティビティごとの進捗を取得します。実行の`id`、`status`、現在のステップ、および進捗を返します。これを使用して、トピックを読み取る前にクラスタリングが実行中か、完了したか、失敗したかを確認します。このツールは`config_id`のみを受け取ります。特定の実行を追跡するには、返された`id`を`trigger_llmobs_pattern_run`によって返された`run_id`と比較します。

`list_llmobs_pattern_runs`
: 構成に対する完了済みのすべての Patterns 実行を、新しい順に一覧表示します。各実行の`id`、`status`、タイムスタンプ、および使用された`config_snapshot`を返します。

`get_llmobs_patterns`
: Patterns 実行によって発見されたトピック階層を取得します。トピックはレベルごとに整理されており、それぞれに`name`、`description`、および`point_count`があります。`run_id`を省略すると、完了済みの最新の実行が読み取られます。

`get_llmobs_patterns_with_points`
: 各リーフトピックにスパン ID(識別子) を埋め込んだ、実行のトピック階層を取得します。`include_metrics=true`を設定すると、スパンごとの所要時間、コスト、トークン数、および評価も含まれます。

`get_llmobs_pattern_points`
: 単一のトピックに割り当てられたクラスタリングポイント (個々のスパン) を、カーソルベースのページネーションで 1 ページ分取得します。各ポイントには、`span_id`、`session_id`、およびスパン入力のプレビューが含まれます。ページングを継続するには、`next_page_token`を`page_token`として渡します。

構成、実行、およびトピックを読み取るには、Agent Observability の読み取り権限が必要です。構成の作成または更新、および実行の開始には、Agent Observability の読み取りおよび書き込み権限が必要です。

### アノテーションキューツール{#annotation-queue-tools}

`list_llmobs_annotation_queues`
: 組織のすべての[アノテーションキュー][10]を一覧表示します。

`create_llmobs_annotation_queue`
: トレースを人手でレビューするためのアノテーションキューを作成し、必要に応じて作成時にラベルスキーマを定義します。

`update_llmobs_annotation_queue`
: アノテーションキューの名前、説明、またはラベルスキーマを更新します。

`delete_llmobs_annotation_queue`
: アノテーションキューを削除します。

`get_llmobs_annotation_label_schema`
: アノテーターがレビュー中に適用するラベルを定義した、アノテーションキューのラベルスキーマを取得します。

`update_llmobs_annotation_label_schema`
: アノテーションキューのラベルスキーマを作成または置換します。

`add_llmobs_annotation_queue_interactions`
: レビューのために、1つ以上のトレースをアノテーションキューに追加します。

`delete_llmobs_annotation_queue_interactions`
: アノテーションキューからトレースを削除します。

`get_llmobs_annotated_interactions`
: アノテーションキュー内のアノテーション済みインタラクションと、アノテーターがそれらに適用したラベルを取得します。

`get_llmobs_annotations_by_content_ids`
: コンテンツ ID を使用して、特定のトレースまたはセッションに適用されたアノテーションを取得します。

`upsert_llmobs_annotations`
: キュー内のインタラクションに適用されるアノテーションを作成または更新します。

`delete_llmobs_annotations`
: キュー内のインタラクションに適用されたアノテーションを削除します。

## 推奨ワークフロー {#recommended-workflows}

### トレース分析 {#trace-analysis}

1. **検索**: `search_llmobs_spans`を使用して、ML(機械学習) アプリ、ステータス、スパンの種類、またはカスタムタグでトレースを検索します。
2. **可視化**: `get_llmobs_trace`を使用して、完全なスパン階層ツリーを表示します。
3. **検査**: `get_llmobs_span_details`を使用して、特定のスパンのメタデータ、タイミング、および評価を取得します。
4. **コンテンツの読み取り**: `get_llmobs_span_content`を使用して、実際の I/O(入出力)、メッセージ、またはドキュメントを取得します。
5. **エラーのデバッグ**: `find_llmobs_error_spans`を使用して、伝播コンテキストとともにトレース内のすべてのエラーを特定します。
6. **展開**: `expand_llmobs_spans`を使用して、折りたたまれたスパンの子を読み込み、より詳細に調査します。
7. **エージェントレビュー**: `get_llmobs_agent_loop`を使用して、エージェントスパンのステップバイステップの実行フローを確認します。

### Insights のレビュー {#insights-review}

1. **一覧表示**: `list_llmobs_agent_insights`を使用して、アプリケーション、ステータス、またはタイプ別に Insights を検索します。
2. **検査**: `get_llmobs_agent_insight`を使用して、根本原因、影響、証拠、および推奨される修正を確認します。
3. **実行と更新**: 推奨される修正をその証拠と照らし合わせて確認し、適用およびテストしてから、`update_llmobs_agent_insight_status`を使用して進捗を記録します。
4. **フィードバックの送信**: Insight または推奨事項を評価した後、リストツールまたは取得ツールによって返されたフィードバックターゲットとともに `submit_llmobs_agent_insight_feedback`を使用します。

### 実験分析 {#experiment-analysis}

1. **要約**: `get_llmobs_experiment_summary`を使用して全体的な統計を取得し、利用可能なメトリクスとディメンションを発見します。
2. **イベントの閲覧**: `list_llmobs_experiment_events`を使用して、ディメンションでフィルタリングしたりメトリクスで並べ替えたりして、関心のあるイベントを検索します。
3. **イベントの詳細確認**: `get_llmobs_experiment_event`を使用して、特定のイベントの詳細をすべて表示します。
4. **メトリクスの分析**: `get_llmobs_experiment_metric_values`を使用して、パーセンタイル分布や真/偽の割合を取得したり、ディメンションセグメント間で比較したりします。
5. **ディメンションの確認**: `get_llmobs_experiment_dimension_values`を使用して、フィルターやセグメントに使用できる値を確認します。

### データセット管理 {#dataset-management}

1. **プロジェクトの検索**: `list_llmobs_projects`を使用してプロジェクトを探し、後続の呼び出しに必要な `id` UUID(汎用一意識別子) を各結果から取得します。プロジェクト名はわかっていても UUID が不明な場合は、`get_llmobs_project`を使用して直接特定します。
2. **データセットの検索**: `list_llmobs_datasets`を`project_id`と共に使用して、データセットを一覧表示し、そのUUIDを取得します。
3. **データの理解**: `get_llmobs_dataset_records`を`compute_schema=true`と共に使用して、読み取りや書き込みを行う前にレコードを閲覧し、フィールドの型の概要を把握します。
4. **特定のレコードの読み取り**: `get_llmobs_full_dataset_records`を使用して、IDを指定して最大3件のレコードの全内容を取得します。
5. **レコードの追加**: `add_llmobs_dataset_records`を`confirmed=false`と共に使用して書き込みをプレビューし、ユーザーの承認後に`confirmed=true`を使用します。

### Patterns のセットアップ {#patterns-setup}

1. **実行規模の決定**: `search_llmobs_spans`を使用してクエリに一致するスパンをいくつかサンプリングし、レコードあたりの平均入力トークン数を概算してから、`estimate_llmobs_topic_discovery_cost`を使用して、使用するモデルとサンプルサイズに基づくコストを見積もります。見積もりが利用できない場合、または `is_budget_reached` が `true` である場合は、より小さなサンプルから開始します。
2. **構成の作成**: スパンクエリ、サンプリング設定、LLM(大規模言語モデル) 統合アカウントを指定して `create_llmobs_pattern_config`を使用します。必要に応じて、定期的な`schedule`を追加します。
3. **実行の開始**: コストを確認した後、新しい `config_id` で `trigger_llmobs_pattern_run`を使用します。返された`run_id`を保存します。
4. **完了の待機**: 返された `id` が保存された `run_id` と一致し、その `status` が `completed` になるまで、`config_id` を使用して `get_llmobs_pattern_run_status` をポーリングします。
5. **調整**: `config_id`と保存済みの `run_id`を渡し、`get_llmobs_patterns`でトピックを読み取ります。クラスタリングを調整するには、`update_llmobs_pattern_config`を使用して`clustering_instructions`、`seed_topics`、または`hierarchy_depth`などのフィールドを変更してから、別の実行を開始します。

### パターン分析{#patterns-analysis}

1. **構成の一覧**: `list_llmobs_pattern_configs`を使用して、利用可能な Patterns の構成とその `config_id`値を確認します。
2. **実行ステータスの確認**: `get_llmobs_pattern_run_status`を使用して、最新の実行が完了していることを確認します。
3. **トピックの読み取り**: `get_llmobs_patterns`を使用して、名前、説明、コヒーレンススコアを含むトピック階層全体を取得します。
4. **スパンの調査**: `get_llmobs_patterns_with_points`を使用してスパン ID をインラインで含むトピックを取得するか、`get_llmobs_pattern_points`を使用して特定のトピックのスパンをページ単位で確認します。
5. **スパンの内容の分析**: 前のステップの `span_id`値を `get_llmobs_span_details`または `get_llmobs_span_content`に渡し、トピック内の個々のスパンの実際の入力、出力、メタデータを調査します。
6. **過去の実行の確認**: `list_llmobs_pattern_runs`を使用して過去の実行を確認し、特定の `run_id`を渡して時間の経過に伴うトピック分布を比較します。

## プロンプトの例{#example-prompts}

接続後は、次のようなプロンプトを試します: 

- 過去1週間の私の`customer-support-bot`アプリのエラートレースを確認してください。最も一般的な失敗パターンとその発生頻度を要約し、どれを優先して修正すべきか提案してください。
- 私のエージェントの回答が評価によって低品質とフラグ付けされたトレースを見つけてください。入力と出力を確認し、回答の品質を向上させるためにシステムプロンプトへの具体的な変更を提案してください。
- 私のアプリの最近のエージェントトレースを確認し、エージェントが必要以上にループしているケースを見つけてください。各ステップでの意思決定を分析し、不要なツール呼び出しを減らすためにツール記述を改善する方法を提案してください。
- `customer-support-bot`のAgent Observability Insightsのうち、ステータスが`for_review`のものを一覧表示してください。それらを重大度順に並べ、最も重大度の高い Insight を調査し、推奨される修正方法を説明してください。変更の実装、関連するテストの実行、Insight のステータスの更新は、承認を得てから行ってください。テストが合格した場合にのみ、それを`completed`に設定してください。
- ユーザーから質の悪い回答について報告がありました。トレースIDは`trace-123`です。ユーザーが何を尋ね、エージェントが各ステップで何を行い、どこで問題が発生したのかを含め、何が起こったのかを正確に説明してください。コードの修正案を提示してください。
- 実験`exp-456`を分析し、評価スコア別に分類したパフォーマンスの最も低いディメンションのマークダウンテーブルを作成してください。パフォーマンスがどこで、なぜ低下しているのかを理解するのに役立つ他の関連列もすべて含めてください。
- 実験 `exp-123` (ベースライン) と実験 `exp-456`を比較してください。何が改善し、何が悪化したのか、またその程度を要約してください。その変更をリリースする価値があるかどうかについて推奨事項を提示してください。
- 実験`exp-456`を要約し、スコアが最も低いイベント5件を特定してください。それぞれについて、入力、出力、および失敗した評価を表示してください。
- 私のプロジェクト`my-chatbot-project`に「prompt-v2-test」という新しい実験を作成し、評価メトリクスを添付できるようにその実験IDを返してください。
- 私の`my-project`プロジェクト内のデータセットを一覧表示し、`qa-golden-set`という名前のデータセットのレコードのサンプルをスキーマを含めて表示してください。
- 新しいテストケースのCSVを持っています。それらを`my-project`内の`qa-golden-set`データセットに新しいバージョンとして追加してください。最初にプレビューを表示してください。
- 過去 7 日間の `@ml_app:customer-support-bot`に対して Patterns を設定し、1,000 件のインタラクションをサンプリングしてください。最初にコストを見積もり、次に構成を作成し、承認後に実行を開始してください。実行が完了したら、トップレベルのトピックとそのトラフィックシェアを要約してください。
- 私の`support-topics` Patterns構成を再実行し、新しいトピック分布を前回の実行結果と比較してください。

## 他の Datadog ツールとの組み合わせ{#combine-with-other-datadog-tools}

セットアップ URL に含まれる `core`ツールセットにより、AI エージェントは、Agent Observability の分析と組み合わせて使える追加の Datadog ツールにアクセスできます。

### コード実行によるスパンのカウント、ランク付け、結合{#count-rank-and-join-spans-with-code-execution}

どのモデルのコストが最も高いか、または失敗したツール呼び出しを含む会話がいくつあるかを確認するために、エージェントは多くのスパンにわたるデータの件数を数え、結合する必要があります。`search_llmobs_spans`をページングしてそこに到達するには、多くのツール呼び出しが必要となり、エージェントのコンテキストがいっぱいになってしまいます。`core`ツールセットの[code execution][16]を使用すると、エージェントは`dd.llm_observability`テーブルに対して1つの[DDSQL][17]クエリを実行し、必要な行のみを取得できます。`datadog/ddsql`スキルは、テーブルのフィールドとクエリの例をエージェントに提供します。

例えば、過去 1 日間の 1 つのアプリケーションについて、モデルごとの LLM 呼び出し数と推定コスト: 

```sql
SELECT model, COUNT(*) AS llm_calls, SUM(cost) / 1e9 AS cost_usd
FROM dd.llm_observability(
  columns => ARRAY['@meta.model_name', '@metrics.estimated_total_cost'],
  event_type => 'spans',
  filter => '@ml_app:customer-support-bot @meta.span.kind:llm @_dd.scope:llmobs',
  from_timestamp => NOW() - INTERVAL '1 day',
  to_timestamp => NOW()
) AS (model VARCHAR, cost BIGINT)
GROUP BY model
ORDER BY cost_usd DESC
```

これらのクエリを作成またはレビューする際: 

- オフライン実験のスパンを除外するには、`filter`に `@_dd.scope:llmobs`を追加します。
- スパンのエラーには `@status` (`ok`または `error`) を使用します。`status`列はログレベルであり、スパンのエラー状態ではありません。
- コストフィールドはナノドル単位です。USD に換算するには `1e9`で割ります。
- 25,600文字を超える入力値および出力値は切り捨てられます。全文には `get_llmobs_span_content`を使用します。

次のようなプロンプトを試します: 

- 過去7日間の`customer-support-bot`について、コード実行とDDSQLを使用して、ツール呼び出しに失敗した会話の数と、それらの会話の推定合計コストを算出してください。
- `customer-support-bot`内のツールを過去1日間のエラー率順にランク付けし、呼び出し回数も示してください。

### 分析結果の Datadog Notebooks へのエクスポート{#export-analysis-to-datadog-notebooks}

`core`ツールセットには`create_datadog_notebook`と`edit_datadog_notebook`が含まれており、AIエージェントが分析結果から直接[Datadog Notebooks][3]を作成できるようになります。エージェントチャットで得られた調査結果を、Datadog内でトレースやオフライン実験とともに管理できる、共同編集・共有可能なノートブックにエクスポートできます。

次のようなプロンプトを試します: 

- 実験`exp-456`を分析し、パフォーマンスが最も低いディメンションを特定して、評価スコア別の内訳を含む要約レポートをDatadog Notebookにエクスポートしてください。
- 過去1週間の`customer-support-bot`のエラートレースを確認し、共通する失敗パターンや推奨される修正方法を含む調査結果をまとめたDatadog Notebookを作成してください。

比較チャートや象限プロットなど、標準のDatadogウィジェットを超えるカスタム可視化に対応するため、Datadog Notebooksでは[Mermaid図][4]もネイティブに表示できます。次のようなプロンプトを試します:

- 実験 `exp-456` を分析し、各プロンプトバージョンの `accuracy` スコアを比較して、各バージョンの平均スコアを示す Mermaid 棒グラフを含む Datadog Notebook に結果をエクスポートします。
- 実験 `exp-456` を分析し、`relevance` を一方の軸、`accuracy` をもう一方の軸として各プロンプトバージョンを Mermaid 象限チャートにプロットした Datadog Notebook をエクスポートします。両方のディメンションでパフォーマンスが低いバージョンを特定します。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/mcp_server/setup/
[2]: /ja/llm_observability/
[3]: /ja/notebooks/
[4]: /ja/notebooks/guide/build_diagrams_with_mermaidjs/
[5]: /ja/getting_started/site/
[6]: /ja/account_management/api-app-keys/
[7]: /ja/account_management/org_settings/service_accounts/
[8]: https://github.com/datadog-labs/agent-skills
[9]: /ja/llm_observability/build_with_ai/claude_code_skills
[10]: /ja/llm_observability/investigate/annotation_queues
[11]: /ja/llm_observability/investigate/insights/
[12]: /ja/llm_observability/investigate/patterns/
[13]: /ja/account_management/personal-access-tokens/
[14]: /ja/account_management/service-access-tokens/
[15]: /ja/mcp_server/setup/#authentication
[16]: /ja/mcp_server/code_execution/
[17]: /ja/ddsql_reference/