---
description: 보관할 RUM 세션을 제어하고, 보관량을 제한하며, 원래 보관되지 않았던 세션을 복구하는 방법을 알아보세요.
further_reading:
- link: /real_user_monitoring/measure_health_with_metrics/
  tag: 설명서
  text: 메트릭을 통한 상태 측정
- link: /real_user_monitoring/guide/retention_filter_best_practices/
  tag: 가이드
  text: 보존 필터 모범 사례
title: 가치 있는 세션 보관 및 복구
---
## 개요 {#overview}

RUM without Limits를 사용하면 보관 필터와 할당량을 통해 전체 트래픽에서 보관할 세션을 제어하면서도 수집된 세션의 100%에 대해 메트릭을 계산할 수 있습니다. Managed Archive는 수집된 모든 세션을 저장하여 나중에 조사할 때 어떤 세션이든 복구할 수 있도록 이 기능을 더욱 확장합니다.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/" >}}
    <h3>Configure Retention Filters</h3>
    Choose which sessions Datadog retains.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/retain_and_recover_valuable_sessions/control_volumes_with_quotas/" >}}
    <h3>Control Volumes with Quotas</h3>
    Cap the number of sessions retained per day.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/retain_and_recover_valuable_sessions/recover_sessions_from_managed_archives/" >}}
    <h3>Recover Sessions from Managed Archive</h3>
    Store all ingested sessions and recover specific sessions when needed.
    {{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}