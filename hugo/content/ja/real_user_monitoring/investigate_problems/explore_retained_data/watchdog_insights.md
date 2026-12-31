---
aliases:
- /ja/real_user_monitoring/explorer/watchdog_insights/
description: Watchdog Insights を使用して RUM(リアルユーザーモニタリング) アプリケーションの問題を調査する方法を学びます。
further_reading:
- link: https://www.datadoghq.com/blog/core-web-vitals-monitoring-datadog-rum-synthetics/#what-are-the-core-web-vitals
  tag: ブログ
  text: RUM で Core Web Vitals を監視する
- link: https://www.datadoghq.com/blog/datadog-mobile-rum/
  tag: ブログ
  text: Datadog Mobile RUM でモバイルユーザーエクスペリエンスを向上させる
- link: /watchdog/insights
  tag: ドキュメント
  text: Watchdog Insights について学ぶ
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: ドキュメント
  text: RUM Explorer での検索方法を学ぶ
title: RUM 向け Watchdog Insights
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) は、RUM Explorer でコンテキストに応じたインサイトを提供し、問題の根本原因を特定するのに役立つ Watchdog Insights を提供します。Watchdog Insights は、一部のユーザーに影響を与える外れ値や潜在的なパフォーマンスのボトルネックを提示することで、専門知識と直感を補完します。

詳細については、[Watchdog Insights][1] を参照してください。

## 収集されたインサイトを探索する {#explore-collected-insights}

ピンク色の Watchdog Insights バナーが [RUM Explorer][2] に表示され、一定期間の検索クエリに関するインサイトが示されます。この例では、`view.url_host:www.shopist.io` のデプロイされたアプリケーションインスタンスで、特定の期間(例: 過去 1 日)に一定数のエラーを引き起こした問題を、Watchdog Insights がどのように検出するかを示しています。

{{< img src="real_user_monitoring/explorer/watchdog_insights/overview.png" alt="RUM Explorer の Watchdog Insights バナーカード" style="width:100%;" >}}

[エラー](#error-outliers) または [レイテンシ外れ値](#latency-outliers) をクリックして、サイドパネルに埋め込まれた視覚化を操作し、影響を受けたイベントのリストからビューを見つけます。{{< ui >}}View all{{< /ui >}} をクリックして、未解決のエラー外れ値をすべてサイドパネルで確認します。

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_m_card-3.png" alt="RUM Explorer のエラー外れ値バナーカードとサイドパネルカードビュー" style="width:100%;" >}}

バナー内のカードにカーソルを合わせ、{{< ui >}}Filter on Insight{{< /ui >}} をクリックして、インサイトで示された異常な挙動を検索クエリに追加します。例えば、特定のビューパスや `North America` のような特定の大陸に絞り込むことができます。

{{< ui >}}View in Analytics{{< /ui >}} をクリックして {{< ui >}}Group into fields{{< /ui >}} の数式を自動的に設定し、検索クエリの下で {{< ui >}}Visualize as{{< /ui >}} タイプを選択して、カードの外れ値の挙動を反映させます。例えば、検索式で `synthetics.test_id` を使用して、Synthetic テストにおける異常に高いエラー率に関する時系列グラフを作成し、それをモニターやダッシュボードにエクスポートできます。

## エラー外れ値 {#error-outliers}

エラー外れ値には、現在の検索クエリに一致するエラーの特性を含む、[ファセットタグや属性][3]などのフィールドが表示されます。エラーの中で統計的に出現頻度が高い `key:value` ペアは、問題の根本原因を探る手がかりになります。エラー外れ値の典型的な例には、`env:staging`、`version:1234`、`browser.name:Chrome` などがあります。

{{< ui >}}banner card{{< /ui >}} ビューでは、以下を確認できます。

* フィールド名
* そのフィールドが全エラーと全 RUM イベントのそれぞれに占める割合
* 関連タグ

{{< ui >}}full side panel{{< /ui >}} では、そのフィールドを含む RUM エラーの総数に関する時系列グラフと、影響を示す円グラフ、およびそのフィールドを含む RUM イベントのリストを確認できます。

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_side_panel-1.png" alt="エラー外れ値のフルサイドパネル" style="width:100%;" >}}

## レイテンシ外れ値 {#latency-outliers}

レイテンシ外れ値には、現在の検索クエリに一致するパフォーマンスのボトルネックに関連付けられた、[ファセットタグや属性][3]などのフィールドが表示されます。ベースラインよりもパフォーマンスが低下している `key:value` ペアは、実際のユーザーのサブセットにおけるパフォーマンスのボトルネックに関するヒントを提供します。

レイテンシ外れ値は、First Contentful Paint、First Input Delay、Cumulative Layout Shift、および [読み込み時間][5] といった [Core Web Vitals][4] に対して計算されます。詳細については、[ページパフォーマンスの監視][4] を参照してください。

{{< ui >}}banner card{{< /ui >}} ビューでは、以下を確認できます。

* フィールド名
* そのフィールドを含むデータのパフォーマンステレメトリ値と、残りのデータのベースライン

{{< ui >}}full side panel{{< /ui >}} では、`p50`、`p75`、`p99`、および `max` 刻みの X 軸を持つパフォーマンステレメトリに関する時系列グラフと、そのフィールドを含む RUM イベントのリストを確認できます。

{{< img src="real_user_monitoring/explorer/watchdog_insights/latency_outlier_side_panel-1.png" alt="レイテンシ外れ値のフルサイドパネルビュー" style="width:100%;" >}}

この時系列グラフで、パフォーマンス問題の根本原因の調査を開始できます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/watchdog/insights/
[2]: /ja/real_user_monitoring/investigate_problems/explore_retained_data
[3]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search/#facets
[4]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[5]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#view-loading-time