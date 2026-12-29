---
description: RUM이 전체 트래픽에 대해 메트릭을 계산하는 방법과 이를 사용하여 프런트엔드 애플리케이션의 상태를 모니터링하는 방법을 알아보세요.
further_reading:
- link: /real_user_monitoring/enrich_rum_data/
  tag: 설명서
  text: RUM 데이터 보강
title: 메트릭으로 상태 측정
---
## 개요 {#overview}

RUM은 보존 필터를 사용하여 세션의 일부만 유지하는 경우에도 수집된 트래픽의 100%에 대해 메트릭을 계산합니다. 이 메트릭을 사용하여 시간 경과에 따른 프런트엔드 애플리케이션의 상태를 추적하세요.

- [대시보드 생성][1]을 통해 RUM 메트릭을 기반으로 시각화 자료를 구축하세요.
- [모니터 설정][2]을 통해 메트릭이 임계값을 초과할 때 알림을 받으세요.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/" >}}
    <h3>Out-of-the-Box Metrics</h3>
    Use the metrics Datadog automatically computes for every RUM application.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/measure_health_with_metrics/create_custom_metrics/" >}}
    <h3>Create Custom Metrics</h3>
    Create custom metrics from your RUM events.
    {{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/administer_and_extend_rum/dashboards/
[2]: /ko/monitors/types/real_user_monitoring/