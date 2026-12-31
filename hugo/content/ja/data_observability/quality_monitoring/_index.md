---
aliases:
- /ja/data_observability/datasets
description: データ更新の遅延、異常なパターン、列レベルのメトリックの変化を、下流システムに影響が及ぶ前に検知します。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: データオブザーバビリティの概要
- link: /data_observability/jobs_monitoring
  tag: ドキュメント
  text: ジョブモニタリング
- link: /data_observability/lineage/
  tag: ドキュメント
  text: リネージ
- link: /data_observability/cicd/
  tag: ドキュメント
  text: CI/CD
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: データオブザーバビリティモニター
- link: https://www.datadoghq.com/blog/data-pipeline-monitoring/
  tag: ブログ
  text: 'データパイプラインモニタリングの基礎: データスタック全体の健全性とパフォーマンスの追跡'
title: Quality Monitoring
---
## 概要 {#overview}

Quality Monitoring は、データ更新の遅延、異常なデータパターン、列レベルのメトリックの変化を、ダッシュボード、機械学習モデル、その他の下流システムに影響が及ぶ前に検知します。潜在的な問題を通知し、上流のジョブやソースまで遡って追跡するためのコンテキストを提供します。

## 主な機能 {#key-capabilities}

Quality Monitoring を使用すると、以下のことが可能です。
- テーブルの更新遅延や予期しない行数の挙動を検知する
- NULL値の件数や一意性など、列レベルのメトリックの変化を検出する
- 静的なしきい値または過去のベースラインを使用してモニターを設定する
- 上流のジョブと下流への影響を示すリネージビューを使用して品質問題を追跡する
- [リネージ][1]でエンドツーエンドの依存関係を調査し、根本原因と下流への影響を特定する

## サポートされているデータソース {#supported-data-sources}

{{< whatsnext desc="以下のデータウェアハウスに接続します:" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/snowflake" >}}Snowflake{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/bigquery" >}}BigQuery{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/redshift" >}}Redshift{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/clickhouse" >}}ClickHouse Cloud{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="以下のデータレイクソースに接続します:" >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/aws_glue" >}}AWS Glue{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/amazon_athena" >}}Amazon Athena{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="以下のトランザクションデータベースに接続します:" >}}
   {{< nextlink href="data_observability/quality_monitoring/transactional_databases/postgres" >}}PostgreSQL{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="以下の変換およびオーケストレーションツールと統合します:" >}}
   {{< nextlink href="data_observability/jobs_monitoring/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/airflow" >}}Airflow{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dbt/?tab=dbtcore" >}}dbt Core{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dbt/?tab=dbtcloud" >}}dbt Cloud{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/kubernetes" >}}Kubernetes 上の Spark{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/emr" >}}Amazon EMR 上の Spark{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dataproc" >}}Google Dataproc 上の Spark{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/glue" >}}AWS Glue Jobs{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/openlineage" >}}OpenLineage を使用したカスタムジョブ{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="以下の ELT ツールからリネージを追跡します:" >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/airbyte" >}}Airbyte{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/fivetran" >}}Fivetran{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/hightouch" >}}Hightouch{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="以下の BI ツールにおける下流への影響を追跡します:" >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/looker" >}}Looker{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/tableau" >}}Tableau{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/sigma" >}}Sigma{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/metabase" >}}Metabase{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/powerbi" >}}Power BI{{< /nextlink >}}
{{< /whatsnext >}}

## Datadog に送信されるデータ {#data-sent-to-datadog}

Quality Monitoring は、`COUNT(*)`、`MAX(<timestamp_column>)`、NULL 値の件数、重複しない値の件数などを求める集計クエリをデータウェアハウスで実行します。Datadog に送信されるのは集計結果のメトリック値のみであり、テーブルの行レベルのデータは送信されません。

[カスタム SQL モニター][2]は例外で、クエリが返す内容を制御できるためです:

- クエリは `dd_value` というエイリアスを付けた値を返す必要があり、Datadog はその値を保存します。`SELECT *` のような全行を返すクエリは、検証に失敗し、保存されません。
- クエリに `GROUP BY` 句が含まれている場合、Datadog はグループ化に使用した各列の値も保存します。各グループは個別のシリーズとして評価されます。

例えば、次のクエリは、`region` の重複しない各値を、その件数とともに保存します:

```sql
SELECT region, COUNT(*) AS dd_value
FROM <database>.<schema>.orders
WHERE status = 'FAILED'
GROUP BY region
```

<div class="alert alert-warning">機密データを含む列 (例えば <code>email</code> または <code>user_id</code>、それらの値は Datadog に送信されます。機密性のない列でのみグループ化してください。お使いのデータウェアハウスが列マスキングをサポートしている場合は、機密列をマスクして Datadog がマスクされた値を読み取れるようにすることもできます。</div>

列マスキングのサポート状況はデータウェアハウスによって異なります。

| データウェアハウス | 列マスキング |
|---|---|
| Databricks | [Unity Catalog 列マスク][3] |
| Snowflake | [マスキングポリシー][4] (Enterprise Edition 以上が必要) |
| BigQuery | [データマスキング][5]。Datadog サービスアカウントに BigQuery Masked Reader ロールを付与します。|
| Redshift | [動的データマスキング][6] |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/data_observability/lineage/
[2]: /ja/monitors/types/data_observability/?tab=customsql#select-your-metric-type
[3]: https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks
[4]: https://docs.snowflake.com/en/user-guide/security-column-ddm-intro
[5]: https://docs.cloud.google.com/bigquery/docs/column-data-masking-intro
[6]: https://docs.aws.amazon.com/redshift/latest/dg/t_ddm.html