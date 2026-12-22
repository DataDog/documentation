---
aliases:
- /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
description: CI パイプラインの所要時間を短縮するために、クリティカルパス上の CI ジョブを特定する方法を学びます。
further_reading:
- link: /continuous_integration/search/#pipeline-details-and-executions
  tag: ドキュメント
  text: パイプライン実行の検索および管理方法を学びます。
- link: continuous_integration/search/#highlight-critical-path
  tag: ドキュメント
  text: CI パイプラインにおけるクリティカルパスのハイライト
title: パイプラインの所要時間を短縮するためにクリティカルパス上の CI ジョブを特定する
---
## 概要 {#overview}

このガイドでは、CI パイプライン全体の所要時間を短縮するために、どのジョブを優先すべきかを判断するのに役立つ、クリティカルパス上の CI ジョブの特定方法を説明します。

### CI パイプラインにおけるクリティカルパスの理解 {#understanding-the-critical-path-in-a-ci-pipeline}

CI パイプライン実行のクリティカルパスとは、そのパイプライン実行の合計時間を決定する、CI ジョブの最長のシーケンスのことです。本質的には、CI ジョブの依存関係グラフの中で、完了までに最も時間がかかるパスのことです。CI パイプライン実行の合計時間を短縮するには、このクリティカルパス上の CI ジョブの所要時間を短縮する必要があります。

{{< img src="continuous_integration/critical_path_highlight_pipeline.png" alt="パイプライン実行におけるクリティカルパス上のジョブのハイライト" width="90%">}}

ジョブの所要時間を見るだけでは不十分な場合があります。CI ジョブは通常、他のジョブと並行して実行されるため、パイプラインの実行時間を短縮できるかどうかは、CI ジョブの **排他時間**を短縮できるかどうかで決まります。

クリティカルパス上のジョブの排他時間とは、CI ランナーが特定のジョブの実行に費やした時間から、並行して実行されていた他のジョブの実行時間を除いたものです。

{{< img src="continuous_integration/critical_path_highlight_pipeline_exclusive_time.png" alt="パイプライン実行におけるクリティカルパス上のジョブの排他時間のハイライト" width="90%">}}

CI ジョブ `job1` がクリティカルパス上にあり、所要時間が 100 ms で、所要時間が 80 ms の CI ジョブ `job2` と並行して実行される場合、クリティカルパス上の `job1` の排他時間は 20 ms となります。つまり、`job1` の所要時間を 20 ms を超えて短縮しても、パイプライン全体の所要時間は 20 ms しか短縮されないということです。

## CI パイプラインを改善するための主要な CI ジョブを特定する {#identify-the-key-ci-jobs-to-improve-your-ci-pipeline}

### ファセットを使用する {#using-the-facet}

ファセット `@ci.on_critical_path` または `@ci.critical_path.exclusive_time` を使用して、CI パイプラインのクリティカルパス上にある CI ジョブを特定できます。これらのファセットを使用して、ニーズに合わせたカスタムダッシュボードやノートブックを作成できます。

{{< img src="continuous_integration/critical_path_facets.png" alt="クリティカルパスファセットを使用してフィルタリングする" width="90%">}}

これらのファセットは、クエリで `ci_level:job` を使用する場合にのみ利用できることに注意してください。

### ダッシュボードテンプレート  を使用する{#using-the-dashboard-template}

[CI Visibility - Critical Path][1] ダッシュボードテンプレートをインポートすることもできます: 
- [civisibility-critical-path-dashboard.json][1] ダッシュボードテンプレートを開き、内容をクリップボードにコピーします。
- Datadog で [New Dashboard][2](新しいダッシュボード)を作成します。
- コピーした内容を新しいダッシュボードに貼り付けます。
- ダッシュボードを保存します。

{{< img src="continuous_integration/critical_path_dashboard.png" alt="CI Visibility のクリティカルパスダッシュボード" width="90%">}}

#### 用語 {#terminology}

| 列                                | 説明                                                                                                                                                      |
|---------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [Total Exclusive Time On Critical Path](クリティカルパス上の合計排他時間) | ジョブのすべての排他時間の合計これは、関連するパイプラインの潜在的な時間短縮効果を見積もるものです。                                     |
| [Avg Exclusive Time On Critical Path](クリティカルパス上の平均排他時間)   | クリティカルパス上の特定のジョブの平均排他時間これは、そのジョブの排他時間が短縮された場合に、パイプラインの所要時間がどれだけ短縮される可能性があるかを測定するものです。|
| [Rate On Critical Path](クリティカルパス上の割合)                 | ジョブがクリティカルパス上にある頻度を測定します。                                                                                                               |

##### 例 {#example}

前の画像では、`metrics` という CI ジョブの合計排他時間が最も長いため、改善の候補となる可能性があることがわかります。平均排他時間は約 21 分であり、この CI ジョブには最大 21 分の改善の余地があることを意味します。

この CI ジョブがクリティカルパス上にある割合は 43.5% であることがわかっているため、パイプライン実行の 43.5% において、平均パイプライン時間を最大 21 分短縮できる可能性があります。

{{< img src="continuous_integration/critical_path_dashboard_outlier_job_highlighted.png" alt="排他時間を短縮するための CI ジョブの候補" width="90%">}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/resources/json/civisibility-critical-path-dashboard.json
[2]: /ja/dashboards/
[3]: /ja/continuous_integration/pipelines/gitlab/?tab=gitlabcom
[4]: /ja/continuous_integration/search/#highlight-critical-path