---
description: CloudWatch 메트릭의 적응형 폴링
further_reading:
- link: https://docs.datadoghq.com/integrations/amazon_web_services/
  tag: 설명서
  text: AWS 통합
title: CloudWatch 메트릭의 적응형 폴링
---
## 개요 {#overview}

Datadog이 귀하를 대신하여 CloudWatch의 메트릭을 쿼리할 때 `GetMetricData` (GMD) API 호출로 인해 AWS CloudWatch 비용이 발생합니다.

적응형 폴링은 최소 30일 동안 쿼리되지 않은(Datadog 모니터, 대시보드, 노트북 또는 메트릭 쿼리에서 사용되지 않은) 메트릭의 폴링 빈도를 줄여 비용을 절감하도록 도와줍니다. 쿼리되지 않은 메트릭의 폴링은 자동으로 1시간 간격으로 제한됩니다.

쿼리되지 않은 메트릭을 확인하려면 [Metrics Catalog][2] 페이지로 이동하여 [패싯 패널][3]에서 **Query Activity** 패싯으로 필터링하세요.

**참고**: 새로 추가된 메트릭은 기본적으로 쿼리되지 않은 상태입니다.

## 고려 사항 {#considerations}

* Datadog 모니터에서 사용되는 메트릭은 항상 활성 상태로 간주됩니다.
* 사용자 지정 메트릭은 적응형 폴링에 포함되지 않습니다.

### 다중 AWS 계정 {#multiple-aws-accounts}

적응형 폴링은 Datadog에서 모니터링하는 모든 AWS 계정에 적용됩니다.

### 폴링 속도가 느려진 메트릭의 쿼리 시 동작 {#what-happens-when-a-slowed-metric-is-queried}

메트릭이 대시보드, 모니터, 노트북, Metrics Explorer 또는 API 쿼리 등 어느 경로에서든 쿼리되는 즉시 Datadog은 해당 메트릭의 폴링 빈도를 활성 상태의 10분 간격으로 되돌립니다.

**참고:** 쿼리가 발생한 시점과 데이터 재폴링이 발생하는 시점 사이에는 몇 분 정도의 짧은 운영 지연이 있습니다.

예를 들어, 메트릭이 마지막으로 1:00 p.m.에 폴링되었고 폴링 속도가 느려진 메트릭이 포함된 대시보드가 1:02 p.m.에 열리면, 해당 메트릭은 활성 상태로 돌아오지만 8분 후인 1:10 p.m.의 다음 폴링 주기까지는 새로 고쳐지지 않습니다.  

### 적응형 폴링 활성화 및 선택 해제 방법 {#how-do-you-enable-this-or-opt-out-of-adaptive-polling}

모든 Datadog 조직 및 AWS 계정은 적응형 폴링에 자동으로 등록됩니다. 선택 해제하려면 [Datadog 지원팀](https://www.datadoghq.com/support/)에 문의하세요.

### 열리지 않은 대시보드 및 노트북 {#unopened-dashboards-and-notebooks}

Dashboards와 노트북은 열릴 때만 메트릭 쿼리를 실행합니다. 열지 않으면 쿼리에 포함된 메트릭이 쿼리되지 않은 것으로 분류될 수 있습니다.

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/amazon-web-services/
[2]: https://app.datadoghq.com/metric/catalog
[3]: /ko/metrics/summary/#facet-panel