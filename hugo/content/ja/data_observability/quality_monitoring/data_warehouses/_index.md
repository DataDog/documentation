---
description: データウェアハウスを Datadog に接続して、データ品質の監視、コストの追跡、使用パターンの分析を行います。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: Data Observability の概要
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability Monitor
title: ウェアハウスのインテグレーション
---
## 概要 {#overview}

Datadog Data Observability は、クラウドデータウェアハウスに直接接続し、データの健全性を監視するのに役立ちます。接続すると、Datadog はウェアハウスのメタデータとクエリ履歴を自動的に同期し、データ品質、コスト、パフォーマンス、使用状況に関する問題を検出します。

これらのインテグレーションを使用すると、以下のことができます。
- **データスキーマを同期**して、Datadog をウェアハウスの構造と同期させます
- **データ品質モニターを作成**して、異常が下流のダッシュボードやモデルに影響を与える前に検知します
- **クエリとジョブの履歴を分析**して、使用パターン、コスト、パフォーマンスを把握します
- **列レベルのリネージを追跡**して、依存関係をマッピングし、データの問題の根本原因を特定します

{{< whatsnext desc="以下のデータウェアハウスに接続します。" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/snowflake" >}}Snowflake{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/bigquery" >}}BigQuery{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/redshift" >}}Redshift{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/clickhouse" >}}ClickHouse Cloud{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/fabric" >}}Microsoft Fabric Warehouse{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/azure_synapse" >}}Azure Synapse{{< /nextlink >}}
{{< /whatsnext >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}