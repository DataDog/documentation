---
aliases:
- /ja/security/cloud_siem/security_operational_metrics
disable_toc: false
further_reading:
- link: security/cloud_siem/triage_and_investigate/investigate_security_signals
  tag: ドキュメント
  text: Cloud SIEM セキュリティシグナルの調査
- link: getting_started/dashboards
  tag: ドキュメント
  text: ダッシュボードの使用開始
- link: getting_started/monitors
  tag: ドキュメント
  text: モニターの使用開始
- link: metrics/summary/
  tag: ドキュメント
  text: Metrics Catalog の詳細
title: セキュリティ運用メトリクス
---
## 概要 {#overview}

Cloud SIEM は、クラウド環境に対するセキュリティ脅威への対応および解決におけるチームの有効性を判断するのに役立つセキュリティ運用メトリクスを提供します。これらのメトリクスは、すぐに使用できる [Cloud SIEM ダッシュボード][1] に表示され、Cloud SIEM の [週間ダイジェストレポート][2] で送信されます。これらを使用してダッシュボードやモニターを作成することもできます。

{{< img src="security/security_monitoring/secops_metrics.png" alt="Cloud SIEM 概要ダッシュボードのセキュリティ運用メトリクスセクション" style="width:100%;" >}}

## 運用メトリクス {#operational-metrics}

`datadog.security.siem_signal.time_to_detect`
: **名前**: 検知までの時間 (TTD)
: **説明**: 一致するログがトリガーされてからシグナルが生成されるまでの時間 (単位: s)。
: **メトリクスタイプ**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_acknowledge`
: **名前**: 確認までの時間 (TTA)
: **説明**: シグナルがトリガーされてからそのシグナルの調査が開始されるまでの時間 (単位: s)。
: **メトリクスタイプ**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_investigate`
: **名前**: 調査に要する時間 (TTI)
: **説明**: シグナルの調査が開始されてからそのシグナルがアーカイブされるまでの時間 (単位: s)。
: **メトリクスタイプ**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_resolve`
: **名前**: 解決までの時間 (TTR)
: **説明**: 検出が最初に通知されてからシグナルがアーカイブされるまでの時間 (単位: s)。
: **メトリクスタイプ**: [DISTRIBUTION][3]

## メトリクスの計算方法 {#how-the-metrics-are-calculated}

TTD、TTA、TTR の各メトリクスは、以下のタイムスタンプに基づいて計算されます。

1. セキュリティシグナルをトリガーするログのタイムスタンプ (`T0`)。
1. シグナルが生成されたときのタイムスタンプ (`T1`)。
1. シグナルのステータスが `under_review` に変更されたときのタイムスタンプ (`T2`)。
1. シグナルのステータスが `archived` に変更されたときのタイムスタンプ (`T3`)。

| メトリクス                                                                          | メトリクスの計算方法 |
|---------------------------------------------------------------------------------|------------------------------|
| 検知までの時間 (TTD)<br>`datadog.security.siem_signal.time_to_detect`           | `T1 - T0`                    |
| 確認までの時間 (TTA)<br>`datadog.security.siem_signal.time_to_acknowledge` | `T2 - T1`                    |
| 調査に要する時間 (TTI)<br>`datadog.security.siem_signal.time_to_investigate` | `T3 - T2`                    |
| 解決までの時間 (TTR)<br>`datadog.security.siem_signal.time_to_resolve`         | `T3 - T1`                    |

## メトリクスの探索、可視化、監視 {#explore-visualize-and-monitor-the-metrics}

[Metrics Catalog][3] を使用して、運用メトリクスのメタデータとタグを確認します。どのダッシュボード、ノートブック、モニター、SLO (サービスレベル目標) がそれらのメトリクスを使用しているかも確認できます。

タグを使用して、メトリクスを特定のチーム、ソース、環境でフィルタリングします。その後、これらのメトリクスの [ダッシュボード][5] を作成してデータを可視化したり、[モニター][6] を作成してメトリクスが指定されたしきい値を超えた場合に通知を受け取ったりできます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dash/integration/30378/cloud-siem-overview
[2]: https://app.datadoghq.com/security/configuration/reports
[3]: /ja/metrics/types/?tab=distribution#metric-types
[4]: https://app.datadoghq.com/metric/catalog?filter=datadog.security.siem&window=604800
[5]: /ja/getting_started/dashboards/
[6]: /ja/getting_started/monitors/