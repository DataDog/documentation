---
description: システムの問題に先回りして対処するための推奨事項を表示
further_reading:
- link: https://www.datadoghq.com/blog/database-monitoring-index-recommendations/
  tag: ブログ
  text: Database Monitoring のインデックス推奨事項を詳しく解説
- link: https://www.datadoghq.com/blog/database-monitoring-query-regressions/
  tag: ブログ
  text: Datadog Database Monitoring でクエリの性能低下を検出・調査する
- link: https://www.datadoghq.com/blog/detect-inefficient-index-scans-with-dbm/
  tag: ブログ
  text: 'インデックススキャンはどれも同じではない: クエリのレイテンシーを 99% 超削減した方法'
- link: https://www.datadoghq.com/blog/dbm-recommendations-sql-server-cpu/
  tag: ブログ
  text: Datadog Database Monitoring が SQL Server の CPU(中央処理装置) ボトルネックの解消にどう役立つか
title: 推奨事項
---
Database Monitoring (DBM) の推奨事項は、データベース群全体で最適化の余地がある箇所や問題のある領域に注意を促します。

{{< img src="database_monitoring/recommendations-page.png" alt="Datadog の [Recommendations](推奨事項) ページ" style="width:90%;" >}}

## 仕組み {#how-it-works}

Datadog は DBM からのメトリクスとサンプルデータを分析し、システムにおける最優先の問題を特定します。各推奨事項に対して重要度インジケーターが算出され、重点的に取り組むべき最も影響の大きい領域が強調表示されます。重要度の高い推奨事項は現在発生している問題や差し迫った問題を示している可能性がありますが、重要度の低い推奨事項には、データベースの健全性を先回りして維持するために、緊急対応とは別に対処できます。

## サポートされている推奨事項のタイプ {#supported-recommendation-types}

| 推奨事項のタイプ     | 説明                                                                                                                                            | MongoDB                     | MySQL                       | Oracle                      | PostgreSQL                  | SQL Server                  |
|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------|-----------------------------|-----------------------------|-----------------------------|-----------------------------|
| {{< ui >}}Function in Filter{{< /ui >}}  | クエリがフィルタリング対象の列に対して関数を呼び出しているため、一般的な列ベースのインデックスを活用できない高コストなシーケンシャルスキャンが発生しています。|                             |                             |                             | <i class='icon-check-bold'> |                             |
| {{< ui >}}High Disk Queue Depth{{< /ui >}} | データベースインスタンスで過度な I/O 待機が発生しており、ワークロードの遅延や全体的なスループットへの影響が生じる可能性があります。<br><br>**注**: Amazon RDS でのみ利用可能です。 |              | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}High Impact Blocker{{< /ui >}} | クエリが原因で、ブロックされたクエリの待機時間が大幅に増加しています。                                                                        |                             |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}High Row Count{{< /ui >}}      | クエリの結果セットには、多数の行が含まれています。                                                                                           |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Long Running Query{{< /ui >}}  | クエリの実行時間が 30 秒のしきい値を超えています。                                                                                 |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Low Disk Space{{< /ui >}}      | データベースインスタンスのディスク容量が不足しています。<br><br>**注**: Amazon RDS でのみ利用可能です。                                                   |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Missing Index{{< /ui >}}       | クエリの実行計画で、高コストなシーケンシャルスキャンが実行されています。シーケンシャルスキャンが検出された場合、Datadog ではインデックスを使用してクエリを高速化することを推奨しています。               | <i class='icon-check-bold'> | <i class='icon-check-bold'> |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> |
| {{< ui >}}Query Regression{{< /ui >}}       | クエリの合計実行時間が大幅に増加しています。               |                             |  <i class='icon-check-bold'>    |                             | <i class='icon-check-bold'> |                             |
| {{< ui >}}Unused Index{{< /ui >}}        | このインデックスは、最近の実行計画では使用されていません。                                                                                          | <i class='icon-check-bold'> |  <i class='icon-check-bold'> |                             | <i class='icon-check-bold'> | <i class='icon-check-bold'> |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}