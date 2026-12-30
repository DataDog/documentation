---
further_reading:
- link: /account_management/billing/usage_metrics/finalized_usage_metrics/
  tag: 설명서
  text: 확정된 사용량 메트릭
- link: /account_management/billing/usage_metrics/estimated_usage_metrics/
  tag: 설명서
  text: 예상 사용량 메트릭
title: 사용량 메트릭
---
Datadog에서 메트릭으로 사용량을 탐색하는 두 가지 주요 소스는 확정된 사용량 메트릭과 예상 사용량 메트릭(EUM)입니다.

## 확정된 사용량 메트릭 {#finalized-usage-metrics}

{{< img src="account_management/billing/usage_metrics/finalized-usage-query.png" alt="시간별 합계 롤업이 포함된 인덱싱된 로그의 사용량 소스를 사용하여 쿼리하세요." style="width:100%;" >}}

확정된 사용량 메트릭은 청구 기준이 되는 수치를 반영한 처리된 사용량입니다. 대시보드와 사용량 모니터에서 이를 사용하여 시간 경과에 따른 사용량 추세를 확인하고 예상 범위 내에서 사용량을 유지하세요. 확정된 사용량 메트릭은 제품에 따라 4-24시간의 지연 시간이 발생합니다.

자세한 정보는 [확정된 사용량 메트릭][1]을 참조하세요.

## 예상 사용량 메트릭 {#estimated-usage-metrics}

{{< img src="account_management/billing/usage_metrics/estimated-usage-query.png" alt="모든 항목에 걸쳐 합산된 datadog.estimated_usage.hosts 메트릭 쿼리" style="width:100%;" >}}

예상 사용량 메트릭은 실시간에 가까운 사용량 추정치이며, 일반적으로 청구 사용량과의 차이가 10-20% 이내입니다. EUM을 사용하여 변경 사항이 사용량에 미치는 영향을 확인하고 예상치 못한 급증을 조기에 파악하세요.

자세한 정보는 [예상 사용량 메트릭][2]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/billing/usage_metrics/finalized_usage_metrics/
[2]: /ko/account_management/billing/usage_metrics/estimated_usage_metrics/