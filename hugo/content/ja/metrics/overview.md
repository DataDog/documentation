---
description: '[Metrics Overview](メトリクス概要) ページを使用して、メトリクスのソースを調査し、Datadog 製品からメトリクスを生成し、高度なプラットフォーム機能を有効にします。'
further_reading:
- link: https://www.datadoghq.com/blog/metrics-without-limits
  tag: ブログ
  text: Metrics without Limits™ を使用してカスタムメトリクスの量を動的に制御
- link: https://dtdg.co/fe
  tag: 基盤の有効化
  text: インタラクティブなセッションに参加してメトリクスの可能性を最大限に引き出す
- link: /metrics/units
  tag: ドキュメント
  text: メトリクス単位
title: '[Metrics Overview] ページ'
---
## 概要 {#overview}

[Metrics Overview] ページは、経験レベルを問わず、ユーザーが自身のメトリクスの全体像をより深く理解するのに役立ちます。このページでは、Datadog のメトリクスの価値を最大限に高める方法を案内します。

[Metrics Overview] ページでは、次の方法を学べます: 
- メトリクスのソースを調査する
- Datadog 製品から追加のメトリクスを生成する
- パーセンタイル、Metrics without Limits™、履歴メトリクスの取り込みなどの高度なプラットフォーム機能を有効にする

## Datadog内でのメトリクスの流れ {#how-your-metrics-flow-through-datadog}

{{< img src="metrics/overview/how_metrics_flow.png" alt="[Metrics Overview] ページの [How your metrics flow through Datadog] セクション" >}}

このセクションでは、すべてのメトリクスソース、メトリクスデータに適用される追加の処理と構成、および標準メトリクスとカスタムメトリクスのボリュームの内訳が表示されます。

**注**: [Overview] ページはメトリクスのコスト管理専用ではありません。コストを最適化する方法の詳細については、[カスタムメトリクスガバナンスのベストプラクティス][25]を参照してください。

### メトリクスソース {#metric-sources}

{{< ui >}}Metric Sources{{< /ui >}}列には、Datadog にメトリクスを送信しているソースの概要が表示されます。いずれかのソースをクリックして、そのソースに絞り込んだ [Metrics Catalog] ページを開きます。詳細については、[メトリクスカタログのドキュメント][2]を参照してください。Datadog のメトリクスは、次のソースから取得される場合があります: 

{{% collapse-content title="Datadog Agent" level="h4" %}}
[Datadog Agent][3] は、インストール先のホストからメトリクスを収集し、Datadog に転送します。これらのメトリクスのソースには、次のものがあります: 

   - Agent にバンドルされている Datadog の公式インテグレーションのいずれか。利用可能な Agent ベースのインテグレーションの全リストについては、[integrations-core リポジトリ][4]を参照します。
   - Datadog Agent にバンドルされているメトリクス集計サービス、[DogStatsD][6]。DogStatsD は、Datadog 固有の拡張を加えた [StatsD][7] プロトコルを実装しています。
   - [カスタムチェック][8]は、カスタムアプリケーションや独自のシステムからメトリクスを収集するために使用されます。チェックのロジックは、Agent の設定ファイルで自分で定義します。詳細については、[カスタム Agent チェックの作成][9]を参照します。
   - Agent にインストールされた [Marketplace インテグレーション][10]。[Datadog Marketplace][11] は、Technology Partners が Datadog ユーザー向けに有料の製品やサービスを掲載できるデジタルマーケットプレイスです。

{{% /collapse-content %}}

{{% collapse-content title="クラウドインテグレーション" level="h4" %}}
認証ベースのインテグレーションとも呼ばれ、Datadog で設定します。メトリクスの取得に必要な認証情報を提供すると、Datadog がユーザーに代わって API 呼び出しを行い、メトリクスを収集します。一般的な例には、クラウドプロバイダーのインテグレーション、Slack、PagerDuty があります。詳細については、開発者向けドキュメントの [API ベースのインテグレーション][12]を参照します。
{{% /collapse-content %}} 

{{% collapse-content title="Datadog API" level="h4" %}}
メトリクスを [Metrics API][13] に直接送信できます。
{{% /collapse-content %}} 

Datadogには合計で {{< translate key="integration_count" >}} を超えるインテグレーションがあります。インテグレーションの管理の詳細については、[Integration Management][5]を参照します。

### 構成可能な処理 {#configurable-processing}

{{< ui >}}Configurable Processing{{< /ui >}}列には、メトリクスの価値を高めるために使用できるさまざまな高度な設定オプションが一覧表示されています。いずれかのオプションをクリックすると、詳細情報と関連する設定画面へのリンクが表示されます。

{{% collapse-content title="Metrics without Limits™ でカスタムメトリクスのコストを最適化する" level="h4" %}}
[Metrics without Limits™][19] は、組織にとって最も価値のあるメトリクスタグのみをインデックス化することで、カスタムメトリクスのコスト管理に役立ちます。Metrics without Limits™ の使用状況は、[Overview] ページの上部に {{< ui >}}Selected Metrics{{< /ui >}} として表示されます。カスタムメトリクスのコスト管理の詳細については、[カスタムメトリクスガバナンスのベストプラクティス][22]を参照します。
{{% /collapse-content %}} 

{{% collapse-content title="分布メトリクスでパーセンタイルを有効にする" level="h4" %}}
パーセンタイルを有効にした[分布メトリクス][20]では、すべてのホストのデータに基づいてサーバー側で算出された、全体として正確なパーセンタイルが得られるため、分散インフラストラクチャ全体の統計的分布を測定できます。
{{% /collapse-content %}} 

{{% collapse-content title="他の Datadog 製品からメトリクスを生成する" level="h4" %}}
一部の製品には、すぐに使えるインサイトを提供する標準メトリクスが組み込まれています(例: APM)。

##### ログ {#logs}

[取り込まれたログからカスタムメトリクスを生成][14]して、Datadog に取り込まれたすべてのログのデータを要約します。これにより、長期検索用にインデックス化されていないログであっても、環境にとって重要なログデータを可視化し、アラートを設定することができます。

##### APM {#apm}

[取り込まれたスパンからカスタムメトリクスを生成][15]して、ビジネスコンテキストにとって重要なあらゆるパラメータにわたる異常や傾向を可視化します。

##### Real User Monitoring (リアルユーザーモニタリング、RUM) {#real-user-monitoring-rum}

[RUM イベントからカスタムメトリクスを生成][16]して RUM イベントのデータを要約することで、組織に最も大きな影響を与えるユーザー行動を可視化し、アラートを設定できます。

##### プロセス {#processes}

[プロセスベースのカスタムメトリクスを生成][17]して、プロセスのリソース消費量や、ビジネスニーズにとって重要となる可能性のあるその他のプロセス関連の動作を監視します。

##### イベント {#events}

[イベントベースのカスタムメトリクスを生成][18]して、モニターのアラートや Datadog に取り込まれたその他のイベントベースのデータを可視化します。
{{% /collapse-content %}} 

{{% collapse-content title="過去のメトリクスを取り込む" level="h4" %}}
[過去のメトリクス取り込み][21]を使用すると、送信時点より 1 時間以上前のタイムスタンプが付いたメトリクス値を取り込めます。
{{% /collapse-content %}} 

### 利用可能なメトリクス {#available-metrics}

{{< ui >}}Available Metrics{{< /ui >}}列には、過去 1 か月のメトリクスの総量が標準メトリクスとカスタムメトリクスに分けて表示されます。カスタムメトリクスの量を管理するには、[カスタムメトリクスガバナンスのベストプラクティス][25]ガイドと[メトリクスカタログのドキュメント][26]を参照します。

## ソース別のメトリクス {#your-metrics-by-source}

このセクションには、メトリクスソースとそのボリュームの概要を示すツリーマップが含まれています。

{{< img src="metrics/overview/metrics_by_source.png" alt="[Metrics Overview] ページの [Your metrics by source] セクション" >}}

## あらゆるソースからメトリクスを生成 {#generate-metrics-from-any-source}

以下のいずれかのオプションをクリックすると、対応する製品の {{< ui >}}Generate Metrics{{< /ui >}} ページに移動し、その製品からカスタムメトリクスを作成できます: 
   - [取り込まれたログ][14]
   - [取り込まれたスパン][15]
   - [RUM events][16]
   - [プロセス][17]
   - [Events][18]

## クエリを実行できるメトリクス {#metrics-available-for-querying}

このセクションの検索バーを使用すると、任意のメトリクスの最新データや設定オプションを表示できます。そのメトリクスのすべてのタグを検索するか、クリックして [Metrics Explorer][23] または [Metrics Catalog][24] ページでメトリクスを詳しく調査できます。

{{< img src="metrics/overview/available_metrics.png" alt="メトリクス概要ページのクエリ可能なメトリクスセクション" >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/metrics/custom_metrics/
[2]: /ja/metrics/catalog/
[3]: /ja/agent/
[4]: https://github.com/DataDog/integrations-core
[5]: /ja/agent/guide/integration-management/
[6]: /ja/extend/dogstatsd/
[7]: https://github.com/statsd/statsd
[8]: /ja/extend/custom_checks/
[9]: /ja/extend/custom_checks/write_agent_check/
[10]: /ja/integrations/#cat-marketplace
[11]: https://app.datadoghq.com/marketplace
[12]: /ja/extend/integrations/?tab=integrations#api-based-integrations
[13]: /ja/api/latest/metrics/#submit-metrics
[14]: /ja/logs/log_configuration/logs_to_metrics/
[15]: /ja/tracing/trace_pipeline/generate_metrics/
[16]: /ja/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/
[17]: /ja/infrastructure/process/increase_process_retention/#generate-a-process-based-metric
[18]: /ja/events/guides/usage/#custom-metrics
[19]: /ja/metrics/metrics-without-limits/
[20]: /ja/metrics/distributions/
[21]: /ja/metrics/custom_metrics/historical_metrics/
[22]: /ja/metrics/guide/custom_metrics_governance
[23]: https://app.datadoghq.com/metric/explorer
[24]: https://app.datadoghq.com/metric/catalog
[25]: /ja/metrics/guide/custom_metrics_governance/
[26]: /ja/metrics/catalog/