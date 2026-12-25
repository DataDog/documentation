---
aliases:
- /ja/real_user_monitoring/explorer/
- /ja/real_user_monitoring/rum_explorer
description: RUM データを探索・分析して、パフォーマンスの問題を調査し、ユーザーセッションをたどり、アプリケーションエラーのトラブルシューティングを行います。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: ドキュメント
  text: RUM Explorer での検索について詳しく見る
- link: https://www.datadoghq.com/blog/core-web-vitals-monitoring-datadog-rum-synthetics/#what-are-the-core-web-vitals
  tag: ブログ
  text: RUM で Core Web Vitals を監視する
- link: https://www.datadoghq.com/blog/modern-frontend-monitoring/
  tag: ブログ
  text: シングルページアプリケーションの監視を開始する
- link: https://www.datadoghq.com/blog/rum-apm-retention-filters
  tag: ブログ
  text: 保持フィルターを使用してフロントエンドデータとバックエンドデータを統合および関連付ける
title: 保持データを探索する
---
## 概要 {#overview}

[Real User Monitoring (RUM) Explorer][1] を使用すると、アプリケーションから収集されたデータや、RUM イベントに関する詳細情報を調査できます。

以下のことが可能です。

- [セッションの連続性][2]を使用して、同じユーザーの複数のセッションをまたいでユーザーセッションをたどります
- ビュー、リソース、またはアクションに影響を与えるパフォーマンスの問題を調査します
- アプリケーションエラーと長時間タスクのトラブルシューティングを行います

{{< img src="real_user_monitoring/explorer/rum-explorer-2.png" alt="RUM Explorer" style="width:95%;" >}}

## アプリケーション別に表示 {#view-by-application}

上部ナビゲーションのアプリケーションセレクターで特定のアプリケーションを選択し、そのアプリケーションのすべての RUM データを表示します。

{{< img src="real_user_monitoring/explorer/application-selector-2.png" alt="アプリケーションセレクターをクリックして、特定のアプリケーションのすべての RUM データを表示します" style="width:95%;" >}}

## 検索とフィルタリング {#search-and-filter}

[RUM Explorer][1] の検索バーに入力し、可視化タイプを選択することで、RUM イベントを検索およびフィルタリングします。関心のあるイベントの範囲を絞ったり広げたり、別のイベント群に注目したりできます。
オートコンプリートの候補を使用して、ファセットや最近のクエリを表示します。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search/" >}}
    <h3>Search RUM Events</h3>
    Search and filter RUM events by type, attributes, and full-text queries.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/" >}}
    <h3>Search Syntax</h3>
    Create queries and use facets to search RUM data.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/group/" >}}
    <h3>Group RUM Events</h3>
    Aggregate events into higher-level entities to identify patterns.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/visualize/" >}}
    <h3>Visualize</h3>
    Apply visualizations to your filters and aggregations.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/events/" >}}
    <h3>Events Side Panel</h3>
    Investigate the details of an individual RUM event.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/" >}}
    <h3>Saved Views</h3>
    Save and reuse queries, visualizations, and facets.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/export/" >}}
    <h3>Export RUM Events and Graphs</h3>
    Export RUM events and graphs for reporting and sharing.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/watchdog_insights/" >}}
    <h3>Watchdog Insights for RUM</h3>
    Surface automatically detected anomalies in your RUM data.
    {{< /nextlink >}}
{{< /whatsnext >}}

## さらに詳しく {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/sessions
[2]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/events/#navigate-between-user-sessions