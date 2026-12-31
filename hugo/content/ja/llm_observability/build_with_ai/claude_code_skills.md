---
aliases:
- /ja/llm_observability/guide/claude_code_skills/
description: Datadog の Claude Code スキルを使用して、セッションの分類、障害の診断、オフライン実験の比較、Python 実験コードの生成、および本番環境のライブデータに対する評価器のブートストラップを行います。
further_reading:
- link: /llm_observability/investigate/evaluations/
  tag: ドキュメント
  text: エージェントのオブザーバビリティ評価
- link: /llm_observability/improve/offline_experiments/
  tag: ドキュメント
  text: オフライン実験
- link: /llm_observability/investigate/evaluations/evaluation_developer_guide
  tag: ガイド
  text: '評価器開発者ガイド: カスタム評価器の構築'
- link: https://www.datadoghq.com/blog/bits-evals/
  tag: ブログ
  text: Bits Evals による AI エージェントの品質向上
- link: https://github.com/datadog-labs/agent-skills
  tag: GitHub
  text: datadog-labs/agent-skills
title: Claude Code スキルによる LLM(大規模言語モデル)アプリケーションの分析
---
## 概要 {#overview}

Datadog は、Agent Observability の分析を開発ワークフローに直接取り込む [Claude Code][1] スキルセットを提供します。ダッシュボードを手動で操作する代わりに、Claude Code セッションからこれらのスキルを呼び出すことで、セッションの分類、障害の診断、オフライン実験の比較、Python 実験コードの生成、および評価器のブートストラップを、すべて本番環境のライブデータに対して実行できます。

| スキル | 機能 |
|-------|-------------|
| `/agent-observability-session-classify` | ml_app のセッション、トレース、またはセッションのバッチにおいて、ユーザーの意図が満たされたかどうかを分類します |
| `/agent-observability-trace-rca` | 失敗した本番環境の LLM トレースの根本原因分析 |
| `/agent-observability-experiment-analyzer` | オフライン実験結果の分析と比較 |
| `/agent-observability-experiment-py-bootstrap` | `ddtrace.llmobs` SDK を使用して Python 実験コードを生成します。アプリケーションを調べて実際の `task_fn` (プレースホルダーなし)を接続し、`.env` から認証情報を自動検出し、評価器の選択を指示する自由形式の `--purpose` を受け入れます |
| `/agent-observability-eval-bootstrap` | トレースから評価器のコードを生成するか、オンラインの LLM ジャッジ評価器を公開するか、実験で使用するためにトレースをサンプリングしてデータセットに収めます |
| `/agent-observability-eval-pipeline` | 本番環境のトレースから評価器、データセット、オフライン実験、分析に至るまでの 6 段階のガイド付きパイプライン。`--stop-after`を使って途中で終了し、`--start-at`を使ってフローの途中から再開できます。|

スキルは、修正前後を示す修正案を含む RCA(根本原因分析)レポート、生成された評価器のコード、実験結果の比較など、コーディングエージェントに直接渡してアプリケーションの修正に利用できる、構造化された実行可能な出力を生成します。Claude Code がコードベースにアクセスできる場合、セッションを離れることなく、関連するシステムプロンプト、ツール定義、またはルーティングロジックを検索し、具体的な差分を提案できます。

## セットアップ {#setup}

### 前提条件 {#prerequisites}

- [Claude Code][1] がインストールされ、認証されていること
- 少なくとも 1 つの LLM アプリケーションが [Agent Observability で計装され][2]、トレースを生成していること
- データバックエンド: Datadog MCP サーバー **または** `pup` CLI のいずれか

### スキルのインストール {#install-the-skills}

スキルは [agent-skills][6] リポジトリで公開されています。次のコマンドでインストールします:

```shell
npx skills add datadog-labs/agent-skills/agent-observability --full-depth -y
```

インストール後は、どの Claude Code セッションでもスキルを利用できます。

### Datadog MCP サーバー {#datadog-mcp-server}

Datadog MCP サーバーを使用するには、Agent Observability MCP サーバーを Claude Code セッションに接続します:

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
<pre><code>claude mcp add --scope user --transport http datadog-llmo-mcp \
  '{{< region-param key="mcp_server_endpoint" >}}?toolsets=llmobs,core'</code></pre>
{{< /site-region >}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">この製品は、選択されたサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

すべてのスキルは起動時に MCP サーバーを自動的に検出し、その後も継続して使用します。

### オプション B: pup CLI {#option-b-pup-cli}

MCP サーバーを使用しない場合は、Datadog の内部 CLI である [`pup`][5] 経由でスキルを実行することもできます。`pup` をインストールして認証します:

```shell
pup auth login
```

各スキルは起動時に MCP サーバーが利用可能かどうかを検出し、利用できない場合は `pup` を確認して自動的に pup モードに切り替わります。任意のスキル呼び出しに `--backend pup` を渡して、明示的に pup モードを使用することもできます。

pup モードでは、すべての Datadog API 呼び出しは MCP ツールの代わりに `pup llm-obs` サブコマンドを通じて行われます。出力とワークフローは同一です。

## スキル {#skills}

### セッションとトレースの分類 {#classify-sessions-and-traces}

`/agent-observability-session-classify`は、特定のインタラクションにおいてユーザーの意図が満たされたかどうかを評価します。提供する内容に応じて、3つのモードで動作します。

| モード | 呼び出し方法 | 使用する場合 |
|------|-------------|----------|
| セッション | `session_id` | 特定のセッションを評価する場合 |
| トレース | `trace_id` | 単一の Agent Observability トレースを評価する場合 |
| アプリ | `ml_app` | 最近のセッションまたはトレースのバッチをサンプリングして分類 |

このスキルは最大3つのシグナルソースから情報を取得し、アクセス可能なデータが多いほど精度が向上します。

- **Agent Observability トレース** — 完全なスパンツリー、会話コンテンツ、ツール呼び出し結果、および評価ジャッジの判定。常に利用可能です。
- **RUM(リアルユーザーモニタリング)の行動シグナル** — ページビュー、カスタムアクション、滞在時間、およびトレースの内容を裏付けたり、それと矛盾したりする明示的なフィードバックイベント。アプリで RUM が計測されている場合に利用可能です。
- **Audit Trail** — アシスタントのアクションが実際に反映されたかどうかを証明する、サーバーで確認された書き込みイベント (ダッシュボードの作成、モニターの変更、ノートブックの削除)。セッションにアセットの作成や編集が含まれていた場合に、最も信頼できるシグナルとなります。

このスキルはデフォルトで、1文の理由を添えたコンパクトな `yes / partial / no` 判定を返します。完全な Markdown レポートを取得するには `verbose: true` を追加します。

**例:**

```
/agent-observability-session-classify session_id=abc-123
/agent-observability-session-classify trace_id=def-456
/agent-observability-session-classify ml_app=my-chatbot --timeframe now-7d
```

### 根本原因分析による障害の診断 {#diagnose-failures-with-root-cause-analysis}

`/agent-observability-trace-rca` は、障害が発生しているトレースのスパンツリーをたどり、LLM アプリケーションが不適切な結果を出力する原因を特定します。利用可能なシグナルに基づいて、最適な分析モードを選択します。シグナルには、LLM ジャッジによる評価判定 (最も強力なシグナル)、ランタイムエラー、レイテンシの外れ値やエージェントループの判断などの構造的な異常があります。

このスキルは、障害が発生しているスパンをサンプリングして障害の種類ごとに分類し、根本原因のカテゴリ、裏付けとなる証拠、具体的な修正案を含む構造化された RCA レポートを作成します。各修正案には、システムプロンプトの抜粋、ツール引数の形式、ルーティングロジックなど、トレースに含まれる実際のテキストまたはコードと、変更箇所を正確に示す `BEFORE` / `AFTER` が含まれます。

Claude Code がコードベースにアクセスできる場合、このスキルは関連するソースファイルを検索し、すぐに適用できる差分を提案します。システムプロンプトの不備、ツールの誤用、またはルーティングエラーの場合、セッションを離れることなく、診断からプルリクエストの作成までを行うことができます。

**例:**

```
/agent-observability-trace-rca ml_app=my-chatbot
/agent-observability-trace-rca ml_app=my-chatbot eval_name=faithfulness --timeframe now-24h
```

### オフライン実験の分析と比較{#analyze-and-compare-offline-experiments}

`/agent-observability-experiment-analyzer` は実験結果を取得し、候補とベースラインの間で何が変わったかを明らかにします。単一の実験 (探索的分析)にも、2 つの実験 (比較分析)にも対応します。

このスキルは、どのメトリクスが改善または悪化したか、どのイベントカテゴリが変化したか、候補がどこでベースラインを下回ったかを明らかにするため、確信を持って昇格を判断できます。

**例**

```
/agent-observability-experiment-analyzer experiment_id=exp-123
/agent-observability-experiment-analyzer experiment_id=exp-456 baseline_id=exp-123
```

### Python SDK を使用した実験コードの生成 {#generate-experiment-code-with-the-python-sdk}

`/agent-observability-experiment-py-bootstrap` は、`ddtrace.llmobs` SDK(ソフトウェア開発キット)を使用し、標準の [リファレンスノートブック][7] と一致する、自己完結型の `.py` スクリプトまたは Jupyter `.ipynb` ノートブックを出力します。

データセットには、ローカルの `DatasetRecordRaw[]` JSON(JavaScript Object Notation)(ファイルに埋め込み)、CSV(カンマ区切り値)(実行時に `LLMObs.create_dataset_from_csv` を介して読み込み)、名前で指定する既存の Datadog データセット(`LLMObs.pull_dataset`)、またはデフォルトの小さなインラインの 3 レコードのサンプルを使用できます。

**以下のフラグはすべてオプションです。**引数なしで `/agent-observability-experiment-py-bootstrap` を呼び出すと、スキルが必要な情報を尋ね、デフォルトの 3 レコードのサンプルに対して実行可能なファイルを出力します。

| オプション | 必須 | デフォルト | 説明 |
|--------|----------|---------|-------------|
| <span class="text-nowrap">`--purpose`</span> | いいえ | 未設定で推測もできない場合は入力を求める | 実験で検証する内容を説明する自由形式の文字列イントロスペクションの順位付け、ラッパーの戻り値の形式、評価器の意味づけに影響 |
| <span class="text-nowrap">`--format`</span> | いいえ | `py` | `py` または `ipynb` |
| <span class="text-nowrap">`--dataset`</span> | いいえ | インラインの 3 レコードのサンプル | ローカルの `DatasetRecordRaw[]` JSON または CSV`--dataset-name` | とは相互に排他的です
| <span class="text-nowrap">`--dataset-name`</span> | いいえ | なし | 実行時に `LLMObs.pull_dataset` を介して取得する既存の Datadog データセット`--dataset` | とは相互に排他的です
| <span class="text-nowrap">`--dataset-version`</span> | いいえ | 最新 | `--dataset-name` | を使用する際に特定のバージョンを固定
| <span class="text-nowrap">`--project-name`</span> | いいえ | `experiment-<service-name>`コードベースから推定 | [Offline Experiments](オフライン実験) UI(ユーザーインターフェース) に表示される Datadog プロジェクト名 |
| <span class="text-nowrap">`--evaluator-style`</span> | いいえ | `function` | `function` / `class` / `remote`サーフェスを選択し、`--purpose` でその動作を指定 |
| <span class="text-nowrap">`--task-source`</span> | いいえ | イントロスペクションから自動判定 | `task_fn` | としてラップする明示的な `<module.path>:<function>`
| <span class="text-nowrap">`--placeholder-task`</span> | いいえ | オフ | イントロスペクションをスキップし、汎用の `# TODO(user)` プレースホルダーを出力 |
| <span class="text-nowrap">`--app-root`</span> | いいえ | 推定値 | イントロスペクションのスキャン対象をこのディレクトリに限定 |
| <span class="text-nowrap">`--env-file`</span> | いいえ | なし | 明示的な `.env` パス生成されるファイルに `ENV_FILE_OVERRIDE` | として組み込まれます
| <span class="text-nowrap">`--jobs`</span> | いいえ | `10` | `experiment.run(jobs=N)` | に渡す同時実行数
| <span class="text-nowrap">`--output`</span> | いいえ | `./experiments/experiment.<ext>` | 出力ファイルパス |

**例**

```
/agent-observability-experiment-py-bootstrap --purpose "validate output accuracy"
/agent-observability-experiment-py-bootstrap --purpose "test tool selection on ambiguous queries" --dataset ./data/qa.json
/agent-observability-experiment-py-bootstrap --dataset-name qa_v3 --project-name customer-qa
/agent-observability-experiment-py-bootstrap --task-source mymodule.handlers:respond --evaluator-style remote
/agent-observability-experiment-py-bootstrap --placeholder-task --format ipynb
```

### トレースデータからの評価器の初期生成 {#bootstrap-evaluators-from-trace-data}

`/agent-observability-eval-bootstrap` は、ml_app(またはコンテキスト内にある RCA(根本原因分析)レポート)の本番環境のトレースを分析し、観測された失敗モードを検出する評価器スイートを提案します。以下の4つのアーティファクトのいずれかを出力します。

| モード | フラグ | 出力 |
|------|------|--------|
| SDK コード(デフォルト) | — | [オフライン実験][3] ですぐに使用できる Python `BaseEvaluator` / `LLMJudge` クラス |
| JSON 仕様 | `--data-only` | レビューや手動実装に適した、フレームワークに依存しない評価器仕様 |
| オンラインジャッジ | `--publish` | Datadog に直接公開され、ml_app で有効化される LLM(大規模言語モデル)ジャッジ評価器 |
| データセットの出力 | `--emit-dataset <path>` | 本番環境のトレースからサンプリングされ、`LLMObs.create_dataset(records=...)` 用に整形された `DatasetRecordRaw[]` JSON ファイル評価器のワークフローを完全にスキップし、評価器ではなくデータセットを生成 |

最初の 3 つのモードは評価器を提案するワークフローが同じで、スイートの生成方法だけが異なります。4 番目のモード(`--emit-dataset`)は独立しており、`ml_app` のルートスパンをサンプリングし(`@status:ok` に絞り込み)、レコードごとに `input_data` と `expected_output` を抽出し、文字列値から PII(個人を特定できる情報)を除去して、Datadog にデータセットとして公開し、それを使って実験を実行できる JSON ファイルを書き出します。レコードごとの `tags` は自動的に正規化されるため(単独の文字列は `tag:<value>` としてラップされます)、`Dataset.append()` がレコードを拒否することはありません。`expected_output` フィールドは正解データではなく **本番環境での動作のベースライン** として文書化されており、回帰テスト型のオフライン実験(リファクタリングによって観測される出力は変わるか？)に役立ちます。ラベル付きゴールドセットに昇格される前に。

**例**

```
/agent-observability-eval-bootstrap ml_app=my-chatbot
/agent-observability-eval-bootstrap ml_app=my-chatbot --publish
/agent-observability-eval-bootstrap ml_app=my-chatbot --data-only
/agent-observability-eval-bootstrap ml_app=my-chatbot --emit-dataset ./datasets/my_chatbot_seed.json --trace-limit 25
```

### エンドツーエンドのパイプラインの実行 {#run-the-end-to-end-pipeline}

`/agent-observability-eval-pipeline` は、エージェントの可観測性に関するサブスキルを、本番環境のトレースから評価器、データセット、オフライン実験、分析までを順にたどる、監督と解説付きの単一のワークフローにまとめます。すべてのフェーズは、生成するものの名前を示すバナー、その目的を説明する解説、アクション(サブスキルの呼び出しまたは簡単な実行ステップ)、ユーザーの確認を待つチェックポイントという同じ構成です。既存の評価器やオフライン実験がなく、手順が明確に定まったガイドを求める場合は、ここから始めることをお勧めします。

```
Phase 1: Classify ml_app traces      → agent-observability-session-classify (ml_app mode)
Phase 2: Root cause analysis         → agent-observability-trace-rca
Phase 3: Bootstrap evaluators        → agent-observability-eval-bootstrap
Phase 4: Create + publish dataset    → agent-observability-eval-bootstrap --emit-dataset + LLMObs.create_dataset(records=...)
Phase 5: Generate + run experiment   → agent-observability-experiment-py-bootstrap + python <generated_file>
                                       (with an in-phase review beat between codegen and run)
Phase 6: Analyze experiment          → agent-observability-experiment-analyzer
```

各フェーズには標準の短い名前があり、`--start-at` と `--stop-after` で受け入れられる値と同じです。単一のフェーズを明確に参照する必要がある場合は、これらの名前を使用します(例: スクリプト内、チームメイトとのチャット、サポートチケット内)。

| # | フェーズ名 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">ステージ名</span> | 呼び出すサブスキル | 概要 | 出力アーティファクト |
|---|-------------|----------------------------------------------------------------------------------------|-------------------|---------|-----------------|
| 1 | ml_app トレースの分類 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`classify`</span> | `/agent-observability-session-classify`(ml_app モード) | MCP(Model Context Protocol) `search_llmobs_spans` は `ml_app` の最近のルートスパンをサンプリングします。各スパンは成功 / 部分的成功 / 失敗に分類され、共通するパターンごとにグループ化されます。| 分類の概要 + ユニットごとのブロック |
| 2 | 根本原因分析 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`rca`</span> | `/agent-observability-trace-rca` | MCP `search_llmobs_spans` は、フェーズ 1 で特定された失敗したスパンの完全なトレースを取得します。トレースツリーをたどり、各失敗をルートスパンと失敗モードに対応付けます。| 失敗モードの分類と根本原因を含む RCA レポート |
| 3 | 評価器の初期生成 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`eval-bootstrap`</span> | `/agent-observability-eval-bootstrap` | フェーズ 2 の RCA に基づくローカルでの推論。MCP 呼び出しは行いません。Python の評価器コード(`sdk_code`)またはフレームワークに依存しない JSON 仕様(`data_only`)を出力するか、パブリック API(アプリケーションプログラミングインターフェース)を介してオンラインの LLM ジャッジ評価器を Datadog に直接公開します(`publish`)。| 評価器スイート(`sdk_code` / `data_only` / `publish` モード) |
| 4 | データセットの作成と公開 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`dataset`</span> | `/agent-observability-eval-bootstrap --emit-dataset` + `LLMObs.create_dataset(records=...)` | MCP `search_llmobs_spans` はルートスパンをサンプリングし、`(input_data, expected_output)` ペアを抽出し、PII を除去して、ローカルの JSON ファイルに書き込みます。公開サブステップでは、ddtrace SDK (MCP ではありません) を介して `LLMObs.create_dataset()` を呼び出し、データセットを Datadog にプッシュします。| ローカルの `DatasetRecordRaw[]` JSON + 公開された Datadog データセット (名前、バージョン、URL) |
| 5 | 実験の生成と実行 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`experiment`</span> | `/agent-observability-experiment-py-bootstrap` + `python <generated_file>` (コード生成と実行の間に `run` / `edit` / `stop` のレビューステップがあります) | 処理の大部分はローカルで行われます。このスキルは、アプリ内の LLM 呼び出し箇所 (OpenAI / Anthropic / LangChain / LiteLLM / LlamaIndex / Bedrock / Gemini のデコレータ) を調べ、`task_fn` を実際のエントリーポイントに接続する自己完結型の Python ファイルを生成します。起動時に、接続確認とテレメトリのビーコンとして MCP `list_llmobs_evals` の呼び出しが 1 回行われます。生成されたファイルは実行時に ddtrace SDK を使用します。実行中に MCP 呼び出しは行われません。| 生成された `.py` または `.ipynb` + `experiment.url` | による実験実行
| 6 | 実験の分析 | <span style="display:inline-block; min-width:11ch; white-space:nowrap !important; word-break:keep-all !important; overflow-wrap:normal !important">`analyze`</span> | `/agent-observability-experiment-analyzer` | MCP を多用します。全体のメトリクスには `get_llmobs_experiment_summary`、レコードごとのスコアには `get_llmobs_experiment_metric_values`、個々の行の詳細な調査には `list_llmobs_experiment_events` + `get_llmobs_experiment_event`、セグメント別の内訳には `get_llmobs_experiment_dimension_values` を使用します。調査結果を構造化されたレポートにまとめます。| メトリクスの内訳、セグメント別のパフォーマンス、推奨される次のオフライン実験を含む分析レポート |

フェーズ 4 と 5 のみがマシン上でコードを実行します。残りは読み取り専用であるか、生成されたファイルを `--output-dir` に書き込むだけです。従来の 3 フェーズの評価パイプラインの動作 (分類 → RCA → 評価器のブートストラップのみ) は、`--stop-after eval-bootstrap` を渡すことで維持されます。フェーズ 5 はコード生成と実行の間で一時停止するため、プロバイダーのトークンが消費される前に生成された実験ファイルを確認できます。`run` を入力して実行するか、`edit` を入力して一時停止し調整するか、`stop` を入力して正常に終了します。

**どのフェーズでも開始および終了できます。**パイプラインは、各チェックポイントが表示される前に、各フェーズの主要な出力 (分類サマリー、RCA レポート、評価器スイート、データセット、公開されたデータセット名、実験ファイル、実験実行、分析レポート) を `<output-dir>/state/0N-<name>.{md, json}` に保存します。これは以下を意味します: 

任意のチェックポイントで - **`stop`** を (または最初に `--stop-after <phase>` を) 指定すると、実行が正常に終了し、ディスク上に再開時に利用できるアーティファクトが残ります。
- **`--start-at <phase>`**以前のすべてのフェーズの状態ファイルを読み込み (指定した場合は上書き用フラグを受け付け)、指定されたフェーズに直接進みます。数時間後や数日後に再開することも、以前の処理を再実行せずに「この実験を再分析する」処理に直接進むこともできます。

各フェーズのチェックポイントで使える操作: `continue` で次に進む、`stop` で正常に終了する、`redo` で現在のフェーズを再実行する (必要に応じて調整メモを追加可能)、`back` で 1 フェーズ戻る。その他の入力はすべて調整として扱われます。

**`<ml_app>` のみが必要です。**以下のフラグはすべてオプションです。スキルがそれぞれに対して適切なデフォルト値を選択します。最小限の呼び出しは `/agent-observability-eval-pipeline <ml_app>` です。表の残りの項目は、デフォルト値を上書きしたり、フローの途中から再開したり、特定の出力先を指定したりする場合に使用します。

| オプション| 必須| デフォルト| 説明|
|--------|----------|---------|-------------|
| `<ml_app>` | **はい** | — (必須) | 導入・評価の対象となる、計測機能が組み込まれた LLM アプリケーション|
| `--project-name` | いいえ | `pyproject.toml` / `setup.cfg` / `setup.py` / `package.json` / cwd から導出 | パイプラインがデータセットとオフライン実験を書き込む Datadog プロジェクト。事前チェックで表示され、フェーズ 4 の `LLMObs.enable(project_name=...)` によって必要時に作成される|
| `--timeframe` | いいえ | `now-7d` | フェーズ 1 の分類およびフェーズ 4 のデータセットサンプリングのルックバックウィンドウ |
| `--trace-limit` | いいえ | `20` | フェーズ 4 のサンプリング上限。フェーズ 1 では分類サンプルに内部的に `min(20, --trace-limit)` を使用します |
| `--format` | いいえ | `py` | フェーズ 5 で `agent-observability-experiment-py-bootstrap` に渡す値: `py` (スクリプト) または `ipynb` (Jupyter ノートブック) |
| `--evaluator-style` | いいえ | `function` | フェーズ 3 およびフェーズ 5 に渡す値: `function`、`class`、または `remote` |
| `--data-only` | いいえ | オフ | フェーズ 3 へのパススルー: Python SDK コードの代わりにフレームワークに依存しない JSON 形式の評価器仕様を出力する |
| `--publish` | いいえ | オフ | フェーズ 3 へのパススルー: オンラインの LLM ジャッジ評価器を Datadog に公開する |
| `--stop-after` | いいえ | `analyze` (すべて実行) | 指定されたフェーズの完了後に停止します。指定可能な値: `classify`、`rca`、`eval-bootstrap` *(従来の 3 フェーズの動作と一致)*、`dataset`、`experiment`、`analyze` |
| `--start-at` | いいえ | `classify` (最初から開始) | 以前のフェーズをスキップし、指定されたフェーズから開始します。`--stop-after`と同じ語彙。`<output-dir>/state/` | から以前のフェーズのアーティファクトを自動的に読み込みます
| `--classification-summary` | いいえ | `state/01-classification.md` |  から自動読み込み `--start-at rca` を指定する場合や、それ以降のフェーズから開始する場合に、フェーズ 2 が使用するフェーズ 1 の出力を上書きします |
| `--rca-report` | いいえ | `state/02-rca-report.md` |  から自動読み込み フェーズ 3 が使用するフェーズ 2 の出力を上書きします |
| `--dataset-file` | いいえ | `state/04-published-dataset.json` の `dataset_file` フィールドから自動読み込み | ローカルの `DatasetRecordRaw[]` JSON。再サンプリングせずに再公開する場合に、フェーズ 4 の公開サブステップで使用されます |
| `--dataset-name` | いいえ | `state/04-published-dataset.json` |  から自動読み込み フェーズ 5 で実験に紐付ける公開済みの Datadog データセットの名前 |
| `--experiment-file` | いいえ | `state/05-experiment-run.json` |  から自動読み込み 生成された実験ファイル。ファイルがある場合、フェーズ 5 はコード生成をスキップし、確認ステップ → 実行に直接進みます |
| `--experiment-id` / `--experiment-url` | いいえ | `state/05-experiment-run.json` |  から自動読み込み フェーズ 6 が分析する Datadog 実験 (同時には指定不可) |
| `--app-root` | いいえ | cwd / `pyproject.toml` などから特定 | フェーズ 5 のタスク関数の調査対象をこのディレクトリツリーに制限します |
| `--env-file` | いいえ | なし (自動検出で標準的な場所を走査します) | 資格情報の読み込みに使用する `.env` の明示的なパス。事前チェックで表示されます |
| `--output-dir` | いいえ | `./experiments` | データセットの JSON、公開スクリプト、生成された実験ファイル、および `state/` ディレクトリの書き込み先 |

**例**

```
# Full six-phase walkthrough for a brand new ml_app
/agent-observability-eval-pipeline my-chatbot --project-name my-chatbot

# Organize the dataset and experiment under a specific Datadog project
# (the project is created lazily — no need to pre-create it in the UI)
/agent-observability-eval-pipeline my-chatbot --project-name customer-qa-eval

# Classic three-phase eval-pipeline behavior — preserves backward compatibility
/agent-observability-eval-pipeline my-chatbot --stop-after eval-bootstrap

# Resume from where a previous run stopped
/agent-observability-eval-pipeline my-chatbot --start-at experiment

# Re-analyze a previous experiment run without re-running it
/agent-observability-eval-pipeline my-chatbot --start-at analyze --experiment-id <UUID>

# Run a single phase in isolation
/agent-observability-eval-pipeline my-chatbot --start-at dataset --stop-after dataset
```

> **プロジェクト名** — `--project-name`を省略した場合、スキルがコードベースから自動的に導出し(優先順: `pyproject.toml` → `setup.cfg` → `setup.py` → `package.json` → cwd のベース名)、導出できない場合は `experiment-sdk-default`を使用します。確定した名前は、どのフェーズも実行される前に Precheck の出力に表示されるため、再呼び出しせずに確認したり上書きしたりできます。Datadog プロジェクト自体は、フェーズ 4 でデータセットを公開する際に `LLMObs.enable(project_name=...)`によって遅延作成されるため、UI で事前に作成する必要はありません。

## 一般的なワークフロー{#typical-workflow}

LLM(大規模言語モデル)アプリケーションの評価が初めての場合は、以下のフローが推奨されます。

1. **パイプラインを実行する**: 本番環境のトレースから評価器、シードデータセット、実験、分析までの工程を一通りたどります。
   ```
   /agent-observability-eval-pipeline <ml_app> --project-name <project>
   ```
   従来の評価器のみの出力(データセットや実験なし)で停止するには、`--stop-after eval-bootstrap`を渡します。以前の実行を再開するには、`--start-at <phase>`を渡すと、パイプラインが `<output-dir>/state/`から以前の状態を再読み込みし、そこから処理を続けます。

2. **修正を適用する**フェーズ 2 で作成される RCA(根本原因分析)レポートには、トレースの証拠に基づき、修正前後を示した具体的な修正案が含まれています。レポートをコーディングエージェントに渡すか、レポートに基づいて直接対応し、コードベース内のシステムプロンプト、ツール定義、またはルーティングロジックを修正します。

3. **オフライン実験を実行する**: 生成された評価器をラベル付きデータセットでテストし、本番環境で有効にする前にその品質を検証します。[評価器開発者ガイド][4]を参照します。

4. **オンライン評価器を公開する**: 評価器の検証が完了したら公開します。`/agent-observability-eval-bootstrap`を `--publish`で実行すると、Datadog にオンライン LLM ジャッジ評価器が作成され、本番環境のトレースに対してリアルタイムで自動的に実行されます。コードの変更は不要です:
   ```
   /agent-observability-eval-bootstrap <ml_app> --publish
   ```

5. **監視と反復**アプリの進化に合わせて `/agent-observability-trace-rca`と `/agent-observability-eval-bootstrap`を再実行し、新たな障害モードを検出して評価器スイートを最新の状態に保ちます。

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://claude.ai/code
[2]: /ja/llm_observability/setup/
[3]: /ja/llm_observability/improve/offline_experiments/
[4]: /ja/llm_observability/investigate/evaluations/evaluation_developer_guide
[5]: /ja/cli/
[6]: https://github.com/datadog-labs/agent-skills
[7]: https://github.com/DataDog/llm-observability/tree/main/experiments/notebooks