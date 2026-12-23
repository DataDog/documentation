---
description: Watchdog Insights を使用して、検索クエリに一致する異常や外れ値を表示します。
further_reading:
- link: /logs/explorer/watchdog_insights/
  tag: ドキュメント
  text: ログ用 Watchdog Insights
- link: /real_user_monitoring/investigate_problems/explore_retained_data/watchdog_insights/
  tag: ドキュメント
  text: RUM 用 Watchdog Insights
- link: https://www.datadoghq.com/blog/datadog-watchdog-insights-log-management/
  tag: ブログ
  text: Watchdog Insights によるトラブルシューティングの強化
- link: https://www.datadoghq.com/blog/watchdog-insights-apm/
  tag: ブログ
  text: APM 用 Watchdog Insights でエラーとレイテンシーのパターンを自動検出
title: Watchdog Insights
---
## 概要 {#overview}

インシデントの調査には試行錯誤が伴います。特定の領域に精通したエンジニアは、経験から、潜在的な問題を探す際にまずどこを確認すべきかを知っています。Watchdog Insights を使用することで、経験の浅いエンジニアを含むすべてのエンジニアが最も重要なデータに注目し、インシデント調査を迅速化できます。

Datadog のほとんどの機能において、Watchdog は 2 種類のインサイトを返します。

- **異常**: Watchdog が組織のデータをスキャンして見つけた、アクティブな検索クエリに一致するすべての事前計算済み [Watchdog アラート][11]。完全なリストには、[Watchdog Alert explorer](Watchdog アラートエクスプローラー) からアクセスします。
- **外れ値**: 特定のイベントタイプ(エラーなど)で過度に頻繁に現れるタグ、または特定の連続値メトリクス(レイテンシーなど)を上昇させるタグ。 外れ値は、アクティブなクエリと時間枠に一致するデータに基づいて動的に計算されます。

{{< img src="logs/explorer/watchdog_insights/insights-for-log-explorer.png" alt="5 つのログの異常を示す Watchdog Insights バナーが表示されたログエクスプローラー" style="width:100%;" >}}

## インサイトを探索 {#explore-insights}

Watchdog Insights カルーセルは、以下の製品ページの上部に配置されています。

- [[Log explorer]][1](ログエクスプローラー)
- インフラストラクチャ:
    - [[Processes Explorer]][3](プロセスエクスプローラー)
    - [Serverless Explorer][4]
    - [[Kubernetes Explorer]][5](Kubernetes エクスプローラー)
- APM:
    - [Service Page][6]
    - [Resource Page][7]
    - [[Profile Explorer]][8](プロファイルエクスプローラー)
- [[Database Explorer]][9](データベースエクスプローラー)
- [[Real User Monitoring (RUM) Explorer]][10](リアルユーザーモニタリング (RUM) エクスプローラー)
- [[Synthetic Monitoring & Testing Explorer]][15](Synthetic Monitoring & Testing エクスプローラー)
- [[Error Tracking issue side panel]][13](Error Tracking の問題サイドパネル)

カルーセルを展開して概要を表示します。最も優先度の高いインサイト（`Insight type`、`State`、`Status`、`Start time`、`Anomaly type`に基づく）が左側に表示されます。

{{< img src="watchdog/log_explorer_watchdog_insights.png" alt="ログエクスプローラーの Watchdog Insights カルーセル。web-store サービスの新しいエラーログ、product-recommendation サービスのエラーログの急増、および product-recommendation サービスのエラーログの別の急増という 3 つの異常が表示されています。" style="width:100%;">}}

{{< ui >}}View all{{< /ui >}}をクリックしてパネルを展開します。右側からサイドパネルが開き、Watchdog Insights の縦方向のリストが表示されます。各エントリには、サマリーカードよりも詳細な情報が表示されます。

すべての外れ値には、組み込みのインタラクションと、トラブルシューティング情報を含むサイドパネルが付属しています。各 Insight のインタラクションとサイドパネルは、Watchdog Insight のタイプによって異なります。

### Insight クエリでフィルタリング{#filter-on-insight-query}

現在のビューを Watchdog Insight に合わせて絞り込むには、Insight サマリーカードの右上隅にカーソルを合わせます。2 つのアイコンが表示されます。ツールチップ {{< ui >}}Filter on Insight{{< /ui >}} が表示される逆三角形のアイコンをクリックします。ページが更新され、そのインサイトに対応するエントリのリストが表示されます。
**注**: Watchdog Insights でフィルタリングすると、表示しているスコープが自動的に変更されます。その結果、外れ値のインサイトを選択すると、それはベースラインとして扱われるため、表示されなくなります。

{{< img src="watchdog/filter_on_insight.png" alt="インサイトのコンテキストに基づくエクスプローラーのフィルタリング" style="width:70%;">}}

### 外れ値の共有{#share-an-outlier}

特定の外れ値を共有するには、インサイトパネルでその外れ値をクリックして詳細サイドパネルを開きます。詳細パネルの上部にある {{< ui >}}Copy Link{{< /ui >}} ボタンをクリックします:

{{< img src="watchdog/share-outlier.png" alt="リンクのコピー方法を示す外れ値サイドパネル" style="width:80%;">}}

外れ値へのリンクは、基盤となるデータの保持期間が終了すると無効になります。例えば、外れ値の作成に使用されたログが 15 日間保持される場合、その外れ値へのリンクも 15 日後にログとともに無効になります。

## Watchdog Explains によるグラフのインサイトの調査{#explore-graph-insights-with-watchdog-explains}
{{< img src="dashboards/graph_insights/watchdog_explains/graph_filter_tag.png" alt="問題のあるタグ(この場合は researcher-query)を除外して、元のグラフと、そのタグがない場合のグラフを比較します。" style="width:90%;" >}}

Datadog は、アプリケーションのパフォーマンスに関するインサイトを提供するために、メトリクス、トレース、ログなど、何が、どのように、なぜ発生しているかを把握するためのさまざまな種類のデータを収集します。Watchdog Explains は、レイテンシー、エラー率、リクエスト数の推移などの高レベルな傾向を分析し、重要なシグナルを検出します。これらのグラフでスパイクが観測されると、Watchdog Explains はすぐに浮かぶ次の疑問を調べるのに役立ちます。
- スパイクの原因は何ですか？
- この異常は全員に影響しますか、それとも一部に限られた事象ですか？

詳細については、[Watchdog Explains][14] のドキュメントを参照します。

## 外れ値のタイプ {#outlier-types}

{{< tabs >}}
{{% tab "ログ管理" %}}

### エラー外れ値 {#error-outliers}

エラー外れ値には、現在のクエリに一致するエラーの特性を含む[ファセットタグまたは属性][1]などのフィールドが表示されます。エラーの中で統計的に出現頻度が高い `key:value` ペアは、問題の根本原因を突き止めるヒントになります。

エラー外れ値の典型的な例には、`env:staging`、`docker_image:acme:3.1`、`http.useragent_details.browser.family:curl` などがあります。

バナーカードビューでは、以下を確認できます。

  * フィールド名
  * そのフィールドを含むエラーがエラー全体に占める割合と、そのフィールドを含むログがログ全体に占める割合

{{< img src="logs/explorer/watchdog_insights/error_outlier_s_card.png" alt="エラー全体の 73.3% を示す赤いバーと、エラー全体の 8.31% を示す青いバーが表示されたエラー外れ値カード" style="width:50%;" >}}

フルサイドパネルビューでは、以下を確認できます。

  * そのフィールドを含むエラーログの時系列データ
  * エラーログに関連付けられることが多いタグ
  * A comprehensive list of [log patterns][2]

{{< img src="logs/explorer/watchdog_insights/error_outlier_side_panel.png" alt="エラー外れ値サイドパネル" style="width:100%;" >}}

[1]: /ja/logs/explorer/facets/
[2]: /ja/logs/explorer/analytics/patterns
{{% /tab %}}
{{% tab "APM" %}}

APM 外れ値は、以下のページで利用可能です。
 - [[Trace Explorer](トレースエクスプローラー)](/tracing/trace_explorer/?tab=listview)
 - [[Service Page]](/tracing/services/service_page/)
 - [[Resource Page]](/tracing/services/resource_page/)

[Trace Explorer] では、APM 外れ値がタグ分析を通じて直接統合されており、調査ワークフローが強化されています。

- **関連するアクションの強調表示**: Watchdog が重大な外れ値を検出すると、RED メトリクスの [Analyze](分析) ボタンが強調表示されます。
- **検索候補の提供**: 外れ値タグは、エラーやレイテンシーの相関関係を示すインジケーターと共に、検索バーの候補として表示されます。
- **ファセットの優先順位付け**: 外れ値タグは、ファセットサイドバーの上部にある [OUTLIERS](外れ値) セクションに表示されます。


{{< img src="tracing/trace_explorer/visualize/trace_explorer_outliers.mp4" alt="統合されたインサイトによる異常の分析" video="true" >}}

### エラー外れ値 {#error-outliers-1}

エラー外れ値には、現在のクエリと一致するエラーの特性を含むタグなどのフィールドが表示されます。エラーの中で統計的に過剰に出現する `key:value` ペアは、問題の根本原因を探る手がかりになります。

エラー外れ値の典型的な例には、`env:staging`、`availability_zone:us-east-1a`、`cluster_name:chinook`、`version:v123456` などがあります。

バナーカードビューでは、以下を確認できます。

  * フィールド名
  * そのフィールドが占めるエラーおよび全トレースの割合

{{< img src="tracing/trace_explorer/watchdog_insights/error_outlier_s_card.png" alt="全エラーの 24.2% を示す赤いバーと、全エラーの 12.1% を示す青いバーが表示されたエラー外れ値カード" style="width:30%;" >}}

フルサイドパネルビューでは、以下を確認できます。

  * そのフィールドを含むエラートレースの時系列
  * エラートレースに関連付けられることが多いタグ
  * 関連する Error Tracking Issues と失敗したスパンの包括的なリスト

{{< img src="tracing/trace_explorer/watchdog_insights/error_outlier_side_panel.png" alt="エラー外れ値サイドパネル" style="width:100%;" >}}

### レイテンシー外れ値 {#latency-outliers}

レイテンシー外れ値には、現在の検索クエリと一致するパフォーマンスのボトルネックに関連付けられたタグなどのフィールドが表示されます。ベースラインよりもパフォーマンスが低い `key:value` ペアは、APM スパンのサブセットにおけるパフォーマンスのボトルネックを知る手がかりになります。

レイテンシー外れ値は、スパンの所要時間に基づいて計算されます。

バナーカードビューでは、以下を確認できます。

* フィールド名
* タグを含むスパンのレイテンシー分布と、残りのデータのベースライン
* 外れ値タグの対象となるパーセンタイルにおけるレイテンシー値と、残りのデータのベースラインとの差

{{< img src="tracing/trace_explorer/watchdog_insights/latency_outliers_s_card.png" alt="レイテンシー外れ値バナーカード" style="width:30%;" >}}

フルサイドパネルでは、タグとベースラインのレイテンシー分布グラフを確認できます。X 軸には `p50`、`p75`、`p99`、`max` の目盛りがあり、そのフィールドを含む APM イベントのリストも表示されます。

{{< img src="tracing/trace_explorer/watchdog_insights/latency_outlier_side_panel.png" alt="レイテンシー外れ値のフルサイドパネルビュー" style="width:100%;" >}}

{{% /tab %}}
{{% tab "プロファイリング" %}}

### ロック競合の外れ値 {#lock-contention-outlier}

バナーカードビューでは、以下を確認できます。

  * 影響を受けたサービスの名前
  * 影響を受けたスレッドの数
  * CPU 使用量の削減可能量(および推定コスト削減額)

{{< img src="watchdog/small_card_profiling_lock_pressure.png" alt="ロック競合に関するプロファイリングのインサイト" style="width:50%;">}}

フルサイドパネルでは、ロック競合を解決する方法に関する手順を確認できます。

{{< img src="watchdog/side_panel_profiling_lock_pressure.png" alt="ロック競合の外れ値に対処する方法に関するすべての情報が記載されたサイドパネル" style="width:100%;">}}

### ガベージコレクションの外れ値 {#garbage-collection-outlier}

バナーカードビューでは、以下を確認できます。

  * 影響を受けたサービスの名前
  * ガベージコレクションの実行に使用された CPU 時間

{{< img src="watchdog/small_card_profiling_garbage_collection.png" alt="ガベージコレクションに関するプロファイリングのインサイト" style="width:30%;">}}

フルサイドパネルでは、CPU 時間を削減するためにガベージコレクションの設定を改善する手順を確認できます。

{{< img src="watchdog/side_panel_profiling_garbage_collection.png" alt="ガベージコレクションの外れ値に対処する方法に関するすべての情報が記載されたサイドパネル" style="width:100%;">}}

### 正規表現コンパイルの外れ値 {#regex-compilation-outlier}

バナーカードビューでは、以下を確認できます。

  * 影響を受けたサービスの名前
  * 正規表現のコンパイルに費やされた CPU 時間

{{< img src="watchdog/small_card_profiling_regex_compilation.png" alt="正規表現コンパイルに関するプロファイリングのインサイト" style="width:30%;">}}

フルサイドパネルでは、正規表現のコンパイル時間を短縮する方法や、改善可能なコード内の関数の例を確認できます。

{{< img src="watchdog/side_panel_profiling_regex_compilation.png" alt="正規表現コンパイルの外れ値に対処する方法に関するすべての情報が記載されたサイドパネル" style="width:100%;">}}

{{% /tab %}}
{{% tab "データベース" %}}

Database Monitoring では、Watchdog が以下のメトリクスに関するインサイトを表示します。

- `CPU`
- `Commits `
- `IO`
- `Background`
- `Concurrency`
- `Idle`

インサイトカルーセルを使用して、1 つまたは複数の外れ値の影響を受けているデータベースを見つけます。

{{< img src="watchdog/side_panel_dbm_insights.png" alt="インサイトを使用してデータベースをフィルタリングするためのカルーセル" style="width:100%;">}}

データベース上にオーバーレイが設定され、ピンク色のピルでさまざまなインサイトが強調表示され、何が起こったのかについての詳細情報が表示されます。

{{< img src="watchdog/overlay_database_insight.png" alt="何が起こっているかを強調表示するためのデータベース上の Watchdog インサイトオーバーレイ" style="width:100%;">}}

{{% /tab %}}
{{% tab "RUM" %}}

### エラー外れ値 {#error-outlier}

エラー外れ値には、現在の検索クエリに一致するエラーの特性を示す[ファセットタグや属性][3]などのフィールドが表示されます。エラーの中で統計的に出現頻度が高い `key:value` ペアは、問題の根本原因を探る手がかりになります。エラー外れ値の典型的な例には、`env:staging`、`version:1234`、`browser.name:Chrome` などがあります。

バナーカードビューでは、以下を確認できます。

* フィールド名
* そのフィールドが全エラーおよび全 RUM イベントのそれぞれに占める割合
* 関連タグ

フルサイドパネルでは、そのフィールドを含む RUM エラーの総数に関する時系列グラフ、影響を示す円グラフ、およびそのフィールドを含む RUM イベントのリストを確認できます。

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_side_panel-1.png" alt="エラー外れ値のフルサイドパネル" style="width:100%;" >}}

### レイテンシー外れ値 {#latency-outlier}

レイテンシー外れ値には、現在の検索クエリに一致するパフォーマンスのボトルネックに関連付けられた[ファセットタグまたは属性][1]などのフィールドが表示されます。ベースラインよりもパフォーマンスが低い `key:value` ペアは、一部の実際のユーザーが経験するパフォーマンスのボトルネックを知る手がかりになります。

レイテンシー外れ値は、First Contentful Paint、First Input Delay、Cumulative Layout Shift などの [Core Web Vitals][2] と [Loading Time][3] に対して計算されます。詳細については、[Monitoring Page Performance][2]を参照してください。

バナーカードビューでは、以下を確認できます。

* フィールド名
* フィールドを含むパフォーマンスメトリック値と、残りのデータのベースライン

フルサイドパネルでは、パフォーマンスメトリクスに関する時系列グラフを確認できます。X 軸には `p50`、`p75`、`p99`、`max` の目盛りがあり、そのフィールドを含む RUM イベントのリストも表示されます。

{{< img src="real_user_monitoring/explorer/watchdog_insights/latency_outlier_side_panel-1.png" alt="レイテンシー外れ値のフルサイドパネルビュー" style="width:100%;" >}}

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search/#facets
[2]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[3]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#view-loading-time
{{% /tab %}}
{{% tab "Synthetic Monitoring" %}}

### エラー外れ値 {#error-outliers-2}

Synthetic Monitoring におけるエラー外れ値は、予期しない動作やパフォーマンスの偏差を表示します。これらの異常は、[Synthetic Browser Tests][101]における信頼性の問題に関する洞察を提供します。これらのエラー外れ値を特定すると、失敗したテスト実行でのエラーのトラブルシューティングに役立ち、デバッグが容易になり、平均解決時間(Mean Time To Resolution、MTTR)を短縮できます。

失敗したテスト実行を確認する際、失敗したテストのエラー外れ値の数を確認できます。

{{< img src="watchdog/synthetics_watchdog_outlier.png" alt="テストステップの詳細と、失敗したテストステップのエラー外れ値として Watchdog が特定したエラーメッセージを含む、失敗したブラウザテスト実行の概要" style="width:100%;" >}}

エラー外れ値のメッセージを表示するには、外れ値をクリックします。次に、テストステップのサイドパネルで {{< ui >}}Errors & Warnings{{< /ui >}} タブをクリックします。

{{< img src="watchdog/outlier_step_error_2.png" alt="失敗したテストステップについて、Watchdog がエラー外れ値として特定したエラーメッセージ" style="width:100%;" >}}

[101]: /ja/synthetics/browser_tests

{{% /tab %}}
{{% tab "サーバーレス" %}}

サーバーレスインフラストラクチャについて、Watchdogは以下のインサイトを提示します。

- `Cold Start Ratio Up/Down`
- `Error Invocation Ratio Up/Down`
- `Memory Usage Up/Down`
- `OOM Ratio Up/Down`
- `Estimated Cost Up/Down`
- `Init Duration Up/Down`
- `Runtime Duration Up/Down`

Insights カルーセルを使用して、1 つまたは複数の外れ値の影響を受けているサーバーレス関数を見つけます。

{{< img src="watchdog/side_panel_serverless_facet_insights.png" alt="インサイトがあるサーバーレス関数を絞り込むためのファセット" style="width:30%;">}}

その後、関数にオーバーレイが設定され、ピンク色のピルがさまざまなインサイトを強調表示し、何が起こったかについての詳細情報を提供します。

{{< img src="watchdog/overlay_serverless_insight.png" alt="何が起こっているかを強調表示するための、関数上の Watchdog インサイトオーバーレイ" style="width:100%;">}}

[1]: /ja/serverless/guide/serverless_warnings/#errors
{{% /tab %}}
{{% tab "プロセス" %}}

Process Explorer では、Watchdog インサイトカルーセルに、Process Explorer の現在のコンテキストにおける[すべてのプロセス異常][1]が反映されます。

[1]: https://app.datadoghq.com/process
{{% /tab %}}
{{% tab "Kubernetes" %}}

Kubernetes Explorer では、Watchdog インサイトカルーセルに、Kubernetes Explorer の現在のコンテキストにおける[すべての Kubernetes 異常][1]が反映されます。

[1]: https://app.datadoghq.com/orchestration/overview/pod
{{% /tab %}}
{{< /tabs >}}


## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: https://app.datadoghq.com/apm/traces
[3]: https://app.datadoghq.com/process
[4]: https://app.datadoghq.com/functions
[5]: https://app.datadoghq.com/orchestration/overview/pod
[6]: /ja/tracing/services/service_page/
[7]: /ja/tracing/services/resource_page/
[8]: https://app.datadoghq.com/profiling/explorer
[9]: https://app.datadoghq.com/databases/list
[10]: https://app.datadoghq.com/rum/sessions?query=%40type%3Aview
[11]: /ja/watchdog/#overview
[12]: https://app.datadoghq.com/watchdog
[13]: https://app.datadoghq.com/rum/error-tracking
[14]: /ja/dashboards/graph_insights/watchdog_explains
[15]: https://app.datadoghq.com/synthetics/explorer