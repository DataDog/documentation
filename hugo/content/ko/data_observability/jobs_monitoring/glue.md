---
description: 'Datadog을 사용하여 AWS Glue 작업에 대한 Data Observability: Jobs Monitoring을 활성화합니다.'
further_reading:
- link: /data_jobs
  tag: 설명서
  text: 'Data Observability: Jobs Monitoring'
- link: /integrations/amazon-web-services/
  tag: 설명서
  text: AWS 통합
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
- link: https://www.datadoghq.com/blog/aws-glue-data-observability/
  tag: 블로그
  text: 비즈니스에 영향을 미치기 전 갱신되지 않은 AWS Glue 데이터 감지
title: AWS Glue를 위한 Jobs Monitoring
---
## 개요 {#overview}

[Data Observability: Jobs Monitoring][6]은 AWS Glue 작업의 성능과 안정성에 대한 가시성을 제공합니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

- 모니터링하려는 Glue 작업이 있는 AWS 계정.
- 해당 계정에 대해 구성된 [Datadog AWS 통합][1].
- Datadog 역할의 정책을 수정할 수 있는 IAM 권한

## AWS 계정 구성 {#configure-the-aws-account}

1. [{{< ui >}}Datadog Data Observability{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][2]로 이동합니다.
2. AWS Glue 옆의 {{< ui >}}Configure{{< /ui >}}를 클릭합니다.

   {{< img src="data_observability/aws_glue/settings-configure-button.png" alt="Data Observability 설정 페이지의 AWS Glue 구성 옵션" style="width:100%;" >}}

3. 이미 Datadog에 연결된 기존 AWS 계정을 선택하거나 새 계정을 추가합니다. 새 계정 추가에 대한 도움이 필요하면 [AWS 통합 문서][1]를 참조하세요.

   {{< img src="data_observability/aws_glue/account-selection.png" alt="구성 흐름의 AWS 계정 선택 드롭다운" style="width:100%;" >}}

## 필수 IAM 권한 추가 {#add-required-iam-permissions}

Data Observability 크롤러가 Glue 작업을 모니터링하려면 추가 권한이 필요합니다. AWS 통합을 위해 구성된 Datadog IAM 역할에 다음 정책을 연결합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "glue:GetCatalog",
        "glue:GetDatabase",
        "glue:GetDatabases",
        "glue:GetJobRun",
        "glue:GetJobRuns",
        "glue:GetJob",
        "glue:GetJobs",
        "glue:GetTable",
        "glue:GetTables",
        "glue:ListJobs",
        "s3:ListBucket",
        "kms:Decrypt",
        "lakeformation:GetDataAccess"
      ],
      "Resource": ["*"]
    },
    {
      "Sid": "AllowIcebergMetadataOnly",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:GetObjectVersion"
      ],
      "Resource": [
        "arn:aws:s3:::*/metadata/*"
      ]
    }
  ]
}
```

이러한 권한 중 일부는 Glue의 Iceberg 테이블 모니터링과 관련이 있습니다. 데이터 세트 관련 IAM 권한에 대한 자세한 내용은 [AWS Glue Data Quality Monitoring 문서][7]를 참조하세요.

## 크롤러 구성 {#configure-the-crawler}

1. Glue 작업이 위치한 AWS 리전을 선택합니다.
2. {{< ui >}}Job Monitoring{{< /ui >}} 토글을 활성화합니다.

   {{< img src="data_observability/aws_glue/crawler-configuration.png" alt="리전 선택 및 동기화 빈도 옵션이 표시된 크롤러 구성 화면" style="width:100%;" >}}

3. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## (선택 사항) Glue 작업 로그 구성 {#optional-configure-glue-jobs-logs}

1. CloudWatch에서 Datadog으로 AWS 로그를 전송하려면 [이 단계][5]를 따릅니다.
2. AWS Glue 로그를 캡처하려면 **AWS CloudWatch**에서 트리거를 수동으로 구성합니다.
   기본적으로 Glue 로그는 다음 로그 그룹에 저장됩니다.
   - `/aws-glue/jobs/error`
   - `/aws-glue/jobs/output`
   - `/aws-glue/jobs/logs-v2`

3. **참고**: 로그가 Datadog으로 수집된 후, CloudWatch 로그 그룹 이름은 Datadog Logs의 `host` 속성에 매핑됩니다.
4. `host` 속성이 일치하는 로그를 포함하는 로그 인덱스를 생성합니다.
   - `/aws-glue/jobs/error`
   - `/aws-glue/jobs/output`
   - `/aws-glue/jobs/logs-v2`

이렇게 하면 로그를 검색할 수 있으며 **Data Observability: Jobs Monitoring**의 {{< ui >}}Glue{{< /ui >}} 탭에서 사용할 수 있습니다.

## (선택 사항) Glue 메트릭 구성 {#optional-configure-glue-metrics}

Glue 메트릭 수집을 위해 [Glue Integration][4] 타일을 활성화합니다.
메트릭은 **Data Observability: Jobs Monitoring**의 {{< ui >}}Glue{{< /ui >}} 작업 탭에서 확인할 수 있습니다.

## (선택 사항) 데이터 세트 계보 활성화 {#optional-enable-dataset-lineage}

Spark 엔진으로 실행되는 Glue 작업은 OpenLineage 이벤트를 Datadog으로 직접 내보낼 수 있습니다. 이는 데이터 세트 수준의 계보를 제공하여 작업이 읽고 쓰는 데이터 세트를 보여줍니다.

**참고**: AWS Glue는 기본 클래스 경로에 Spark OpenLineage 커넥터를 포함합니다. 더 최신 버전을 사용하려면 `--extra-jars` Glue 작업 매개변수를 통해 커넥터 JAR을 수동으로 추가하고 `--user-jars-first=true`을 설정하여 번들 버전을 재정의합니다. 예: `--extra-jars s3://<YOUR_BUCKET>/openlineage-spark-<VERSION>.jar` 및 `--user-jars-first true`.

### SparkSession 구성 {#configure-the-sparksession}

Glue 작업 스크립트에서 다음 설정으로 `SparkSession`을 구성합니다.

```python
spark = SparkSession.builder \
    .config("spark.extraListeners", "io.openlineage.spark.agent.OpenLineageSparkListener") \
    .config("spark.openlineage.transport.type", "http") \
    .config("spark.openlineage.transport.url", "<DD_DATA_OBSERVABILITY_INTAKE>") \
    .config("spark.openlineage.transport.auth.type", "api_key") \
    .config("spark.openlineage.transport.auth.apiKey", "<DATADOG_API_KEY>") \
    .config("spark.redaction.regex", "(?i)secret|password|token|access[.]key|apikey") \
    .config("spark.openlineage.capturedProperties", "spark.glue.JOB_RUN_ID") \
    .getOrCreate()
```

`<DD_DATA_OBSERVABILITY_INTAKE>`을 `https://data-obs-intake.`로 바꿉니다.{{< region-param key="dd_site" code="true" >}}. `<DATADOG_API_KEY>`를 사용자의 Datadog API 키로 바꿉니다. `spark.glue.JOB_RUN_ID`은 AWS Glue가 현재 작업 실행 ID로 자동 설정하는 Spark 구성 속성이므로 그대로 사용하세요.

### 검증 {#validate}

OpenLineage를 활성화한 후 [Data Observability: Jobs Monitoring][6]에서 작업 실행을 엽니다. 플레임 그래프에 `spark.application` 또는 `spark.sql_job`와 같은 추가 스팬이 나타나야 합니다. 이러한 스팬의 페이로드는 데이터 세트 추출을 디버깅할 때 유용합니다.

## 다음 단계 {#next-steps}

크롤러는 몇 분마다 실행됩니다.
설정을 완료한 후 Datadog의 [Data Observability: Jobs Monitoring][6] 페이지에서 Glue 작업 실행 목록을 확인합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/amazon-web-services/
[2]: https://app.datadoghq.com/data-obs/settings/integrations
[4]: /ko/integrations/amazon-glue/
[5]: /ko/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/?tab=awsconsole
[6]: https://app.datadoghq.com/data-jobs/
[7]: /ko/data_observability/quality_monitoring/data_lakes/aws_glue/?tab=specificdatabases#optional-restrict-access-to-specific-databases-and-tables