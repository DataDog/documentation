---
description: Datadog Experiments を使用して、スタック全体でランダム化実験を計画、実行、分析します。
further_reading:
- link: /feature_flags/
  tag: ドキュメント
  text: フィーチャーフラグ
- link: /product_analytics/
  tag: ドキュメント
  text: プロダクト分析
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: ガイド
  text: フィーチャーフラグ向け APM トレースエンリッチメントのセットアップ
- link: https://www.datadoghq.com/blog/product-signal-latency-gap/
  tag: ブログ
  text: 成長を鈍化させるプロダクトシグナルのレイテンシギャップ
- link: https://www.datadoghq.com/blog/ab-testing/
  tag: ブログ
  text: すべてのチームが A/B テストを行うべき理由
- link: https://www.datadoghq.com/blog/experiments
  tag: ブログ
  text: Datadog Experiments を使用した、すべての製品変更がビジネスに与える影響の測定
- link: https://www.datadoghq.com/blog/coordinate-product-launches-with-datadog/
  tag: ブログ
  text: Datadog で製品のリリースを調整する
- link: https://www.datadoghq.com/blog/chatgpt-datadog-experiments/
  tag: ブログ
  text: Datadog Experiments プラグインを使用して ChatGPT で実験を分析する
- link: https://www.datadoghq.com/blog/how-we-built-datadog-experiments/
  tag: ブログ
  text: Datadog Experiments の構築方法
title: 実験
---
## 概要 {#overview}

Datadog Experiments は、エンドツーエンドの実験のための構成可能なプラットフォームです。Datadog の実験は、次の 2 つのコンポーネントで構成されています。

1. [対象][18] (通常はユーザー) を **ランダムに割り当てる**こと。[Datadog Feature Flag][1] または任意のランダム化システムを使用して、2 つ以上のバリエーションに割り当てます
2. Datadog 内またはウェアハウスネイティブ分析で計算される、バリアント間で比較するための **メトリクス**のセット

開始するには、下の表からリンクを選択します。それ以外の場合は、引き続き Datadog Experiments の詳細を読みます。

| クイックリンク | |
| :---- | :---- |
| [データウェアハウスを接続する][13] | ウェアハウスネイティブの実験分析のために Snowflake、BigQuery、Redshift、または Databricks をセットアップします |
| [ウェアハウスネイティブのメトリクスを作成する][14] | ウェアハウスデータから Metric SQL Models と実験メトリクスを定義します |
| [LLM アプリケーションでオンライン実験を実行する][22] | Agent Observability の評価を使用してアプリケーションのバリアントを比較します |
| [Agent Observability データからメトリクスを作成する][23] | LLM アプリケーションのコスト、トークン使用量、またはカスタム評価スコアを測定します |
| [Product Analytics または Real User Monitoring データからメトリクスを作成する][15] | クライアント側の RUM および Product Analytics イベントから実験メトリクスを構築します |
| [Datadog Feature Flags を使用して実験を開始する][16] | 仮説を立て、Feature Flags でランダム化を構成し、実験を開始します |
| [実験の承認を必須にする][24] | 実験の開始とトラフィックの変更について、適用前にレビューします |
| [プロトコルを使用して実験を標準化する][21] | メトリクス、ランダム化、期間、統計分析の再利用可能なデフォルトを定義します |
| [すでにランダム化された実験を分析する][17] | Datadog Feature Flags以外でランダム化が実行される場合に、ウェアハウス内のエクスポージャーデータを定義します |
| [実験の診断を理解する][20] | エクスポージャー、メトリクス、ランダム化、分析の健全性に関する自動チェックを解釈します |

## ランダム化 {#randomization}

すべての実験には、対象をコントロールバリアントまたはトリートメントバリアントに割り当てる方法が必要です。Datadogは2つのアプローチをサポートしています。

### Datadog Feature Flags {#datadog-feature-flags}

[Datadog Feature Flags][1] は、実験をランダム化するためのデフォルトの方法です。フラグを作成し、[Feature Flags SDK][9] で実装し、安定した対象識別子を `targetingKey` として渡すことで、同じユーザーが常に同じバリアントを受け取るようにします。Datadog は決定論的ハッシュを使用して、セッションやデバイス間で割り当ての一貫性を保ちます。

[実験を計画して開始する][16] 際は、フィーチャーフラグにリンクして、トラフィックの分割、ターゲティングルール、ロールアウトの動作を定義します。フラグの詳細ページから直接実験を作成することもできます。ユーザー以外の単位 (組織など) でランダム化するには、[対象タイプ][18] を参照します。

### 独自のランダム化方式 {#bring-your-own-randomization}

Datadog の外部で対象をランダム化する場合 (社内システムを使用する場合など) は、[Exposure SQL Models][17] を使用して、各実験に誰がいつ接触したかを Datadog に伝えます。Exposure SQL Models は、[接続されたウェアハウス][13] からエクスポージャーのレコードを取得し、対象キー、タイムスタンプ、実験 ID、バリアント ID などの Datadog フィールドにマッピングします。

Datadog はエクスポージャーデータの重複を自動的に排除します。同じ実験の複数のバリアントにユーザーが現れた場合、そのユーザーは分析から除外されます。エクスポージャーが Feature Flags ではなくウェアハウスから取得される場合、Datadog SDK のイベントに基づくメトリクスはサポートされません。[ウェアハウスネイティブメトリクス][14] が必要です。

## メトリクス{#metrics}

実験メトリクスは、変更が成功したかどうかを判断するために何を測定するかを定義します。実験を開始する前に、少なくとも 1 つの主要メトリクスを作成し、パフォーマンス、エンゲージメント、収益への意図しない影響を監視するガードレールとしてセカンダリメトリクスを追加します。

### ウェアハウスネイティブモード{#warehouse-native-mode}

ウェアハウスネイティブモードでは、Datadog は Snowflake、BigQuery、Redshift、または Databricks で直接実験分析を実行します。[ウェアハウスを接続][13] した後、ウェアハウスのテーブルを Datadog にマッピングする **Metric SQL Model** を作成し、そのモデルからメトリクスを定義します。各モデルを 1 つ以上の [対象タイプ][18] にマッピングし、タイムスタンプ列を指定して、Datadog がメトリクスイベントを実験のエクスポージャーと結合できるようにします。

ランダム化に [Exposure SQL Models][17] を使用する場合は、ウェアハウスモードが必要です。また、ビジネスメトリクスの信頼できる情報源がすでにウェアハウスにあるチームにも適しています。

### Product Analytics と RUM {#product-analytics-and-rum}

クライアント側の実験では、[Real User Monitoring (RUM)][2] および [Product Analytics][3] の SDK で収集されたイベントからメトリクスを構築します。アクション、ビュー、セッション、その他のイベントタイプからメトリクスを定義し、イベント数、ユニークユーザー数、プロパティの合計などの集計方法を選択します。

[Datadog Feature Flags][1] でランダム化を行い、ウェアハウスにクエリを実行せずにユーザーの行動、ファネルコンバージョン、またはアプリケーションのパフォーマンスを測定する場合に、この方法を使用できます。Product Analytics と RUM のメトリクスは、実験の開始に伴い、ほぼリアルタイムで利用できます。

### Agent Observability {#agent-observability}

{{< callout url="#" btn_hidden="true" header="Preview への参加" >}}
Agent Observability のオンライン実験は Preview で提供されています。アクセスをリクエストするには、Datadog の担当者にお問い合わせください。
{{< /callout >}}

LLM アプリケーションのライブ実験では、[Agent Observability データからメトリクスを作成][23] します。完了した Agent Observability のトレースを使用して推定コストやトークン使用量を測定するか、カスタムスコア評価を使用してアプリケーションの品質を測定します。

## 統計 {#statistics}

Datadog は統計分析を適用して、バリアントを比較し、リフトを推定します。実験を設定する際は、[分析手法][11]（逐次頻度論、固定サンプル頻度論、逐次ハイブリッド、またはベイズ）を選択し、必要に応じて [サンプルサイズ計算][8]を実行して、実験に必要な実施期間を見積もります。結果が出た後は、[Global Lift][19]を使用して、対象を絞った実験のリフトが会社全体のメトリクスの合計にどう影響するかを把握し、[Cumulative Impact][12]を使用して、同じメトリクスを対象とする複数の実験のノイズ調整済みの効果を集計します。

{{< img src="/product_analytics/experiment/overview_metrics_view-1.png" alt="ビジネス、ファネル、パフォーマンスの各メトリクスについて、コントロール群とバリアント群の値、および相対リフトを表示する Experiments のメトリクスビュー。[Revenue](収益) メトリクスのツールチップが開いており、コントロール群とバリアント群それぞれの [Revenue per User](ユーザーあたりの収益)、[Total Revenue](総収益)、[User Assignment Count](ユーザー割り当て数) の Non-CUPED 値が表示されています。" style="width:90%;" >}}

## 関連資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/feature_flags/
[2]: /ja/real_user_monitoring/
[3]: /ja/product_analytics/#getting-started
[4]: /ja/experiments/defining_metrics
[5]: /ja/experiments/plan_and_launch_experiments
[6]: /ja/getting_started/feature_flags/#create-your-first-feature-flag
[7]: /ja/experiments/plan_and_launch_experiments#step-3---launch-your-experiment
[8]: /ja/experiments/plan_and_launch_experiments/#run-a-sample-size-calculation-optional
[9]: /ja/getting_started/feature_flags/#feature-flags-sdks
[10]: /ja/experiments/guide/
[11]: /ja/experiments/statistics/analysis_methods
[12]: /ja/experiments/concepts/cumulative_impact
[13]: /ja/experiments/guide/connecting_a_data_warehouse/
[14]: /ja/experiments/defining_metrics/?tab=warehouse
[15]: /ja/experiments/defining_metrics/?tab=productanalyticsorum
[16]: /ja/experiments/plan_and_launch_experiments/
[17]: /ja/experiments/concepts/exposure_sql/
[18]: /ja/experiments/concepts/subject_types/
[19]: /ja/experiments/statistics/global_lift
[20]: /ja/experiments/diagnostics/
[21]: /ja/experiments/protocols/
[22]: /ja/llm_observability/improve/online_experiments/
[23]: /ja/experiments/defining_metrics/?tab=agentobservability
[24]: /ja/experiments/approvals/