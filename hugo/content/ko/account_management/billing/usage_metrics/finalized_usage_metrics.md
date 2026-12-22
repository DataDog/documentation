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

최종 사용량 메트릭은 Datadog 제품에 대한 시간별 집계 사용량 합계를 태그별 분석과 함께 보여줍니다.

Metrics Explorer, 대시보드, 노트북, 모니터와 같이 메트릭을 쿼리하는 대부분의 위치에서 쿼리 소스를 **Metrics**에서 **Usage**로 변경할 수 있습니다. Usage 소스는 조직에서 사용하는 제품을 나열하고 각 제품의 사용량을 보여줍니다. 다른 메트릭과 동일한 방식으로 [Usage Attribution][4] 태그 및 기타 제품 관련 태그별로 사용량을 필터링하고 그룹화할 수 있습니다.

### 다중 조직 계정의 최종 사용량 메트릭{#finalized-usage-metrics-in-multi-org-accounts}

Datadog 계정에 여러 조직이 있는 경우, 최종 사용량 메트릭은 계정의 모든 수준에서 사용량을 보여줍니다. 각 조직은 자체 사용량과 하위 조직의 사용량을 보며, 각 하위 조직을 식별하는 `child_org_name` 태그가 포함됩니다. 조직은 형제 조직이나 상위 조직의 사용량을 볼 수 없습니다.

### 최종 사용량 메트릭 및 청구서{#finalized-usage-metrics-and-your-bill}

최종 사용량 메트릭은 제품에 대한 총 처리 사용량을 보여주며, 이는 [Plan & Usage][5] 페이지의 청구 사용량과 다를 수 있습니다. 계약에 따라 서로 다른 집계 및 시간 창을 기준으로 사용량이 청구될 수 있습니다. 최종 사용량 메트릭은 정확한 처리 사용량 합계이며 청구서의 입력 데이터입니다.

## 요구 사항{#requirement}

최종 사용량 메트릭을 보고 사용하려면 Usage Read(`usage_read`) [권한][1]이 필요합니다.

## 최종 사용량 메트릭 보기{#view-finalized-usage-metrics}

노트북, 대시보드, [Metrics Explorer][3] 또는 메트릭을 쿼리하는 다른 곳에서 최종 사용량 메트릭을 보려면 다음을 수행합니다.

1. 쿼리 편집기에서 **Metrics**를 클릭하고 **Usage**를 선택합니다.

   {{< img src="account_management/billing/usage_metrics/select-usage-source.png" alt="Metrics 대신 Usage가 선택된 그래프 편집기의 쿼리 소스 드롭다운" style="width:100%;" >}}

2. 사용량을 보려는 제품을 선택합니다.
3. (선택 사항) 제품별 태그 및 Usage Attribution 태그별로 필터링하거나 그룹화합니다.

   {{< img src="account_management/billing/usage_metrics/filter-group-usage.png" alt="child_org_name:self로 필터링하고 env별로 그룹화한, 시간별 합계 롤업이 적용된 Infra Hosts 사용량 쿼리" style="width:100%;" >}}

## 사용량 모니터 생성 {#create-a-usage-monitor}

최종 사용량 메트릭에 대해 모니터를 생성하여 사용량이 예상과 다를 때 경보를 받으세요.

1. [**Monitors > New Monitor**][2]로 이동한 다음 **Usage**를 선택합니다.

   {{< img src="account_management/billing/usage_metrics/new-monitor-usage-option.png" alt="New Monitor 페이지의 Usage 옵션" style="width:20%;" >}}

2. 사용량 모니터 유형으로 **Usage Threshold** 또는 **Usage Change**를 선택합니다.
3. 추적할 사용량을 지정합니다. 제품을 선택한 다음 태그별로 필터링하거나 그룹화합니다.
4. 경보 조건을 설정합니다.

   {{< img src="account_management/billing/usage_metrics/usage-monitor-types.png" alt="Usage Threshold 및 Usage Change 모니터 유형, 사용량 쿼리, 경보 조건을 포함한 사용량 모니터 설정" style="width:80%;" >}}

## 지원되는 제품 {#supported-products}

각 제품의 최종 사용량 메트릭에는 당일 또는 익일 지연 시간이 있습니다.

### 당일 지연 시간 {#same-day-latency}

다음 제품의 최종 사용량 메트릭은 4-12시간 이내에 제공됩니다.

- Agent Observability
- AI Credits
- App Builder Published Apps
- Audit Trail
- Custom Events
- DBM 호스트
- Fargate APM
- Incident Management
- 수집된 로그
- Logs Forwarding
- Mobile App Testing 및 모니터링
- NDM 무선 액세스 포인트
- NetFlow 레코드
- 네트워크 장치
- 병렬 테스트 슬롯
- Product Analytics
- Synthetics API 테스트 실행
- Synthetics 브라우저 테스트 실행
- Test Optimization
- 워크플로 실행

### 익일 지연 시간 {#next-day-latency}

다음 제품의 최종 사용량 메트릭은 16-24시간 이내에 제공됩니다.

- APM
- CI Pipeline Visibility
- Containers
- Custom Metrics
- Error Tracking
- Event Management
- Flex Logs Compute
- 저장된 Flex Logs
- Incident Response
- 인덱싱된 로그
- 인덱싱된 포인트
- Indexed Spans
- Infra Hosts
- Infra vCPU
- 수집 포인트
- 수집된 포인트
- Ingested Spans
- 메트릭 이름
- RUM
- Session Replay
- 정적 코드 분석(SAST)
- 정적 Software Composition Analysis (SCA)

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/permissions/
[2]: https://app.datadoghq.com/monitors/create
[3]: /ko/metrics/explorer/
[4]: /ko/account_management/billing/usage_attribution/
[5]: /ko/account_management/plan_and_usage/