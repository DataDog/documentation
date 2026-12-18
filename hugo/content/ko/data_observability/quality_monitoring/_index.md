---
aliases:
- /ko/data_observability/datasets
description: 데이터 신선도 지연, 비정상적인 패턴 및 열 수준 메트릭 변경 사항이 다운스트림 시스템에 영향을 미치기 전에 감지하세요.
further_reading:
- link: /data_observability/
  tag: 설명서
  text: Data Observability 개요
- link: /data_observability/jobs_monitoring
  tag: 설명서
  text: Jobs Monitoring
- link: /data_observability/lineage/
  tag: 설명서
  text: 계보
- link: /data_observability/cicd/
  tag: 설명서
  text: CI/CD
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
- link: https://www.datadoghq.com/blog/data-pipeline-monitoring/
  tag: 블로그
  text: '데이터 파이프라인 모니터링 기초: 데이터 스택 전반의 상태 및 성능 추적하기'
title: Quality Monitoring
---
## 개요 {#overview}

Quality Monitoring은 데이터 신선도 지연, 비정상적인 데이터 패턴, 열 수준 메트릭 변경과 같은 문제가 대시보드, 머신러닝 모델 또는 기타 다운스트림 시스템에 영향을 미치기 전에 이를 감지합니다. 잠재적인 문제를 알려주고 문제를 상위 작업이나 소스로 추적할 수 있는 컨텍스트를 제공합니다.

## 주요 기능 {#key-capabilities}

Quality Monitoring을 통해 다음을 수행할 수 있습니다.
- 테이블의 업데이트 지연 및 예상치 못한 행 개수 동작 감지
- 널 값 개수 또는 고유성과 같은 열 수준 메트릭의 변경 사항 파악
- 정적 임계값 또는 과거 기준선을 사용하여 모니터 설정
- 상위 작업 및 다운스트림 영향을 보여주는 계보 보기를 사용하여 품질 문제 추적
- [Lineage][1]에서 종단 간 종속성을 탐색하여 근본 원인 및 다운스트림 영향 식별

## 지원되는 데이터 소스 {#supported-data-sources}

{{< whatsnext desc="다음 데이터 웨어하우스에 연결하세요." >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/snowflake" >}}Snowflake{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/bigquery" >}}BigQuery{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/redshift" >}}Redshift{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_warehouses/clickhouse" >}}ClickHouse 클라우드{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="다음 데이터 레이크 소스에 연결하세요." >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/aws_glue" >}}AWS Glue{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/data_lakes/amazon_athena" >}}Amazon Athena{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="다음 트랜잭션 데이터베이스에 연결하세요." >}}
   {{< nextlink href="data_observability/quality_monitoring/transactional_databases/postgres" >}}PostgreSQL{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="다음 변환 및 오케스트레이션 도구와 통합하세요." >}}
   {{< nextlink href="data_observability/jobs_monitoring/databricks" >}}Databricks{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/airflow" >}}Airflow{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dbt/?tab=dbtcore" >}}dbt Core{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dbt/?tab=dbtcloud" >}}dbt Cloud{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/kubernetes" >}}Spark on Kubernetes{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/emr" >}}Spark on Amazon EMR{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/dataproc" >}}Spark on Google Dataproc{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/glue" >}}AWS Glue Jobs{{< /nextlink >}}
   {{< nextlink href="data_observability/jobs_monitoring/openlineage" >}}OpenLineage를 사용하는 사용자 지정 작업{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="다음 ELT 도구에서 계보를 추적하세요." >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/airbyte" >}}Airbyte{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/fivetran" >}}Fivetran{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/elt/hightouch" >}}Hightouch{{< /nextlink >}}
{{< /whatsnext >}}

{{< whatsnext desc="다음 BI 도구에서 다운스트림 영향을 추적하세요." >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/looker" >}}Looker{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/tableau" >}}Tableau{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/sigma" >}}Sigma{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/metabase" >}}Metabase{{< /nextlink >}}
   {{< nextlink href="data_observability/quality_monitoring/business_intelligence/powerbi" >}}Power BI{{< /nextlink >}}
{{< /whatsnext >}}

## Datadog으로 전송된 데이터 {#data-sent-to-datadog}

Quality Monitoring은 데이터 웨어하우스에서 `COUNT(*)`, `MAX(<timestamp_column>)`, 널 값 개수, 고유값 개수와 같은 집계 쿼리를 실행합니다. 테이블의 행 수준 데이터가 아닌 결과 메트릭 값만 Datadog으로 전송됩니다.

쿼리가 반환하는 내용을 직접 제어할 수 있으므로 [Custom SQL monitors][2]은 예외입니다.

- 쿼리는 `dd_value`로 별칭이 지정된 값을 반환해야 하며, Datadog은 해당 값을 저장합니다. `SELECT *`과 같이 전체 행을 반환하는 쿼리는 유효성 검사에 실패하며 저장되지 않습니다.
- 쿼리에 `GROUP BY` 절이 포함된 경우, Datadog은 각 그룹화된 열의 값도 저장합니다. 각 그룹은 별도의 시리즈로 평가됩니다.

예를 들어, 다음 쿼리는 각 고유 `region` 값을 해당 개수와 함께 저장합니다.

```sql
SELECT region, COUNT(*) AS dd_value
FROM <database>.<schema>.orders
WHERE status = 'FAILED'
GROUP BY region
```

<div class="alert alert-warning">다음과 같이 민감한 데이터가 포함된 열로 그룹화하는 경우 <code>email</code> 또는 <code>user_id</code>, 해당 값은 Datadog으로 전송됩니다. 민감하지 않은 열로만 그룹화하세요. 데이터 웨어하우스가 열 마스킹을 지원하는 경우, 민감한 열을 마스킹하여 Datadog이 마스킹된 값을 읽도록 할 수도 있습니다.</div>

열 마스킹 지원 여부는 데이터 웨어하우스에 따라 다릅니다.

| 데이터 웨어하우스 | 열 마스킹 |
|---|---|
| Databricks | [Unity Catalog 열 마스크][3] |
| Snowflake | [마스킹 정책][4] (Enterprise Edition 이상 필요) |
| BigQuery | [데이터 마스킹][5]. Datadog 서비스 계정에 BigQuery Masked Reader 역할을 부여하세요. |
| Redshift | [동적 데이터 마스킹][6] |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/data_observability/lineage/
[2]: /ko/monitors/types/data_observability/?tab=customsql#select-your-metric-type
[3]: https://docs.databricks.com/aws/en/data-governance/unity-catalog/filters-and-masks
[4]: https://docs.snowflake.com/en/user-guide/security-column-ddm-intro
[5]: https://docs.cloud.google.com/bigquery/docs/column-data-masking-intro
[6]: https://docs.aws.amazon.com/redshift/latest/dg/t_ddm.html