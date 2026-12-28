---
aliases:
- /ko/data_jobs/
description: EMR, Databricks, Dataproc, Kubernetes와 같은 플랫폼 전반에서 데이터 처리 작업의 성능, 안정성
  및 비용 효율성을 모니터링하세요.
further_reading:
- link: /data_observability/lineage/
  tag: 설명서
  text: Lineage
- link: /data_streams
  tag: 설명서
  text: Data Streams Monitoring
- link: /data_observability/cicd/
  tag: 설명서
  text: CI/CD
- link: /monitors/types/data_observability/
  tag: 설명서
  text: Data Observability 모니터
- link: https://www.datadoghq.com/blog/data-observability/
  tag: 블로그
  text: Datadog Data Observability로 전체 데이터 수명 주기 전반의 신뢰성 보장하기
- link: https://www.datadoghq.com/blog/data-pipeline-monitoring/
  tag: 블로그
  text: '데이터 파이프라인 모니터링 기초: 데이터 스택 전반의 상태 및 성능 추적하기'
- link: https://www.datadoghq.com/blog/how-to-monitor-databricks-with-datadog/
  tag: 블로그
  text: Datadog으로 Databricks 모니터링
title: 'Data Observability: Jobs Monitoring'
---
{{< img src="data_jobs/overview_052026.png" alt="Datadog Data Observability: Jobs Monitoring 개요 페이지" style="width:100%;" >}}

Data Observability: Jobs Monitoring은 기반 인프라와 함께 데이터 처리 작업의 성능, 안정성 및 비용 효율성에 대한 가시성을 제공합니다. Data Observability: Jobs Monitoring을 통해 다음을 수행할 수 있습니다.

- 계정 및 워크스페이스 전반에서 데이터 처리 작업의 상태와 성능을 추적합니다. 가장 많은 컴퓨팅 리소스를 차지하거나 비효율적인 작업을 확인하세요.
- [작업 모니터][3]를 사용하여 작업이 실패하거나 완료되는 데 너무 오래 걸릴 때 경보를 받습니다.
- 작업 실행 세부 정보 및 스택 트레이스를 분석합니다.
- [Lineage][2]를 사용하여 실패하거나 지연된 작업의 업스트림 원인과 다운스트림 영향을 평가합니다.
- 인프라 메트릭, Spark UI의 Spark 메트릭, 로그 및 클러스터 구성을 상호 연결합니다.
- 여러 실행을 비교하여 문제 해결을 원활하게 하고 배포 중 프로비저닝 및 구성을 최적화합니다.

## 설정 {#setup}

Data Observability: Jobs Monitoring은 다양한 작업 기술을 지원합니다. 시작하려면 기술을 선택하고 설치 지침을 따르세요.

{{< card-grid >}}
  {{< image-card href="/data_observability/jobs_monitoring/databricks/" src="integrations_logos/databricks.png" alt="Databricks" >}}
  {{< image-card href="/data_observability/jobs_monitoring/airflow/" src="integrations_logos/airflow.png" alt="Airflow" >}}
  {{< image-card href="/data_observability/jobs_monitoring/dbt" src="integrations_logos/dbt-cloud_large.svg" alt="dbt cloud" >}}
  {{< image-card href="/data_observability/jobs_monitoring/glue/" src="integrations_logos/amazon_glue.png" alt="AWS Glue" >}}
  {{< image-card href="/data_observability/jobs_monitoring/azure_data_factory/" src="integrations_logos/azure_data_factory.png" alt="Azure Data Factory" >}}
{{< /card-grid >}}

Data Observability: Jobs Monitoring은 다음 플랫폼의 Apache Spark 작업도 지원합니다.

{{< card-grid >}}
  {{< image-card href="/data_observability/jobs_monitoring/kubernetes/" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/data_observability/jobs_monitoring/emr" src="integrations_logos/amazon_emr.png" alt="Amazon EMR" >}}
  {{< image-card href="/data_observability/jobs_monitoring/dataproc/" src="integrations_logos/google_cloud_dataproc.png" alt="GCP Dataproc" >}}
{{< /card-grid >}}

## Data Observability: Jobs Monitoring 살펴보기 {#explore-data-observability-jobs-monitoring}

### 신뢰할 수 없고 비효율적인 작업을 쉽게 식별 {#easily-identify-unreliable-and-inefficient-jobs}

클라우드 계정 및 워크스페이스 전반의 모든 작업을 확인합니다. 조치를 취해야 할 실패한 작업을 식별하거나, 많은 컴퓨팅 리소스를 사용해 최적화가 필요한 유휴 CPU 점유율이 높은 작업을 찾으세요.

### 문제 있는 작업에 대한 경보 수신 {#receive-alerts-on-problematic-jobs}

Datadog 모니터는 작업이 실패하거나 완료 시간을 초과하여 실행될 때 경보를 보냅니다. [모니터 템플릿][1]을 살펴보고 설치된 통합에 특화된 데이터 작업을 모니터링하세요.

### 개별 작업 분석 및 문제 해결 {#analyze-and-troubleshoot-individual-jobs}

작업을 클릭하면 여러 실행에 걸친 성능과 실패한 실행에 대한 오류 메시지를 확인할 수 있습니다.

{{< img src="data_jobs/djm_job_062024.png" alt="'product-insights' Spark 애플리케이션 작업에 대한 작업 개요 페이지" style="width:100%;" >}}

### 개별 실행 분석 {#analyze-an-individual-run}

실행을 클릭하면 각 Spark 작업 및 스테이지에 소요된 시간, 리소스 소비 내역, 유휴 실행자 CPU, 입/출력 데이터 볼륨, 셔플링, 디스크 스필과 같은 Spark 메트릭이 포함된 측면 패널이 열립니다. 이 패널에서 실행 내용을 실행자 및 드라이버 노드 리소스 사용률, 로그, 작업 및 클러스터 구성과 연관시킬 수 있습니다.

{{< ui >}}Infrastructure{{< /ui >}} 탭에서 실행 내용을 인프라 메트릭과 연관시킬 수 있습니다.

{{< img src="data_jobs/djm_run_infra_062024.png" alt="Data Observability: Jobs Monitoring > Run 패널, Infrastructure 탭" style="width:100%;" >}}

실패한 실행의 경우 {{< ui >}}Errors{{< /ui >}} 탭에서 스택 트레이스를 확인하면 실패가 어디서 어떻게 발생했는지 파악하는 데 도움이 됩니다.

스테이지 완료에 시간이 오래 걸리는 이유를 확인하려면 {{< ui >}}Spark Task Metrics{{< /ui >}} 탭을 사용하여 특정 Spark 스테이지에 대한 태스크 수준 메트릭을 확인하고 데이터 편향을 식별할 수 있습니다. 다양한 태스크가 소비한 시간과 데이터의 분포를 확인하세요.

{{< img src="data_jobs/djm_task_metrics.png" alt="Data Observability: Jobs Monitoring > Run 패널, Spark Task Metrics 탭" style="width:100%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/templates
[2]: /ko/data_observability/lineage/
[3]: /ko/monitors/types/data_observability/#job-monitors