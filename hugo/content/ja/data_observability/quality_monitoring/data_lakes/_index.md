---
description: データレイクを Datadog に接続し、Iceberg テーブルのメタデータ、鮮度、品質を監視します。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: Data Observability の概要
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
- link: https://www.datadoghq.com/architecture/monitoring-insurance-data-lakes-on-aws-using-datadog/
  tag: アーキテクチャセンター
  text: Datadog を使用した AWS 上の保険データレイクの監視
title: データレイクインテグレーション
---
## 概要 {#overview}

Datadog Data Observability は、データレイクカタログに接続して Iceberg テーブルの健全性を監視します。接続すると、Datadog はスキーマ、鮮度、行数、テーブルサイズなどのテーブルメタデータを同期します。

これらのインテグレーションを使用して、以下のことが可能です。
- **Iceberg テーブルのメタデータを同期**して、Datadog とデータレイクの構造を同期させます。
- **データの鮮度を監視**して、古いデータや遅延しているデータを検出します。
- **テーブルメトリクスを追跡**し、行数やテーブルサイズの推移を確認します。

{{< whatsnext desc="接続先のデータレイクカタログ:" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/aws_glue" >}}AWS Glue{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/amazon_athena" >}}Amazon Athena Query History{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}