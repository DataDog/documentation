---
further_reading:
- link: /account_management/billing/usage_metrics/
  tag: 설명서
  text: 사용량 메트릭
- link: /account_management/billing/usage_metrics/estimated_usage_metrics/
  tag: 설명서
  text: 예상 사용량 메트릭
- link: /account_management/billing/usage_attribution/
  tag: 설명서
  text: 사용량 속성
title: 최종 사용량 메트릭
---
## 개요 {#overview}

최종 사용량 메트릭은 Datadog 제품에 대한 시간별 집계 사용량 합계를 태그별 분류와 함께 보여줍니다.

Metrics Explorer, 대시보드, 노트북, 모니터와 같이 메트릭을 쿼리하는 대부분의 위치에서 쿼리 소스를 **Metrics**에서 **Usage**로 변경할 수 있습니다. Usage 소스는 조직에서 사용하는 제품을 나열하고 각 제품의 사용량을 보여줍니다. 다른 메트릭과 동일한 방식으로 [Usage Attribution][4] 태그 및 기타 제품 관련 태그별로 사용량을 필터링하고 그룹화할 수 있습니다.

### 다중 조직 계정의 최종 사용량 메트릭{#finalized-usage-metrics-in-multi-org-accounts}

Datadog 계정에 여러 조직이 있는 경우, 최종 사용량 메트릭은 계정의 모든 수준에서 사용량을 보여줍니다. 각 조직은 자체 사용량과 하위 조직의 사용량을 보며, 각 하위 조직을 식별하는 `child_org_name` 태그가 포함됩니다. 조직은 형제 조직이나 상위 조직의 사용량을 볼 수 없습니다.

### 최종 사용량 메트릭 및 청구서{#finalized-usage-metrics-and-your-bill}

최종 사용량 메트릭은 제품에 대해 처리된 총 사용량을 보여주며, 이는 [Plan & Usage][5] 페이지의 청구된 사용량과 다를 수 있습니다. 계약에 따라 서로 다른 집계 및 시간 범위를 기준으로 사용량이 청구될 수 있습니다. 최종 사용량 메트릭은 처리된 사용량의 정확한 합계를 나타내며, 청구 금액을 산정하는 데 사용됩니다.

## 요구 사항{#requirement}

최종 사용량 메트릭을 보고 사용하려면 Usage Read (`usage_read`) [권한][1]이 필요합니다.

## 최종 사용량 메트릭 보기{#view-finalized-usage-metrics}

노트북, 대시보드, [Metrics Explorer][3] 또는 메트릭을 쿼리하는 다른 곳에서 최종 사용량 메트릭을 보려면 다음 단계를 따르세요.

1. 쿼리 편집기에서 **Metrics**를 클릭하고 **Usage**를 선택합니다.

   {{< img src="account_management/billing/usage_metrics/select-usage-source.png" alt="Metrics 대신 Usage가 선택된 그래프 편집기의 쿼리 소스 드롭다운" style="width:100%;" >}}

2. 사용량을 보려는 제품을 선택합니다.
3. (선택 사항) 제품별 태그 및 Usage Attribution 태그별로 필터링하거나 그룹화합니다.

   {{< img src="account_management/billing/usage_metrics/filter-group-usage.png" alt="child_org_name:self로 필터링하고 env별로 그룹화했으며 시간별 합계 롤업이 적용된 Infra Hosts 사용량 쿼리" style="width:100%;" >}}

## 사용량 모니터 생성 {#create-a-usage-monitor}

최종 사용량 메트릭에 대한 모니터를 생성하여 예상과 다른 사용량이 발생할 때 경보를 받으세요.

1. [**Monitors > New Monitor**][2]로 이동한 다음 **Usage**를 선택합니다.

   {{< img src="account_management/billing/usage_metrics/new-monitor-usage-option.png" alt="New Monitor 페이지의 Usage 옵션" style="width:20%;" >}}

2. 사용량 모니터 유형으로 **Usage Threshold** 또는 **Usage Change**를 선택합니다.
3. 추적할 사용량을 지정합니다. 제품을 선택한 다음 태그별로 필터링하거나 그룹화합니다.
4. 경보 조건을 설정합니다.

   {{< img src="account_management/billing/usage_metrics/usage-monitor-types.png" alt="Usage Threshold 및 Usage Change 모니터 유형, 사용량 쿼리, 경보 조건을 포함한 사용량 모니터 설정" style="width:80%;" >}}

## 지원되는 제품 {#supported-products}

각 제품의 최종 사용량 메트릭의 지연 시간은 **당일**(4-12시간) 또는 **익일**(16-24시간)입니다.

### AI {#ai}

| 제품 | 지연 시간 |
| --- | --- |
| Agent Observability | 당일 |
| AI Credits | 당일 |
| Bits AI SRE Investigations | 당일 |
| GPU Monitoring | 당일 |

### Application Performance Monitoring {#application-performance-monitoring}

| 제품 | 지연 시간 |
| --- | --- |
| APM | 익일 |
| APM DevSecOps | 익일 |
| APM 엣지 장치 모니터링 | 당일 |
| APM Ephemeral | 익일 |
| APM Ingest | 당일 |
| DBM Hosts | 당일 |
| Fargate APM | 당일 |
| Fargate APM (+ Profiler 애드온) | 당일 |
| Indexed Spans | 당일 |
| Ingested Spans | 당일 |
| Profiled Containers | 익일 |
| Profiled Fargate Tasks | 익일 |
| Profiled Hosts | 익일 |
| Serverless APM (Functions) | 익일 |
| Serverless APM (Managed Apps) | 익일 |
| USM Hosts | 익일 |
| Infra Hosts의 USM | 익일 |

### Data Observability {#data-observability}

| 제품 | 지연 시간 |
| --- | --- |
| Data Observability: Jobs Monitoring (Clusters) | 당일 |
| Data Observability: Jobs Monitoring (Databricks Serverless) DBU | 익일 |
| Data Observability: Jobs Monitoring (Orchestrators) | 당일 |
| Data Observability: Quality Monitoring | 당일 |
| Data Stream Monitoring | 당일 |
| DSM Kafka Console Brokers | 당일 |
| Serverless Apps DSM Fargate | 익일 |

### Digital Experience Management {#digital-experience-management}

| 제품 | 지연 시간 |
| --- | --- |
| DEM Experiments | 당일 |
| Export Pipelines | 당일 |
| Mobile App Testing and Monitoring | 당일 |
| Parallel Testing Slots | 당일 |
| Product Analytics | 당일 |
| RUM | 익일 |
| RUM Investigate | 당일 |
| RUM Managed Archive (180 Day Retention) | 당일 |
| RUM 관리형 아카이브(30일 보존) | 당일 |
| RUM 관리형 아카이브(90일 보존) | 당일 |
| RUM Measure | 당일 |
| RUM 프로파일링 | 당일 |
| Session Replay 포함 RUM | 익일 |
| Session Replay 제외 RUM | 익일 |
| Session Replay | 당일 |
| Synthetics API 테스트 실행 | 당일 |
| Synthetics 브라우저 테스트 실행 | 당일 |

### Infrastructure Monitoring {#infrastructure-monitoring}

| 제품 | 지연 시간 |
| --- | --- |
| Cloud Cost Management | 익일 |
| Cloud Cost Management 지출 모니터링 | 익일 |
| Cloud Network Hosts | 당일 |
| Containers | 익일 |
| Custom Metrics | 익일 |
| Fargate 태스크 | 익일 |
| 인덱싱된 포인트 | 익일 |
| Infra Basic Ephemeral | 익일 |
| Infra Basic 호스트 | 익일 |
| Infra DevSecOps Enterprise Containers | Next Day |
| Infra DevSecOps Hosts | Next Day |
| Infra DevSecOps Pro Containers | Next Day |
| Infra Edge 장치 모니터링 | 익일 |
| Infra Ephemeral | 익일 |
| Infra Hosts | 익일 |
| 인프라 스토리지 관리 | 당일 |
| 인프라 vCPU | 익일 |
| 수집된 Custom Metrics | 익일 |
| 수집된 포인트 | 익일 |
| IoT 장치 | 익일 |
| Kubernetes Autoscaling vCPU | 당일 |
| 메트릭 이름 | 익일 |
| NDM 무선 액세스 포인트 | 당일 |
| NetFlow 레코드 | 당일 |
| 네트워크 장치 | 당일 |
| Network Path | 당일 |
| Serverless 함수 | 익일 |
| Serverless 호출 | 익일 |
| Serverless Monitoring (함수) | 익일 |
| Serverless Monitoring (관리형 앱) | 익일 |
| 표준 메트릭 | 익일 |

### Log Management {#log-management}

| 제품 | 지연 시간 |
| --- | --- |
| Flex Logs Compute (초대형) | 당일 |
| Flex Logs Compute (초소형) | 당일 |
| Flex Logs Compute (대형) | 당일 |
| Flex Logs Compute (중형) | 당일 |
| Flex Logs Compute (소형) | 당일 |
| Flex Logs Compute Extra Small Plus Instances | Same Day |
| 저장된 Flex Logs | 당일 |
| 저장된 Flex Logs (스타터) | 당일 |
| 인덱싱된 로그 | 익일 |
| 수집된 로그 | 당일 |
| 로그 Archive Search 스캔 용량(GB) | 당일 |
| Logs Forwarding | 당일 |
| Observability Pipelines | 익일 |
| 온라인 아카이브 | 당일 |

### 플랫폼 기능 {#platform-capabilities}

| 제품 | 지연 시간 |
| --- | --- |
| Audit Trail | 당일 |
| Audit Trail 이벤트 전달 | 당일 |

### Security {#security}

| 제품 | 지연 시간 |
| --- | --- |
| Advanced Code Security 번들 | 익일 |
| AI Guard 토큰 | 당일 |
| App and API Protection (Fargate 태스크) | 익일 |
| App and API Protection (호스트) | 당일 |
| App and API Protection (Serverless) | 익일 |
| Cloud Security Management Containers | 익일 |
| Cloud Security Management 호스트 | 익일 |
| Cloud Security Posture Management Containers | 익일 |
| Cloud Security Posture Management 호스트 | 익일 |
| Cloud SIEM | 익일 |
| Cloud SIEM - 분석된 로그(추가 기능) | 당일 |
| Cloud SIEM 12개월 보존 | 당일 |
| Cloud SIEM 6개월 보존 | 당일 |
| Core Code Security 번들 | 익일 |
| IaC Security | 당일 |
| Pro Code Security 번들 | 익일 |
| Runtime Code Analysis (IAST) | 당일 |
| Secret Scanning | 당일 |
| Security 분석 및 인덱싱된 로그 | 당일 |
| Sensitive Data Scanner | 당일 |
| Software Composition Analysis (SCA) | 당일 |
| Software Composition Analysis (SCA) Fargate | 익일 |
| Static Code Analysis (SAST) | 당일 |
| 정적 Software Composition Analysis (SCA) | 당일 |
| Workload Protection Containers | 익일 |
| Workload Protection Fargate | 익일 |
| Workload Protection 호스트 | 당일 |

### Service Management {#service-management}

| 제품 | 지연 시간 |
| --- | --- |
| App Builder 게시된 앱 | 당일 |
| 사용자 지정 이벤트 | 당일 |
| Enterprise Incident Response 시트 | 당일 |
| Event Management | 당일 |
| Incident Management | 당일 |
| On-Call | 당일 |
| 워크플로 실행 | 당일 |

### Software Delivery 및 개발자 {#software-delivery-and-developers}

| 제품 | 지연 시간 |
| --- | --- |
| CI Pipeline Visibility | 당일 |
| CI Pipeline Visibility Indexed Spans | 당일 |
| Code Coverage | 당일 |
| Error Tracking | 당일 |
| Feature Flags | 당일 |
| Test Optimization 커미터 | 당일 |
| Test Optimization 스팬 | 당일 |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/monitors/create
[3]: /ko/metrics/explorer/
[4]: /ko/account_management/billing/usage_attribution/
[5]: /ko/account_management/plan_and_usage/