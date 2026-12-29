---
aliases:
- /ko/security/cloud_siem/security_operational_metrics
disable_toc: false
further_reading:
- link: security/cloud_siem/triage_and_investigate/investigate_security_signals
  tag: 설명서
  text: Cloud SIEM Security 신호 조사
- link: getting_started/dashboards
  tag: 설명서
  text: 대시보드 시작하기
- link: getting_started/monitors
  tag: 설명서
  text: 모니터 시작하기
- link: metrics/summary/
  tag: 설명서
  text: 메트릭 카탈로그에 대해 자세히 알아보기
title: 보안 운영 메트릭
---
## 개요 {#overview}

Cloud SIEM은 클라우드 환경에 대한 Security 위협에 대응하고 이를 해결하는 팀의 효율성을 판단하는 데 도움이 되는 Security 운영 메트릭을 제공합니다. 이러한 메트릭은 기본 제공 [Cloud SIEM 대시보드][1]에 표시되며 Cloud SIEM [주간 요약 보고서][2]로 전송됩니다. 또한 이를 위한 대시보드와 모니터를 생성할 수도 있습니다.

{{< img src="security/security_monitoring/secops_metrics.png" alt="Cloud SIEM 개요 대시보드의 Security 운영 메트릭 섹션" style="width:100%;" >}}

## 운영 메트릭 {#operational-metrics}

`datadog.security.siem_signal.time_to_detect`
: **이름**: Time to Detect (TTD)
: **설명**: 일치하는 로그가 트리거된 시점부터 신호가 생성된 시점까지의 시간(초)입니다.
: **메트릭 유형**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_acknowledge`
: **이름**: Time to Acknowledge (TTA)
: **설명**: 신호가 트리거된 시점부터 신호에 대한 조사가 시작된 시점까지의 시간(초)입니다.
: **메트릭 유형**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_investigate`
: **이름**: Time to Investigate (TTI)
: **설명**: 신호에 대한 조사가 시작된 시점부터 신호가 보관된 시점까지의 시간(초)입니다.
: **메트릭 유형**: [DISTRIBUTION][3]

`datadog.security.siem_signal.time_to_resolve`
: **이름**: Time to Resolve (TTR)
: **설명**: 탐지 알림을 처음 받은 시점부터 신호를 보관하는 데 걸리는 시간(초)입니다.
: **메트릭 유형**: [DISTRIBUTION][3]

## 메트릭 계산 방법 {#how-the-metrics-are-calculated}

TTD, TTA 및 TTR 메트릭은 다음 타임스탬프를 기준으로 계산됩니다.

1. Security 신호를 트리거하는 로그의 타임스탬프(`T0`).
1. 신호가 생성된 시점의 타임스탬프(`T1`).
1. 신호 상태가 `under_review`로 변경된 시점의 타임스탬프(`T2`).
1. 신호 상태가 `archived`로 변경된 시점의 타임스탬프(`T3`).

| 메트릭                                                                          | 메트릭 계산 방법 |
|---------------------------------------------------------------------------------|------------------------------|
| Time to Detect (TTD)<br>`datadog.security.siem_signal.time_to_detect`           | `T1 - T0`                    |
| Time to Acknowledge (TTA)<br>`datadog.security.siem_signal.time_to_acknowledge` | `T2 - T1`                    |
| Time to Investigate (TTI)<br>`datadog.security.siem_signal.time_to_investigate` | `T3 - T2`                    |
| Time to Resolve (TTR)<br>`datadog.security.siem_signal.time_to_resolve`         | `T3 - T1`                    |

## 메트릭 탐색, 시각화 및 모니터링 {#explore-visualize-and-monitor-the-metrics}

[Metrics Catalog][3]을 사용하여 운영 메트릭에 대한 메타데이터와 태그를 확인하세요. 또한 어떤 대시보드, 노트북, 모니터, SLO가 해당 메트릭을 사용하고 있는지 확인할 수 있습니다.

태그를 사용하여 메트릭을 특정 팀, 소스 및 환경별로 필터링하세요. 그런 다음 해당 메트릭에 대한 [대시보드][5]를 생성하여 데이터를 시각화하거나, 메트릭이 지정된 임계값을 초과할 경우 사용자에게 경고하도록 [모니터][6]를 생성할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dash/integration/30378/cloud-siem-overview
[2]: https://app.datadoghq.com/security/configuration/reports
[3]: /ko/metrics/types/?tab=distribution#metric-types
[4]: https://app.datadoghq.com/metric/catalog?filter=datadog.security.siem&window=604800
[5]: /ko/getting_started/dashboards/
[6]: /ko/getting_started/monitors/