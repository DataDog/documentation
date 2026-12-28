---
aliases:
- /ko/monitors/faq/what-are-recovery-thresholds
description: 복구 임계값을 구성하여 경보 상태에서 모니터가 복구되기 위한 조건을 추가하고 경보 플래핑 노이즈를 줄입니다.
further_reading:
- link: /monitors/types/metric/
  tag: 설명서
  text: 메트릭 모니터
- link: /monitors/types/log/
  tag: 설명서
  text: 로그 모니터
title: 복구 임계값
---
## 정의 {#definition}

복구 임계값은 모니터에 추가되는 선택적 임계값으로, 경보 또는 주의 상태에서 모니터가 복구되기 위한 추가 조건을 나타냅니다.

복구 임계값은 임계값 기반 메트릭 모니터와 [로그][2], [APM Trace Analytics][3], [Audit Trail][4], [CI][5], [Error Tracking][6], [이벤트][7] 및 [RUM][8] 모니터와 같이 Datadog 이벤트 플랫폼을 기반으로 구축된 모니터에서 사용할 수 있습니다.

## 동작 {#behavior}

복구 임계값은 모니터의 복구에 조건을 추가하여 복구 임계값을 **통과**한 후에만 복구된 상태로 전환되도록 합니다. 복구 임계값이 설정되지 않은 경우, 경보 조건이 더 이상 충족되지 않으면 모니터가 복구됩니다.

복구 조건이 충족되면 복구 임계값이 충족됩니다. 복구 조건은 경보 조건에 따라 다릅니다:

| 경보 조건    | 복구 조건          |
|--------------------|-----------------------------|
| > 경보 임계값  | <= 경보 복구 임계값 |
| >= 경보 임계값 | < 경보 복구 임계값  |
| < 경보 임계값  | >= 경보 복구 임계값 |
| <= 경보 임계값 | > 경보 복구 임계값  |

## 사용 사례 {#use-case}

복구 임계값은 플래핑 모니터의 노이즈를 줄입니다. 이를 통해 복구 시 경보를 발생시킨 메트릭이 복구되고 문제가 해결되었다는 확신을 높일 수 있습니다.

## 복구 임계값 설정 방법 {#how-to-set-up-recovery-thresholds}

### Website UI {#website-ui}

{{< ui >}}Set alert conditions{{< /ui >}} > {{< ui >}}Advanced Options{{< /ui >}}에서 모니터를 생성할 때 경보 또는 주의 복구 임계값을 설정합니다.

### API {#api}

[API를 통해 모니터를 생성/수정][1]할 때 JSON 모니터의 `options.thresholds` 속성에 `critical_recovery` 및 `warning_recovery` 속성을 사용합니다.

```text
"thresholds": {
                "critical": 80,
                "warning": 60,
                "critical_recovery": 70,
                "warning_recovery": 50
              }
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/api/v1/monitors/
[2]: /ko/monitors/types/log/
[3]: /ko/monitors/types/apm/?tab=traceanalytics
[4]: /ko/monitors/types/audit_trail/
[5]: /ko/monitors/types/ci/
[6]: /ko/monitors/types/error_tracking/
[7]: /ko/monitors/types/event/
[8]: /ko/monitors/types/real_user_monitoring/