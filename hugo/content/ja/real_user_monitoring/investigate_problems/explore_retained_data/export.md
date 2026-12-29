---
aliases:
- /ja/real_user_monitoring/explorer/export/
description: RUM のクエリ、可視化、イベントをダッシュボード、モニター、ノートブックにエクスポートしたり、API エンドポイントを使用してプログラムからアクセスしたりできます。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: ドキュメント
  text: イベントを検索する
- link: /dashboards
  tag: ドキュメント
  text: Dashboards について学ぶ
- link: /notebooks
  tag: ドキュメント
  text: Notebooks について学ぶ
- link: /monitors
  tag: ドキュメント
  text: Monitors について学ぶ
title: RUM イベントとグラフをエクスポートする
---
## 概要 {#overview}

RUM のクエリと可視化グラフをダッシュボード、モニター、ノートブックで使用できます。または、[Search RUM Events endpoint][1] を使用して、プログラムからイベントを検索できます。

## 検索クエリまたは可視化をエクスポートする {#export-the-search-query-or-visualization}

[RUM Explorer][2] では、集計された検索クエリや可視化グラフをコピー、エクスポート、またはダウンロードできます。

{{< img src="real_user_monitoring/explorer/export/rum-explorer-export-5.png" alt="RUM Explorer の右上隅にある [Export](エクスポート) ボタン" width="100%" >}}

右上隅の {{< ui >}}More{{< /ui >}} ボタンをクリックし、ドロップダウンメニューからオプションを選択します。

- クエリを cURL コマンドとしてコピーし、[RUM Explorer][3] でテストしたり、[Datadog APIs][4] を使用してカスタムレポートを作成したりできます。
- 検索結果を、定義済みのしきい値でアラートをトリガーする [モニター][6] にエクスポートします。
- 検索結果を、レポート作成や統合の目的で [既存のノートブック][7] にエクスポートします。
- 個別の RUM イベントや特定の集計の検索結果を CSV ファイルとしてダウンロードします。最大 5,000 件の個別の RUM イベントをリスト形式で、最大 500 件の集計を時系列、トップリスト、テーブルグラフ形式でエクスポートできます。
- 検索結果を使用して [新しいメトリクス][5] を生成し、Metrics Explorer で表示できます。

一部の可視化タイプで利用可能なオプションは、他のタイプではサポートされていません。例えば、分布グラフを CSV ファイルとしてダウンロードすることはできません。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ja/api/latest/rum/#search-rum-events
[2]: https://app.datadoghq.com/rum/explorer
[3]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[4]: https://docs.datadoghq.com/ja/api/latest/rum/
[5]: /ja/metrics/explorer/
[6]: /ja/monitors/types/real_user_monitoring/
[7]: /ja/notebooks/