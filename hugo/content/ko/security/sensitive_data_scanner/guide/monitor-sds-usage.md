---
description: 스캔된 바이트 예상 사용량 메트릭을 사용하여 Sensitive Data Scanner가 스캔한 데이터 볼륨을 제품 및 서비스별로
  그래프로 표시하고 경보를 설정합니다.
further_reading:
- link: /account_management/billing/usage_metrics/
  tag: 설명서
  text: 예상 사용량 메트릭에 대해 자세히 알아보기
- link: /security/sensitive_data_scanner/
  tag: 설명서
  text: Sensitive Data Scanner 설정하기
- link: /metrics/explorer/
  tag: 설명서
  text: Metrics Explorer에 대해 자세히 알아보기
- link: /monitors/types/metric/
  tag: 설명서
  text: 메트릭 모니터 설정 방법 알아보기
title: Sensitive Data Scanner 사용량 모니터링
---
## 개요 {#overview}

Sensitive Data Scanner는 `datadog.estimated_usage.sds.scanned_bytes` [예상 사용량 메트릭][1]을 사용하여 Logs, APM, RUM 및 이벤트에서 스캔한 데이터 볼륨을 보고합니다. 이 가이드를 사용하여 스캔된 볼륨을 그래프로 추적하거나 경보를 설정하고, 제품 및 서비스별 내역을 올바르게 확인하세요. 이 가이드는 Sensitive Data Scanner 도입 또는 비용을 관리하고 어떤 제품 및 서비스가 스캔 볼륨을 유발하는지 확인하려는 팀을 위한 것입니다.

메트릭에 포함된 태그:

`product`
: 스캔된 데이터의 출처인 제품: Logs, APM, RUM 또는 이벤트입니다.

`service`
: 스캔된 데이터가 발생하는 서비스입니다. `service` 태그가 없는 데이터는 `service:unknown` 아래에 그룹화됩니다. 일부 이벤트 및 Logs 데이터는 대신 `service:undefined` 아래에 나타납니다. 내역을 확인할 때 두 값을 모두 서비스가 없는 데이터로 취급하세요.

`scanning_group_id`
: 데이터를 스캔한 스캔 그룹입니다. `scanning_group_id:global` 값은 서로 다른 스캔 그룹이 동일한 이벤트를 스캔할 때 해당 이벤트가 여러 번 계산되는 것을 방지합니다. 쿼리에서 제외하세요. 청구에는 영향을 미치지 않습니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음 항목을 갖추었는지 확인합니다.

- 스캔 그룹 및 스캔 규칙으로 구성된 Sensitive Data Scanner. 자세한 내용은 [Sensitive Data Scanner 설정][2]을 참조하세요.
- 대시보드나 모니터를 생성할 수 있는 [권한][3].

## 제품 및 서비스별 스캔 볼륨을 그래프로 표시하기 {#graph-scanned-volume-by-product-and-service}

1. [Metrics Explorer][4]로 이동하거나 [대시보드][5]에 시계열 위젯을 추가합니다.
1. 메트릭 필드에서 `datadog.estimated_usage.sds.scanned_bytes`를 선택합니다.
1. {{< ui >}}from{{< /ui >}} 필드에 `!scanning_group_id:global`를 추가하여 글로벌 스캔 그룹을 제외합니다.
1. 공간 집계에는 `sum` 값을 설정하고 `product` 및 `service` 기준으로 그룹화합니다.
1. `as_count()` 함수를 적용하여 각 간격의 스캔된 바이트를 그래프로 표시합니다. 결과 쿼리는 다음과 같습니다:

   ```
   sum:datadog.estimated_usage.sds.scanned_bytes{!scanning_group_id:global} by {product,service}.as_count()
   ```

## 스캔된 데이터 양에 대한 모니터 생성 {#create-a-monitor-on-scanned-volume}

1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][6]로 이동하여 {{< ui >}}Metric{{< /ui >}} 모니터 유형을 선택합니다.
1. {{< ui >}}Define the metric{{< /ui >}} 섹션에 동일한 쿼리를 입력합니다.

   ```
   sum:datadog.estimated_usage.sds.scanned_bytes{!scanning_group_id:global} by {product,service}.as_count()
   ```

1. 모니터 쿼리 집계에 {{< ui >}}sum{{< /ui >}} 값을 설정하고 평가 구간(예: 지난 1시간)을 선택합니다. 쿼리의 `sum` 접두사는 태그 전체에 대해서만 집계합니다. 기본적으로 모니터는 평가 구간의 값에 대한 평균을 구합니다. `as_count()` 사용 쿼리에서 평가 구간의 총 바이트 수를 평가하려면 `sum` 설정이 필요합니다.
1. {{< ui >}}Set alert conditions{{< /ui >}} 섹션에서 평가 구간에 대한 임계값을 바이트 단위로 설정합니다. 기준선을 설정하려면 1-2주에 걸쳐 동일한 길이의 평가 구간에서 스캔된 바이트 수를 검토한 다음, 해당 기준선보다 높게 임계값을 설정합니다.
1. [알림][7]을 구성하고 영향을 받는 서비스를 담당하는 팀의 이름을 지정하는 모니터 메시지를 추가합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/billing/usage_metrics/
[2]: /ko/security/sensitive_data_scanner/
[3]: /ko/account_management/rbac/permissions/
[4]: https://app.datadoghq.com/metric/explorer
[5]: /ko/dashboards/
[6]: https://app.datadoghq.com/monitors/create/metric
[7]: /ko/monitors/notify/