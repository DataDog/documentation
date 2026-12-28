---
description: RUM がトラフィック全体のメトリクスを計算する仕組みと、そのメトリクスを使ってフロントエンドアプリケーションの健全性を監視する方法を学びます。
further_reading:
- link: /real_user_monitoring/enrich_rum_data/
  tag: ドキュメント
  text: RUM データのエンリッチメント
title: メトリクスによる健全性の測定
---
## 概要 {#overview}

RUM は、保持フィルターを使用してセッションの一部のみを保持している場合でも、取り込んだトラフィックの 100% に対してメトリクスを計算します。これらのメトリクスを使用して、フロントエンドアプリケーションの健全性を経時的に追跡します: 

- [ダッシュボードを作成][1]して、RUM メトリクスに基づく可視化を作成します。
- [モニターを設定][2]して、メトリクスがしきい値を超えたときにアラートを受け取ります。

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/" >}}
    <h3>Out-of-the-Box Metrics</h3>
    Use the metrics Datadog automatically computes for every RUM application.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/" >}}
    <h3>Create Custom Metrics</h3>
    Create custom metrics from your RUM events.
    {{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/administer_and_extend_rum/dashboards/
[2]: /ja/monitors/types/real_user_monitoring/