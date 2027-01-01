---
aliases:
- /ja/llm_observability/monitoring/
description: Agent Observability でアプリケーションをさらに詳しく調べる方法
further_reading:
- link: https://learn.datadoghq.com/courses/llm-obs-investigations
  tag: ラーニングセンター
  text: Agent Observabilityで調査する
title: 調査する
---
## 概要 {#overview}

トレース、クラスター、その他のリソースにわたるデータをクエリ、可視化、関連付け、調査するツールを使用して、本番環境の LLM(大規模言語モデル)アプリケーションを探索、分析します。

トレース、メトリクス、オンライン評価を横断する統合された可視性を活用し、LLM を活用したシステムのパフォーマンスを監視し、問題をデバッグし、品質を評価し、セキュリティを確保します。

### リアルタイムのパフォーマンス監視 {#real-time-performance-monitoring}

組み込みのメトリクスとダッシュボードを使用して、LLM アプリケーションの運用状態を監視します:

{{< img src="llm_observability/index/llm_dashboard_light.png" alt="さまざまなメトリクスと可視化を表示する Agent Observability Operational Insights ダッシュボード。トレースとスパンの総数、成功率、エラー率などを表示する [Overview](概要) セクションと、モデルの使用状況を示すドーナツチャート、呼び出しごとの平均入力トークン数と出力トークン数などを表示する [LLM Calls](LLM 呼び出し) セクションがあります。" style="width:100%">}}

- **リクエスト数とレイテンシ**: モデル、操作、エンドポイントごとの 1 秒あたりのリクエスト数、応答時間、パフォーマンスのボトルネックを追跡します。
- **エラー追跡**: HTTP エラー、モデルのタイムアウト、失敗したリクエストを、詳細なエラー情報とともに監視します。
- **トークン消費量**: プロンプトトークン、キャッシュされたトークン、完了トークン、総使用量を追跡してコストを最適化します。
- **モデルの使用状況の分析**: 呼び出されているモデル、その頻度、パフォーマンス特性を監視します。

すぐに使える [Agent Observability Operational Insights ダッシュボード][6]では、トレースレベルとスパンレベルのメトリクス、エラー率、レイテンシの内訳、トークン消費量の推移、トリガーされたモニターをまとめて確認できます。

### 本番環境のデバッグとトラブルシューティング {#production-debugging-and-troubleshooting}

詳細な実行状況を確認しながら、複雑な LLM ワークフローをデバッグします:

{{< img src="llm_observability/index/llm_trace_light.png" alt="Agent Observability でのトレースの詳細ビュー。各サービス呼び出しを視覚的に示すフレームチャートが表示されています。OpenAI.createResponse が選択され、入力メッセージと出力メッセージを含む詳細なスパンビューが表示されています。" style="width:100%">}}

- **エンドツーエンドのトレース分析**: ユーザー入力からモデル呼び出し、ツール呼び出し、応答生成に至るリクエストフロー全体を可視化します。
- **スパンレベルのデバッグ**: 前処理ステップ、モデル呼び出し、後処理ロジックなど、チェーン内の個々の操作を調査します。
- **エラーの根本原因の特定**: 詳細なエラー情報とタイミング情報を使用し、複数ステップのチェーン、ワークフロー、エージェント型の操作における障害箇所を特定します。
- **パフォーマンスのボトルネックの特定**: 処理が遅い操作を見つけ、ワークフローの各コンポーネントのレイテンシの内訳に基づいて最適化します。

### 品質と安全性の評価 {#quality-and-safety-evaluations}

{{< img src="llm_observability/index/llm_example_eval_light.png" alt="Agent Observability の [Evaluations](評価) タブにあるスパンの詳細ビュー。ハルシネーション評価が表示され、[Confirmed Contradiction](確認された矛盾) というステータス、フラグが付けられた出力、コンテキストからの引用、フラグが付けられた理由の説明を確認できます。" style="width:100%">}}

オンライン評価を使用して、LLM エージェントやアプリケーションが品質基準を満たせるようにします。Datadog がホストおよび管理する評価器、カスタム評価の取り込み、安全性の監視機能について詳しくは、[評価のドキュメント][5]を参照します。

### LLM アプリケーションのトレースとスパンのクエリ {#query-your-llm-applications-traces-and-spans}

{{< img src="llm_observability/index/llm_query_example_light.png" alt="shopist-chat-v2 アプリケーションの Agent Observability トレースビュー。ユーザーがクエリ `\"purchase\" -\"discount\" @trace.total_tokens:>=20` を入力し、一致するトレースが表示されています。" style="width:100%">}}

Agent Observability のクエリインターフェースを使用して、LLM アプリケーションが生成したトレースとスパンを検索、フィルタリング、分析する方法を学びます。[クエリのドキュメント][1]では、次の方法を説明します:

- 検索バーを使用して、モデル、ユーザー、エラー状態などの属性でトレースとスパンをフィルタリングします。
- 高度なフィルターを適用して、特定の LLM 操作や期間に絞り込みます。
- トレースの詳細を可視化して調査し、LLM ワークフローのトラブルシューティングと最適化を行います。

これにより、問題をすばやく特定し、パフォーマンスを監視し、本番環境での LLM アプリケーションの動作を把握できます。

スパンが到着する様子を確認するには、[ライブモード][9]を使用します。サンプリングとインデックス作成が行われる前に、過去 15 分間に受信したスパンを表示します。ライブモードには、Python ddtrace SDK (`ddtrace` 4.11.0 以降)が必要です。


### APM(アプリケーションパフォーマンス監視)と Agent Observability の関連付け {#correlate-apm-and-agent-observability}

{{< img src="llm_observability/index/llm_apm_example_light.png" alt="フレームチャートが表示された Datadog APM のトレース。選択したスパンの [Overview](概要) タブには、Agent Observability セクション、Agent Observability でそのスパンを表示するリンク、入力テキストと出力テキストが表示されます。" style="width:100%">}}

Datadog APM でインスツルメントされたアプリケーションでは、SDK を使用して [APM と Agent Observability を関連付ける][2]ことができます。APM と Agent Observability を関連付けることで、アプリケーションの問題から LLM 固有の根本原因まで、エンドツーエンドで可視化し、詳しく分析できます。

### パターン {#patterns}

{{< img src="llm_observability/Patterns.png" alt="階層的なトピックとスコア、件数を表示する [Patterns](パターン) ページ。3 つの KPI(重要業績評価指標)も表示され、クラスター化されたインタラクションの数、特定されたトピックの数、クラスター化されたインタラクションの割合(%)が示されます。" style="width:100%">}}

[Patterns][3]は、LLM アプリケーションの本番トラフィックを階層的なトピックに自動的にクラスター化し、ユーザーの要求の把握、評価データセットの網羅性の不足の特定、障害モードの診断に役立ちます。

### エージェント型システムの監視 {#monitor-your-agentic-sytems}

Datadog の [Agent Monitoring][4] を使用して、複数のツールや推論チェーンを使うエージェント型 LLM アプリケーションを監視する方法を学びます。この機能を使うと、エージェントのアクション、ツールの使用状況、推論ステップを追跡し、複雑な LLM ワークフローを可視化して、エージェント型システムを効果的にトラブルシューティング、最適化できます。詳しくは、[Agent Monitoring のドキュメント][4]を参照します。

### Prompt Management {#prompt-management}

[Prompt Management][7] は、LLM アプリケーションで使用するプロンプトの一元管理レジストリを提供します。Datadog、Python SDK、または API を使用してプロンプトを作成してバージョン管理し、実行時に SDK で取得します。これにより、プロンプトの反復作業とアプリケーションのデプロイサイクルが切り離されます。詳細については、[Prompt Managementのドキュメント][7]を参照してください。

### Prompt Experimentation {#prompt-experimentation}

[Prompt Experimentation][8] は、管理対象のプロンプトのバージョンを A/B(AB テスト)で比較し、Datadog が性能の低下を検出すると一時停止する Guarded Rollouts を使用して、バージョンを段階的にデプロイします。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/llm_observability/investigate/querying
[2]: /ja/llm_observability/instrument/agent_observability_and_apm
[3]: /ja/llm_observability/investigate/patterns/
[4]: /ja/llm_observability/guide/agent_monitoring
[5]: /ja/llm_observability/investigate/evaluations/
[6]: https://app.datadoghq.com/dash/integration/llm_operational_insights?fromUser=false&refresh_mode=sliding&from_ts=1758905575629&to_ts=1758909175629&live=true
[7]: /ja/llm_observability/configure/prompt_management
[8]: /ja/llm_observability/improve/online_experiments/prompt_experimentation/
[9]: /ja/llm_observability/investigate/querying/#live-mode