---
description: Datadog MCP Server を使用して、AI エージェントを CI Visibility、Test Optimization、および
  Deployment Gates のデータに接続します。
further_reading:
- link: mcp_server/setup
  tag: ドキュメント
  text: Datadog MCP Server のセットアップ
- link: continuous_integration/
  tag: ドキュメント
  text: CI Visibility
- link: tests/
  tag: ドキュメント
  text: Test Optimization
- link: deployment_gates/
  tag: ドキュメント
  text: Deployment Gates
- link: https://www.datadoghq.com/blog/datadog-remote-mcp-server/
  tag: ブログ
  text: Datadog MCP Server を使用して、AI エージェントを Datadog のツールとコンテキストに接続します
- link: https://www.datadoghq.com/blog/engineering/measuring-agent-experience/
  tag: ブログ
  text: CI/CD ツールが AI エージェントに対応できる状態かどうかを評価した方法
title: Software Delivery MCP ツールを使い始める
---
## 概要 {#overview}

[Datadog MCP Server][1] を使用すると、AI エージェントは [Model Context Protocol (MCP)][2] を通じてソフトウェアデリバリーデータにアクセスできるようになります。`software-delivery` ツールセットは、Cursor、Claude Code、OpenAI Codex などの AI 搭載クライアントから直接、[CI Visibility][3]、[Test Optimization][4]、[Code Coverage][8]、[DORA metrics][9]、および [Deployment Gates][10] とやり取りするためのツールを提供します。

## ユースケース {#use-cases}

Software Delivery MCP ツールは、以下の AI 支援ワークフローを実現します。

- **パイプライン障害のデバッグ**: AI エージェントに最近のパイプライン障害を検索させ、エラーログを分析し、修正案を提示させます。
- **不安定なテストの特定**: リポジトリ内の不安定なテストを検索し、優先的に修正すべきテストについての提案を取得します。
- **CI パフォーマンスの分析**: パイプラインの実行時間、失敗率、および経時的な傾向に関する集計統計を取得します。
- **テスト失敗のトリアージ**: どのテストが失敗しているか、その担当者、および過去の傾向を把握します。
- **コードカバレッジのレビュー**: パッチカバレッジやサービスまたはコード所有者ごとの内訳を含む、ブランチまたはコミットのカバレッジサマリーを取得します。
- **DORA メトリクスの測定**: サービスまたはチームごとに、デプロイ頻度、変更のリードタイム、変更失敗率、および復旧時間を照会します。
- **Test Optimization の設定の確認**: Test Impact Analysis、Early Flake Detection、Auto Test Retries など、サービスで有効になっている Test Optimization の機能を確認します。
- **失敗した CI ジョブの再試行**: エージェントセッションを離れることなく、失敗した GitHub Actions または GitLab ジョブの再試行をキューに入れます。
- **PR の健全性の確認**: プルリクエストの CI 失敗、コードカバレッジ、品質またはセキュリティ違反の統合ビューを取得します。
- **Deployment Gates の失敗の調査**: どのルールがゲートの失敗を引き起こしたか、またその失敗がデプロイをブロックしたかどうかを確認します。
- **Deployment Gates の構成の確認**: サービスと環境に適用されるゲートとルールを確認します。

## 利用可能なツール{#available-tools}

`software-delivery`ツールセットには、以下のツールが含まれています。

`search_datadog_ci_pipeline_events`
: フィルタを使用して CI パイプラインイベントを検索し、失敗、所要時間、ステータスに関する詳細を取得します。

`aggregate_datadog_ci_pipeline_events`
: CI パイプラインイベントを集計し、平均所要時間、失敗回数、パーセンタイル分析などの統計情報を取得します。

`get_datadog_flaky_tests`
: 失敗率、カテゴリ、担当者、CI への影響などのトリアージ情報を確認し、不安定なテストを特定します。

`update_datadog_flaky_test_states`
: 1 つ以上の不安定なテストの状態を `quarantined` (失敗を抑制)、`disabled` (テストをスキップ)、`fixed` (解決済みとしてマーク)、または `active` (復元) に設定します。これは `TestOptimizationWrite` 権限と明示的なユーザー承認を必要とする書き込み操作です。すべての状態変更は元に戻すことができます。

`aggregate_datadog_test_events`
: テストイベントを集計して、信頼性とパフォーマンスの傾向を分析します。

`search_datadog_test_events`
: フィルタを使用してテストイベントを検索し、その詳細を取得します。

`get_datadog_code_coverage_branch_summary`
: リポジトリブランチの集計されたコードカバレッジサマリーメトリクス（合計カバレッジ、パッチカバレッジ、サービス／コードオーナー別の内訳を含む）を取得します。

`get_datadog_code_coverage_commit_summary`
: リポジトリのコミットに対するコードカバレッジの集計サマリーメトリクス（合計カバレッジ、パッチカバレッジ、サービス／コードオーナー別の内訳を含む）を取得します。

`get_datadog_test_optimization_settings`
: Test Impact Analysis (ITR)、Early Flake Detection (EFD)、Auto Test Retries (ATR)、Failed Test Replay、Code Coverage collection、PR Comments など、サービスで有効になっている Test Optimization の機能を確認します。

`get_datadog_flaky_tests_management_policies`
: 自動隔離期間、ブランチルール、失敗率のしきい値、無効化ポリシー、再試行設定など、リポジトリに構成されている Flaky Tests Management のポリシーを取得します。

`search_dora_deployments`
: フィルターを使用して DORA デプロイイベントを検索するか、ID を指定して単一のデプロイの詳細を取得します。集計された傾向 (デプロイ頻度、変更のリードタイム、失敗率) については、代わりに `aggregate_dora_deployments` を使用します。

`aggregate_dora_deployments`
: デプロイ頻度、変更のリードタイム、変更失敗率、復旧時間の DORA メトリクスを、スカラー値または時系列として集計します。DORA の完全なサマリーを取得するには、このツールをメトリクスごとに 1 回ずつ、合計 4 回並列で呼び出します。

`retry_datadog_ci_job`
: GitHub Actions または GitLab で失敗した CI ジョブの再試行をキューに入れます。CI の状態を変更する書き込み操作であり、`CiVisibilityWrite` 権限が必要です。サーバー側の制限により、再試行は 7 日間でジョブごとに 2 回までとなっています。他の CI プロバイダーの場合は、プロバイダーの UI を使用して再実行します。

`search_datadog_deployment_gates`
: サービスまたは環境別に構成済みの Deployment Gates を検索します。評価結果ではなく、ゲート構成を返します。

`get_datadog_deployment_gate`
: ゲート ID を指定して、ルールや設定を含む構成済みの Deployment Gates を 1 つ取得します。

`search_datadog_deployment_gate_evaluations`
: サービス、環境、またはステータス (`in_progress`、`pass`、または `fail`) で Deployment Gates の評価を検索します。デフォルトでは過去 24 時間を検索し、最大 30 日まで指定可能です。

`get_datadog_deployment_gate_evaluation`
: 各ルールの結果を含む Deployment Gates の評価を取得します。ゲートが失敗した理由を説明するためにこれを使用します。

`search_datadog_deployment_gate_rule_evaluations`
: Deployment Gates の評価全体で個々のルールの結果を検索します。結果には、トリガーされたモニターや Watchdog のインサイトなどの失敗の根拠が含まれます。サービスで最も頻繁に失敗するルールを見つけるためにこれを使用します。

Deployment Gates のツールは読み取り専用であり、`DeploymentGatesRead` 権限が必要です。ドライラン中のゲートとルールは評価されますが、デプロイはブロックしません。そのため、`fail` ステータスでも `dry_run: true` であれば、デプロイは続行されたことを意味します。

## プロンプトの例 {#example-prompts}

接続が完了したら、次のようなプロンプトを試してみてください。

- 私のコミット `58b1488` のすべてのパイプラインを表示してください。
- 私のブランチで `integration-test` ジョブが失敗している原因は何ですか。
- チェックアウトサービスのアクティブな不安定なテストを、失敗率順に検索してください。
- 過去 2 週間で失敗したパイプラインはいくつありますか。
- パイプライン名でグループ化したパイプライン実行時間の 95 パーセンタイルを表示してください。
- `main` ブランチの `github.com/my-org/my-repo` におけるコードカバレッジはどのくらいですか。
- コミット `abc123abc123abc123abc123abc123abc123abcd` のカバレッジメトリクスを表示してください。
- 過去 30 日間の `checkout` サービスのデプロイ頻度と変更失敗率はどのくらいですか。
- `auth-service` で有効になっている Test Optimization の機能はどれですか。
- `checkout-service` リポジトリ内のアクティブな不安定なテストをすべて隔離します。
- 前回のデプロイで、`prod` の `checkout` の Deployment Gate が失敗したのはなぜですか？
- `prod` の `checkout` サービスに適用される Deployment Gate ルールのうち、ドライラン中のものはどれですか？
- 過去 7 日間で、`payments` サービスの Deployment Gate ルールのうち、最も頻繁に失敗したものはどれですか？

## セットアップ {#setup}

Software Delivery ツールを使用するには、`software-delivery` ツールセットを有効にして Datadog MCP Server に接続します。[Datadog サイト][5]のエンドポイント URL に `toolsets` クエリパラメータを追加します:

```text
https://mcp.{{< region-param key="dd_site" >}}/v1/mcp?toolsets=core,software-delivery
```

Cursor、Claude Code、VS Code、その他の AI クライアントの設定を含む詳しいセットアップ手順については、[Datadog MCP Server のセットアップ][1]を参照してください。

## エージェントスキル {#agent-skills}

エージェントスキルは、一般的なSoftware Deliveryワークフローを自動化するAIコーディングエージェント向けの事前構築済み命令セットです。`dd-software-delivery`スキルセットは、[Datadog agent-skills][6]リポジトリで利用可能です。これは、ライブの CI および Test Optimization データを使用して、不安定なテストのトリアージと失敗した PR パイプラインのブロック解除を行うための 2 つのスキルを提供します。

`software-delivery`MCPツールセットを接続すると、プロンプトがスキルの目的に合致したときに、AIアシスタントが自動的にスキルを読み込みます。例えば、「TestCheckoutServiceIntegration keeps failing in CI — investigate it」と入力すると、インストール不要で `/triage-flaky-test` が読み込まれます。

スラッシュコマンドでスキルを明示的に呼び出すには、スキルをローカルにインストールします:

###  インストール {#install}

```shell
npx skills add datadog-labs/agent-skills \
  --skill unblock-pr \
  --skill triage-flaky-test \
  --full-depth -y
```

スラッシュコマンドを表示するには、インストール後に Claude Code を再起動します。

各スキルは、接続されている場合は自動的に Datadog MCP Server を使用し、そうでない場合は [pup][7] CLI に切り替えます。pup をフォールバックとして使用するには、pup をインストールして認証します:

```shell
brew install datadog-labs/pack/pup
pup auth login
```

###  利用可能なスキル {#available-skills}

|  スキル |  呼び出しコマンド |  機能 |
|-------|-------------|-------------|
|  不安定なテストのトリアージ | `/triage-flaky-test` |  特定の不安定なテストの履歴、失敗パターン、AIによる分類を取得し、修正、隔離、またはエスカレーションを推奨します |
| PR のブロック解除 | `/unblock-pr` | PR の各 CI の失敗を不安定なテスト、インフラ、または回帰不具合に分類し、コードカバレッジと品質またはセキュリティに関する違反を示して、対象を絞った対応を提案します |

###  不安定なテストのトリアージ {#triage-flaky-test}

`/triage-flaky-test` 特定の不安定なテストを調査します。過去30日間の失敗履歴を取得し、主なエラーメッセージとスタックトレースを抽出し、そのテストが影響を与えたパイプラインの数をチェックします。不安定なテストの分類とスタックトレースに基づいて具体的な修正案を提示するか、根本原因が不明な場合は隔離を推奨します。修正、隔離、または担当チームへのエスカレーションの推奨事項を含む、構造化されたトリアージ概要を作成します。

スキルが隔離を推奨する場合、提案されたアクションを提示し、書き込みを行う前にユーザーの明示的な承認を求めます。すべての状態変更は元に戻すことができます。

```
/triage-flaky-test TestCheckoutServiceIntegration
/triage-flaky-test TestCheckoutServiceIntegration github.com/my-org/my-service
```

###  PRのブロック解除 {#unblock-pr}

`/unblock-pr` は、失敗したPR CIパイプラインを調査します。失敗したジョブごとに、その失敗がデフォルトブランチや他のブランチですでに発生していたかどうかを確認します。このスキルは、失敗を**flaky**（不安定）、**infra**（インフラ）、または**regression**（回帰）に分類します。並行して、PRインサイトからブランチのコードカバレッジと、コード品質またはセキュリティに関する違反を取得します。ジョブごとの分類、根拠、推奨される対応、およびカバレッジと違反をまとめた [PR Health](PR ヘルス) セクションを含むトリアージ概要を作成します。

不安定なテストによる失敗については、このスキルは詳細な調査のために `triage-flaky-test` を使用します。GitHub Actions または GitLab での一時的なインフラ障害については、`retry_datadog_ci_job` (MCP) または `gh run rerun` (pup フォールバック、GitHub Actions のみ) を使用して失敗したジョブを再試行し、その他の CI プロバイダーについては、そのプロバイダーの UI へのリンクを提供します。回帰不具合については、コードの変更を調査するように促します。

**注**: [PR Health] セクションのコード品質およびセキュリティに関する違反データには MCP ツールセットが必要であり、pup モードでは利用できません。

```
/unblock-pr
/unblock-pr feat/add-retry-logic
```

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/mcp_server/setup/
[2]: https://modelcontextprotocol.io/
[3]: /ja/continuous_integration/
[4]: /ja/tests/
[5]: /ja/getting_started/site/
[6]: https://github.com/datadog-labs/agent-skills
[7]: https://github.com/DataDog/pup
[8]: /ja/code_coverage/
[9]: /ja/delivery_performance/dora_metrics/
[10]: /ja/deployment_gates/