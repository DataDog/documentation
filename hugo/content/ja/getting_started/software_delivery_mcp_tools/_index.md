---
description: Datadog MCP Server を使用して、AI エージェントを CI Visibility、Test Optimization、およびデプロイメントゲートデータに接続します。
further_reading:
- link: mcp_server/setup
  tag: ドキュメント
  text: Datadog MCP Server の設定
- link: continuous_integration/
  tag: ドキュメント
  text: CI Visibility
- link: tests/
  tag: ドキュメント
  text: Test Optimization
- link: deployment_gates/
  tag: ドキュメント
  text: デプロイメントゲート
- link: https://www.datadoghq.com/blog/datadog-remote-mcp-server/
  tag: ブログ
  text: Datadog MCP Server を使用して、AI エージェントを Datadog ツールとコンテキストに接続する
title: Software Delivery MCP ツールの概要
---
## 概要 {#overview}

[Datadog MCP Server][1] は、AI エージェントが [MCP (Model Context Protocol)][2] を介して Software Delivery データにアクセスできるようにします。`software-delivery` ツールセットは、[CI Visibility][3]、[Test Optimization][4]、[Code Coverage][8]、[DORA metrics][9]、および [Deployment Gates][10] と連携するためのツールを提供します。Cursor、Claude Code、OpenAI Codex などの AI 搭載クライアントから直接ツールを使用してください。

## ユースケース {#use-cases}

Software Delivery MCP ツールは、以下の AI 支援ワークフローを実現します。

- **パイプラインエラーのデバッグ**: AI エージェントに最近のパイプラインのエラーを検出し、エラーログを分析して、修正案を提示するよう指示します。
- **不安定なテストの特定**: リポジトリ内の不安定なテストをクエリし、優先的に修正すべきテストに関する推奨事項を取得します。
- **CI パフォーマンスの分析**: パイプラインの期間、失敗率、および経時的な傾向に関する集計統計を取得します。
- **CI/CD の最適化**: リポジトリの検査と CI およびテストデータを組み合わせて、改善の優先順位付け、変更の検証、およびその影響の測定を行います。
- **テスト失敗のトリアージ**: 失敗しているテストとその所有者、および履歴パターンを把握します。
- **コードカバレッジのレビュー**: ブランチやコミットのカバレッジ概要を取得します (パッチカバレッジや、サービスまたはコード所有者ごとの内訳を含みます)。
- **DORA メトリクスの測定**: サービスまたはチームごとに、デプロイ頻度、変更のリードタイム、変更失敗率、および復旧時間をクエリします。
- **Test Optimization 設定の確認**: Test Impact Analysis、不安定さの早期検出、テストの自動再試行など、サービスに対して有効な Test Optimization 機能を確認します。
- **失敗した CI ジョブの再試行**: エージェントセッションを離れることなく、失敗した GitHub Actions または GitLab ジョブの再試行をキューに入れます。
- **PR の健全性の確認**: プルリクエストの CI の失敗、コードカバレッジ、品質またはセキュリティ違反をまとめて確認します。
- **デプロイメントゲートの失敗の調査**: ゲートの失敗の原因となったルールと、失敗によってデプロイメントがブロックされたかどうかを確認します。
- **デプロイメントゲート設定のレビュー**: サービスと環境に適用されているゲートとルールを表示します。

## 利用可能なツール{#available-tools}

`software-delivery` ツールセットには、以下のツールが含まれています。

`search_datadog_ci_pipeline_events`
: フィルターを使用して CI パイプラインイベントを検索し、失敗、期間、ステータスに関する詳細を取得します。

`aggregate_datadog_ci_pipeline_events`
: 平均期間、失敗数、パーセンタイル分析などの統計を求めるために CI パイプラインイベントを集計します。

`get_datadog_flaky_tests`
: 失敗率、カテゴリー、所有者、CI の影響などのトリアージ詳細を含め、不安定なテストを検出します。

`update_datadog_flaky_test_states`
: 1 つ以上の不安定なテストの状態を `quarantined` (失敗を抑制)、`disabled` (テストをスキップ)、`fixed` (解決済みとしてマーク)、または `active` (復元) に設定します。これは `TestOptimizationWrite` 権限と明示的なユーザーの承認を必要とする書き込み操作です。すべての状態変更は元に戻すことができます。

`aggregate_datadog_test_events`
: テストイベントを集計して、信頼性とパフォーマンスの傾向を分析します。

`search_datadog_test_events`
: フィルターを使用してテストイベントを検索し、その詳細を取得します。

`get_datadog_code_coverage_branch_summary`
: リポジトリブランチについて集約したコードカバレッジ要約メトリクスを取得します。それには、総カバレッジ、パッチカバレッジ、サービス/コード所有者の内訳が含まれます。

`get_datadog_code_coverage_commit_summary`
: リポジトリコミットについて集約したコードカバレッジ要約メトリクスを取得します。それには、総カバレッジ、パッチカバレッジ、サービス/コード所有者の内訳が含まれます。

`get_datadog_test_optimization_settings`
: サービスに対してどの Test Optimization 機能が有効になっているかを取得します。機能には、Test Impact Analysis (ITR)、Early Flake Detection (EFD)、Auto Test Retries (ATR)、Failed Test Replay、Code Coverage 収集、および PR コメントが含まれます。

`update_datadog_test_optimization_settings`
: 既存のリポジトリ、サービス、および環境の Test Optimization 設定を更新します。Test Impact Analysis、Early Flake Detection、Auto Test Retries、Failed Test Replay、および Code Coverage の設定を有効化、無効化、または継承された設定に復元します。この書き込み操作には、`TestOptimizationRead` と `TestOptimizationSettingsWrite` の両方の権限と、明示的なユーザー承認が必要です。更新する前に現在の設定を読み取ってください。Test Impact Analysis または Early Flake Detection を有効にすると、両方の機能に対してリポジトリ全体のデフォルトブランチ除外設定が初期化される場合があります。

`get_datadog_flaky_tests_management_policies`
: リポジトリに設定された不安定なテストの管理ポリシーを取得します。これには、自動隔離ウィンドウ、ブランチルール、失敗率のしきい値、無効化ポリシー、および再試行設定が含まれます。

`search_dora_deployments`
: フィルターを使用して DORA デプロイイベントを検索するか、ID を指定して単一のデプロイの詳細を取得します。集約された傾向 (デプロイ頻度、変更リードタイム、失敗率) を取得するには、代わりに `aggregate_dora_deployments` を使用してください。

`aggregate_dora_deployments`
: DORA メトリクス (デプロイ頻度、変更リードタイム、変更失敗率、修復時間) をスカラー値または時系列として集計します。DORA の完全なサマリーを取得するには、このツールをメトリクスごとに 1 回ずつ、合計 4 回同時に呼び出してください。

`retry_datadog_ci_job`
: GitHub Actions または GitLab 上の失敗した CI ジョブの再試行をキューに入れます。CI の状態を変更する書き込み操作であり、`CiVisibilityWrite` 権限が必要です。サーバー側の制限により、再試行はジョブあたり 7 日間で 2 回までに制限されています。他の CI プロバイダーの場合は、プロバイダーの UI を使用して再実行してください。

`search_datadog_deployment_gates`
: 設定されているデプロイメントゲートをサービスまたは環境別に検索します。評価結果ではなく、ゲート構成を返します。

`get_datadog_deployment_gate`
: ゲート ID を指定して、1 つの構成済みのデプロイメントゲートを取得します (ルールや設定を含む)。

`search_datadog_deployment_gate_evaluations`
: サービス、環境、またはステータス (`in_progress`、`pass`、または `fail`) 別にデプロイメントゲートの評価を検索します。デフォルトでは過去 24 時間を検索し、最大 30 日前まで検索可能です。

`get_datadog_deployment_gate_evaluation`
: 各ルールの結果を含む、デプロイメントゲート評価を取得します。これは、ゲートが失敗した理由を説明するために使用します。

`search_datadog_deployment_gate_rule_evaluations`
: デプロイメントゲート評価全体で個々のルール結果を検索します。結果には、モニターのトリガーや Watchdog のインサイトなど、失敗の証拠が含まれます。サービスで最も頻繁に失敗するルールを見つけるためにこれを使用します。

デプロイメントゲートツールは読み取り専用であり、`DeploymentGatesRead` 権限が必要です。ドライランでのゲートとルールは評価されますが、デプロイをブロックしないため、`fail` ステータスに `dry_run: true` が付加されている場合、デプロイが続行されたことを意味します。

## プロンプト例{#example-prompts}

接続したら、次のようなプロンプトを試してみてください。

- コミット `58b1488` のすべての pipeline を表示してください。
- このブランチで `integration-test` ジョブが失敗している原因は何ですか？
- チェックアウトサービスでアクティブな不安定なテストを検出して、失敗率で並べ替えてください。
- 過去 2 週間で失敗したパイプラインは何件ありましたか。
- pipeline 名でグループ化した pipeline の実行時間の 95 パーセンタイルを表示してください。
- ブランチ `main` の `github.com/my-org/my-repo` におけるコードカバレッジはどのくらいですか？
- コミット `abc123abc123abc123abc123abc123abc123abcd` のカバレッジメトリクスを表示してください。
- 過去 30 日間における `checkout` サービスのデプロイ頻度と変更失敗率を教えてください。
- `auth-service` に対して有効になっている Test Optimization 機能を教えてください。
- このリポジトリの CI/CD を評価し、Datadog のデータを使用して改善を推奨してください。
- `checkout` サービスに対して Auto Test Retries を有効にするための提案された設定変更を表示してください。
- リポジトリ `checkout-service` のすべてのアクティブな不安定テストを隔離してください。
- 前回のデプロイメントで、`prod` で `checkout` のデプロイメントゲートが失敗した理由を教えてください。
- `prod` の `checkout` サービスのデプロイメントゲートルールのうち、ドライランで使用されたものはどれですか？
- 過去 7 日間に `payments` サービスでの失敗頻度が最も高かったデプロイメントゲートルールはどれですか？

## セットアップ {#setup}

Software Delivery ツールを使用するには、`software-delivery` ツールセットを有効にして Datadog MCP Server に接続します。[Datadog サイト][5]のエンドポイント URL に `toolsets` クエリパラメーターを追加します。

```text
https://mcp.{{< region-param key="dd_site" >}}/v1/mcp?toolsets=core,software-delivery
```

Cursor、Claude Code、VS Code、その他の AI クライアントのクライアント構成を含む完全なセットアップ手順については、「[Datadog MCP Server を設定する][1]」を参照してください。

## Agent skills {#agent-skills}

Agent skills は、リアルタイムの CI および Test Optimization データを使用して一般的な Software Delivery ワークフローをガイドする、AI コーディング agent 向けの事前構築済みの指示セットです。これらは、CI/CD の評価、不安定なテストの調査、失敗している PR pipeline のブロック解除に役立ちます。

`software-delivery` MCPツールセットを接続すると、入力したプロンプトとスキルの目的が一致した場合に、AI アシスタントが自動的にそのスキルを読み込みます。たとえば、「TestCheckoutServiceIntegration が CI で失敗し続けているので、調査してください」と入力すると、ローカルへのインストールなしで flaky-test triage スキルが読み込まれます。

`/triage-flaky-test` および `/unblock-pr` をスラッシュコマンドで明示的に呼び出すには、[agent-skills リポジトリ][6] から `dd-software-delivery` スキルセットをインストールしてください。

### インストール{#install}

```shell
npx skills add datadog-labs/agent-skills \
  --skill unblock-pr \
  --skill triage-flaky-test \
  --full-depth -y
```

インストール後、スラッシュコマンドが表示されるように Claude Code を再起動します。

これらのローカルにインストールされたスキルは、接続されている場合は Datadog MCP サーバーを使用し、そうでない場合は [pup][7] CLI にフォールバックします。CLI フォールバックを使用するには、次のように pup をインストールして認証してください。

```shell
brew install datadog-labs/pack/pup
pup auth login
```

### 利用可能なスキル{#available-skills}

| スキル | 最初の入力例 | 機能 |
|-------|-------------|-------------|
| CI/CD の最適化 | 「このリポジトリの CI/CD を評価する」 | リポジトリの検査と CI およびテストデータを組み合わせて、変更の優先順位付け、検証、および影響の測定を行います |
| 不安定なテストのトリアージ | `/triage-flaky-test` | 特定の不安定なテストの履歴、失敗パターン、AI カテゴリーを取得し、修正、隔離、またはエスカレーションを提案します。|
| PR のブロック解除 | `/unblock-pr` | PR での CI の失敗をそれぞれ flaky (不安定)、infra (インフラ)、または regression (リグレッション) として分類し、コードカバレッジおよび品質やセキュリティの違反を明らかにし、具体的なアクションを提案します。|

### CI/CD の最適化 {#optimize-cicd}

`optimize-cicd` スキルは、`software-delivery` MCP ツールセットを通じて利用可能です。これは、リポジトリの検査と Datadog データを組み合わせて CI/CD を評価し、改善の優先順位を付け、選択された変更の検証と測定をガイドします。設定が不完全なリポジトリを含め、すでに Software Delivery を使用しているリポジトリに対して使用してください。

このスキルは変更案と検証ステップを提案し、ユーザーが承認した変更を適用します。また、統合の確認や既存の変更の測定など、1つのステージを処理することも可能です。

```text
Assess this repository's CI/CD and prioritize improvements using Datadog data.
Check whether Test Impact Analysis is configured and working for this repository.
Compare CI duration and reliability before and after the changes on this branch.
```

### 不安定なテストのトリアージ {#triage-flaky-test}

`/triage-flaky-test` は、特定の不安定なテストを調査します。過去 30 日間の失敗履歴を取得し、主要なエラーメッセージとスタックトレースを抽出して、そのテストが影響を与えたパイプラインの数を確認します。不安定カテゴリーとスタックトレースに基づいて具体的な修正を提案するか、根本原因が不明な場合は隔離を推奨します。修正、隔離、または所有チームへのエスカレーションの推奨を含む、体系的なトリアージ概要を作成します。

スキルが隔離を推奨する場合は、アクションを提案し、作成前にユーザーに明示的な承認を求めます。すべての状態変更は元に戻すことができます。

```
/triage-flaky-test TestCheckoutServiceIntegration
/triage-flaky-test TestCheckoutServiceIntegration github.com/my-org/my-service
```

### プルリクエストのブロックを解除する {#unblock-pr}

`/unblock-pr` は、失敗した PR CI パイプラインを調査します。失敗した各ジョブについて、その失敗がデフォルトブランチや他のブランチですでに発生していたかどうかを確認します。スキルは、失敗を **flaky**、**infra**、または **regression** に分類します。並行して、PR インサイトから、ブランチのコードカバレッジとコード品質やセキュリティに関する違反を取得します。ジョブごとの分類、証拠、推奨されるアクション、およびカバレッジと違反の要約を示す [PR Health] (PR の健全性) セクションを含む、トリアージの概要を作成します。

不安定な失敗の場合は、スキルはより詳細な調査のために `triage-flaky-test` を組み込みます。GitHub Actions または GitLab での一時的なインフラストラクチャー障害に対しては、MCP 経由で `retry_datadog_ci_job` を使用して失敗したジョブを再試行します。pup フォールバックは、GitHub Actions に対して `gh run rerun` を使用します。その他の CI プロバイダーについては、このスキルはプロバイダーの UI へのリンクを提供します。リグレッションの場合は、ユーザーにコードの変更を調査するよう求めるメッセージを表示します。

**注**: [PR Health] セクションのコード品質およびセキュリティの違反データには MCP ツールセットが必要であり、pup モードでは使用できません。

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