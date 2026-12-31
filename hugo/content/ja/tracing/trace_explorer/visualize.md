---
aliases:
- /ja/tracing/trace_search_and_analytics/request_flow_map
- /ja/tracing/trace_explorer/request_flow_map/
description: スパンをリストで表示したり、スパンを集計して時系列やトップリストなどで表示したりできます。
further_reading:
- link: tracing/trace_explorer/
  tag: ドキュメント
  text: Trace Explorer
- link: https://www.datadoghq.com/blog/apm-request-flow-map-datadog
  tag: ブログ
  text: Request Flow Maps の詳細
title: スパンの可視化
---
## 概要 {#overview}

可視化は、クエリされたスパンデータの表示方法を定義します。適切な可視化を選択して、個々のイベントに対する**リスト**や、集計に対する**時系列**または**トップリスト**など、有益な情報を表示します。

## リストビュー {#list-view}

リストビューには、[検索バーのクエリ][1]フィルターと[時間範囲][2]で定義された、選択したコンテキストに一致するスパンのリストが表示されます。

テーブル内で、表示したい情報を列として選択します。列の管理は、以下のいずれかの方法で行います。

- テーブルのヘッダー行を操作して、列の**ソート**、**配置変更**、または**削除**を行う。
- 左側のファセットパネルからファセットを選択するか、特定のスパンをクリックした後に表示されるトレースサイドパネルからファセットを選択して、フィールドの列を**追加**する。{{< ui >}}Options{{< /ui >}}ボタンから列を追加することもできます。

{{< img src="tracing/trace_explorer/visualize/list_view_table_controls.mp4" alt="表示テーブルの設定" video=true style="width:80%;">}}

リスト表示におけるスパンのデフォルトの並べ替え順序はタイムスタンプ順で、最新のスパンが一番上に表示されます。メジャーの値が最も低い、または最も高いスパンを最初に表示したり、タグの値に基づいてスパンを辞書順に並べ替えたりするには、その列を{{< ui >}}by{{< /ui >}}列として指定します。


列の設定は、トラブルシューティングコンテキストの他の要素とともに、保存されたビューに格納されます。

トレースが不正または不完全な場合、一部のスパンでトレースの`Latency Breakdown`が欠落している可能性があります。例えば、エラーサンプラーやレアサンプラーは、完全なトレースをキャプチャする保証なしに、トレースの一部をキャプチャします。この場合、トレースが完全な場合にのみ意味をなす、一貫性のない、または誤解を招くレイテンシー情報を表示しないように、データは省略されます。

クエリがエラースパンでフィルタリングされている場合は、{{< ui >}}Group into Issues{{< /ui >}}オプションを選択して、個々のエラースパンではなく[Error Tracking][5]の問題リストを可視化します。問題リスト内の任意の問題をクリックすると、問題パネルが開き、このエラーグループに関する詳細情報にアクセスできます。

{{< img src="tracing/trace_explorer/visualize/trace_explorer_issue_grouping.png" alt="Error Tracking の問題のグループ化" style="width:100%;">}}

問題の詳細から `See all errors` をクリックすると、この問題にグループ化された個々のエラースパンが表示されます。

**注**: `Errors`のグループ化に戻すと、フィンガープリントのないエラー、つまり関連する問題のないエラーを含む個々のエラーを表示できます。

## 時系列 {#timeseries}

時系列を使用して、選択した期間における[メジャー][3] (または一意のタグ値の数) の推移を可視化し、必要に応じて最大 3 つのタグでデータを分割 (グループ化) します。

**注**: [Live Explorer][4] (15 分) では、1 つのディメンションでのみグループ化できます。

集計ビューでは、追加のクエリオプションを使用して、**測定タグディメンション**、クエリを**グループ化**するディメンション、および**集計期間**を定義します。例：

1. `Duration` メジャーを表示することを選択します。

   {{< img src="tracing/trace_explorer/visualize/group_by_measured_dimension.png" alt="測定ディメンション" style="width:100%;">}}

2. `Duration` メジャーの集計関数を選択します。メジャーを選択すると集計関数を選択できますが、定性的な属性を選択すると一意のカウントが表示されます。

   {{< img src="tracing/trace_explorer/visualize/group_by_aggregation_function.png" alt="集計関数" style="width:100%;">}}

3. クエリをディメンションでグループ化します (例: `Resource`)。

   {{< img src="tracing/trace_explorer/visualize/group_by_dimension.png" alt="分割ディメンション" style="width:100%;">}}

4. 選択したタグに基づいて、上位または下位の値をいくつ表示するかを選択します。

    {{< img src="tracing/trace_explorer/visualize/group_by_top_bottom.png" alt="上位または下位の X 個の値" style="width:100%;">}}

5. ロールアップ期間を選択します (例: `10min`)。

    {{< img src="tracing/trace_explorer/visualize/group_by_rollup_period.png" alt="ロールアップ期間" style="width:100%;">}}

以下の Trace Explorer の時系列ビューは、過去 4 時間における `Duration` の 95 パーセンタイルに基づいた、サービス `shopist-web-ui` の上位 10 個のリソース名の推移を示しています。

{{< img src="tracing/trace_explorer/visualize/timeseries_view.png" alt="時系列ビュー" style="width:100%;">}}

時系列の追加の表示オプションとして、{{< ui >}}roll-up interval{{< /ui >}}、結果の表示形式 ({{< ui >}}bars{{< /ui >}} (カウントと一意の値の数に推奨)、{{< ui >}}lines{{< /ui >}} (統計的集計に推奨)、または {{< ui >}}areas{{< /ui >}})、および {{< ui >}}colorset{{< /ui >}} を選択します。

## トップリスト {#top-list}

トップリストを使用して、スパン数、一意のタグ値の数、または 1 つのタグディメンションで分割されたメジャーを可視化します。

例えば、以下のトップリストは、スパン数に基づいて、過去 1 日間にチェックアウト時にエラーが発生したウェブサイトの顧客の上位 10 件を表示しています。

{{< img src="tracing/trace_explorer/visualize/top_list_view.png" alt="トップリストビュー" style="width:100%;">}}

## テーブル {#table}

テーブルを使用して、選択したメジャーまたはスパン数に基づいて、最大 3 つのディメンションの組み合わせの上位値を可視化します。

**注**: 1 つのディメンションでグループ化されたテーブルの可視化は、表示形式が異なるだけでトップリストと同じです。

以下のテーブルは、`Env`、`Service`、および`Error type`別のエラースパン数を示しています。

{{< img src="tracing/trace_explorer/visualize/table_view.png" alt="テーブルビュー" style="width:100%;">}}

## Request Flow Map {#request-flow-map}

[リクエストフローマップ][6]は、APM (アプリケーションパフォーマンスモニタリング) の[サービスマップ][7]機能と[ライブエクスプローリング][8]機能を組み合わせたもので、スタック全体のリクエストパスを可視化します。タグの任意の組み合わせにトレースのスコープを設定し、すべてのサービス間のリクエストフローを表す動的なマップを生成します。

{{< img src="tracing/live_search_and_analytics/request_flow_map/Overview.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="サービス間のリクエストフロー、およびリクエスト時間とエラー率を示すリクエストフローマップ" >}}

例えば、リクエストフローマップを使用して、トラフィックの多いサービスを特定したり、特定のエンドポイントへのリクエストによって生成されたデータベース呼び出しの数を追跡したりできます。[シャドウデプロイ][9]やカスタムスパンタグとして設定されたフィーチャーフラグを使用している場合、リクエストフローマップを使用してリクエスト間のレイテンシーを比較し、コードの変更がパフォーマンスにどのような影響を与えるかを予測できます。

### リクエストフローマップの操作 {#navigating-the-request-flow-map}

- 2 つのサービスを接続するエッジにカーソルを合わせると、それらのサービス間のリクエスト、エラー、レイテンシーのメトリクスが表示されます。**注**: ハイライトされたエッジは、スループットが最も高い接続、または最も一般的なパスを表しています。

- {{< ui >}}Export{{< /ui >}}をクリックして、現在のリクエストフローマップの PNG (Portable Network Graphics) 画像を保存します。この機能を使用して、ライブアーキテクチャ図や、特定のユーザーフローにスコープを絞った図を生成します。

- マップ上の任意のサービスをクリックすると、そのサービスの健全性、パフォーマンス、インフラストラクチャ、およびランタイムメトリクスを表示できます。

{{< img src="tracing/live_search_and_analytics/request_flow_map/ServicePanel.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="選択したサービスのメトリクスとメタデータが表示されたリクエストフローマップのサイドパネル" >}}

- マップは、マップ上のサービス数に基づいて適切なレイアウトを自動的に選択します。{{< ui >}}Cluster{{< /ui >}}または{{< ui >}}Flow{{< /ui >}}をクリックして、レイアウトを切り替えます。

- [RUM (リアルユーザーモニタリング) とトレースを接続][10]している場合、RUM アプリケーションがリクエストフローマップ上に表示されます。

{{< img src="tracing/live_search_and_analytics/request_flow_map/RUMService.mp4" alt="リクエストフローマップで RUM アプリケーションのサービス詳細に移動する方法を示す動画" video=true style="width:100%;">}}


## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_explorer/query_syntax/#search-syntax
[2]: /ja/tracing/trace_explorer/query_syntax/#time-range
[3]: /ja/tracing/trace_explorer/facets/#quantitative-facets-measures
[4]: /ja/tracing/trace_explorer/?tab=timeseriesview#live-search-for-15-minutes
[5]: /ja/tracing/error_tracking/
[6]: https://app.datadoghq.com/apm/flow-map
[7]: /ja/tracing/services/services_map/
[8]: /ja/tracing/trace_explorer/
[9]: /ja/tracing/services/deployment_tracking/#shadow-deploys
[10]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser