---
aliases:
- /ja/real_user_monitoring/explorer/group/
description: RUM イベントをフィールドごとにグループ化および集計して、パターンを分析し、パフォーマンスを測定し、ユーザー行動に関する洞察を得ます。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: ドキュメント
  text: イベントを検索する
title: RUM イベントのグループ化
---
## 概要 {#overview}

Real User Monitoring (RUM) イベントは、個別にも全体としても価値があります。検索クエリには、イベントのサブセットを集計するための情報が含まれています。

{{< img src="real_user_monitoring/explorer/group_into_fields-2.png" alt="検索クエリの [Group into fields](フィールドによるグループ化) セクション" style="width:100%;" >}}

イベントをグループ化、集計、測定するために選択したフィールドは、視覚化タイプを切り替えても保持されます。

## フィールドによる集計 {#aggregate-by-fields}

フィルタークエリに一致するすべての RUM イベントは、1 つまたは複数のイベントファセットの値に基づいてグループに集計されます。集計に加えて、以下のメジャーを抽出できます。

- グループごとのイベント数

  {{< img src="real_user_monitoring/explorer/group-count-of-events.png" alt="イベント数によるグループ化" style="width:90%;" >}}

- グループごとのファセットに対するコード化された値のユニーク数

  {{< img src="real_user_monitoring/explorer/group-unique-count-coded-values-2.png" alt="コード化された値のユニーク数によるグループ化" style="width:90%;" >}}

- グループごとのファセットの数値に対する統計操作 (最小値、最大値、平均値、パーセンタイルなど)

  {{< img src="real_user_monitoring/explorer/group-statistical-operations-2.png" alt="統計操作を使用したフィールドへのグループ化" style="width:90%;" >}}

単一のファセットに対して複数の値を持つ個々のイベントは、その値の数だけ集計に含まれます。たとえば、`country:france` 属性と `browser:chrome` 属性を持つ RUM イベントは、`country:france` 集計で 1 回、`browser:chrome` 集計で 1 回カウントされます。

{{< ui >}}Group into fields{{< /ui >}} 集計は、[Top list][1] 可視化では 1 つのディメンションを、[timeseries][2]、[list][3]、および [table][4] 可視化では最大 3 つのディメンションをサポートします。複数のディメンションがある場合、上位の値は最初のディメンションに基づいて決定され、次に最初のディメンションの上位値内での 2 番目のディメンション、次に 2 番目のディメンションの上位値内での 3 番目のディメンションというように決定されます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/visualize#top-list
[2]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/visualize#timeseries
[3]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/visualize#lists
[4]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/visualize#nested-tables