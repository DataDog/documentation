---
aliases:
- /ja/llm_observability/improve/experiments/
- /ja/llm_observability/experiments_preview
- /ja/llm_observability/experiments/
description: Agent Observability Offline Experiments 機能の概要。
further_reading:
- link: /llm_observability/guide/offline_experiments
  tag: ドキュメント
  text: Agent Observability Offline Experiments のセットアップと使用方法
- link: https://www.datadoghq.com/blog/llm-experiments/
  tag: ブログ
  text: Datadog で LLM(大規模言語モデル) 実験を作成および監視する
- link: https://www.datadoghq.com/blog/llm-otel-semantic-convention
  tag: ブログ
  text: Datadog LLM Observability は、OpenTelemetry GenAI Semantic Conventions をネイティブでサポートしています
- link: https://www.datadoghq.com/blog/manage-ai-cost-and-performance-with-datadog/
  tag: ブログ
  text: 'AI(人工知能) の ROI(投資利益率) を高める: Datadog がコスト、パフォーマンス、インフラストラクチャを関連付け、責任ある規模拡大を可能にする方法'
- link: https://www.datadoghq.com/blog/llm-observability-at-datadog-nlq
  tag: ブログ
  text: LLM Observability を使用して、NLQ(自然言語クエリ) エージェントのデバッグ時間を数時間から数分に短縮した方法
- link: https://www.datadoghq.com/blog/offline-llm-evaluations/
  tag: ブログ
  text: 'AI エージェントのオフライン評価: ベストプラクティス'
- link: https://www.datadoghq.com/blog/datadog-google-cloud-ai-stack/
  tag: ブログ
  text: Datadog で Google Cloud AI スタックを評価、最適化、保護する
- link: https://www.datadoghq.com/blog/llm-experimentation-autoresearch/
  tag: ブログ
  text: autoresearch と Agent Observability を使用して、SQL(構造化クエリ言語) クエリ最適化エージェントの精度を 59%
    向上させた方法
- link: https://www.datadoghq.com/blog/from-traces-to-experiments-a-loop-for-improving-ai-agents/
  tag: ブログ
  text: 'トレースから実験へ: AI エージェントを改善するためのループ'
- link: https://www.datadoghq.com/blog/cost-agent-observability/
  tag: ブログ
  text: Agent Observability で AI コストを最適化する
- link: https://www.datadoghq.com/blog/fine-tuning-patterns-baseten/
  tag: ブログ
  text: Baseten 上の Patterns 向けに、より高速なモデルを微調整した方法
title: Offline Experiments
---
{{< img src="llm_observability/experiments/Experiments_LLMO.png" alt="Agent Observability の実験ビュー。見出し: 「9 つのフィールドにわたる 6 つのオフライン実験の比較」。さまざまなオフライン実験の精度、正確性、所要時間、推定コスト、その他のメトリクスを示す折れ線グラフ。" style="width:100%;" >}}

Agent Observability [Offline Experiments][1] は、LLM アプリケーションおよびエージェント構築のライフサイクル全体をサポートします。プロンプト、モデル、プロバイダー、またはシステムアーキテクチャへの変更がパフォーマンスにどのような影響を与えるかを理解するのに役立ちます。この機能を使用すると、次のことができます。

- データセットの作成とバージョン管理
- オフライン実験の実行と管理
- 結果を比較して影響を評価

{{< youtube id="8Ofb9215Xzw" title="より安価な LLM で同等の品質を実現できるかDatadog Agent Observability でテストする" >}}
<br/>

## オフライン実験のセットアップ {#set-up-offline-experiments}

[Agent Observability Offline Experiments のセットアップと使用方法][3] ガイドに従って、SDK(ソフトウェア開発キット) をインストールし、認証情報を設定し、データセットを作成し、タスクと評価器を定義し、オフライン実験を実行して、結果を確認します。

## クックブック {#cookbooks}

Offline Experiments でできることの詳細な例は、Datadog が提供する [Jupyter ノートブック][2] を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/llm/testing/experiments
[2]: https://github.com/DataDog/llm-observability/tree/main/experiments/notebooks
[3]: /ja/llm_observability/guide/offline_experiments/