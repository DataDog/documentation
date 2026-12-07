---
description: 상태 불일치, 데이터 검증, 경보 조건 및 알림 문제를 포함한 일반적인 모니터 경보 문제를 해결하세요.
further_reading:
- link: https://docs.datadoghq.com/monitors/guide/alert-on-no-change-in-value/
  tag: 가이드
  text: 값이 변경되지 않을 때 경보
- link: https://docs.datadoghq.com/monitors/guide/set-up-an-alert-for-when-a-specific-tag-stops-reporting/
  tag: 가이드
  text: 특정 태그가 보고를 중단할 때 경보 설정
- link: https://docs.datadoghq.com/monitors/guide/prevent-alerts-from-monitors-that-were-in-downtime/
  tag: 가이드
  text: 가동 중지 중이었던 모니터의 경보 방지
- link: https://www.datadoghq.com/blog/datadog-recommended-monitors/
  tag: 블로그
  text: 모니터 템플릿으로 사전 구성된 경보 활성화하기
- link: https://www.datadoghq.com/blog/datadog-recommended-monitors/
  tag: 블로그
  text: OpsGenie 및 Datadog으로 모니터 경보 및 이벤트 모니터링하기
- link: https://www.datadoghq.com/blog/set-and-monitor-slas/
  tag: 블로그
  text: Datadog을 사용한 서비스 모니터링 및 SLA 설정하기
title: 모니터 경보 문제 해결
---
## 개요 {#overview}

이 가이드는 모니터의 경보 동작이 유효한지 판단하는 데 도움이 되는 몇 가지 기본 개념에 대한 개요를 제공합니다. 모니터의 평가가 기본 데이터를 정확하게 반영하지 않는다고 의심되는 경우, 이 가이드를 사용하여 모니터를 검사하고 다음 사항을 해결하세요.
- [모니터 상태 및 상태 값 동작](#monitor-state-and-status)
- [데이터 가용성 및 평가 문제](#data-availability-and-evaluation-issues)
- [경보 조건 구성](#alert-conditions)
- [모니터 그룹 및 보존](#monitor-groups-and-retention)
- [알림 문제](#notification-issues)

## 모니터 상태 및 상태 값 {#monitor-state-and-status}

모니터 *평가*는 상태 비저장 방식(stateless)으로, 특정 평가 결과가 이전 평가 결과에 의존하지 않음을 의미하지만, 모니터 자체는 상태 저장 방식(stateful)이며 그 상태는 쿼리 및 구성의 평가 결과에 따라 업데이트됩니다. 특정 상태 값을 가진 모니터 평가가 반드시 모니터의 상태를 동일한 상태 값으로 변경하는 것은 아닙니다.

### 상태 추적 방법 {#how-status-is-tracked}

모니터 평가와 상태 모두에 대해 상태 값은 그룹별로 추적됩니다. 다중 경보 모니터의 경우, 그룹은 각 그룹화 키에 대해 하나의 값을 갖는 태그 세트입니다(예: `env` 및 `host`별로 그룹화된 모니터의 `env:dev, host:myhost`). 단순 경고의 경우, 모니터 범위 내의 모든 것을 나타내는 하나의 그룹(`*`)만 있습니다.

### 상태가 평가와 일치하지 않는 경우 {#when-state-doesnt-match-evaluation}

모니터 상태는 [auto-resolve][4] 등으로 인해 모니터 평가가 없는 경우에도 때때로 업데이트될 수 있습니다.

## 데이터 가용성 및 평가 문제 {#data-availability-and-evaluation-issues}

모니터의 상태나 상태 값이 예상과 다른 경우, 기본 데이터 소스의 동작을 확인하세요. 메트릭 모니터의 경우 [기록][2] 그래프를 사용하여 메트릭 쿼리가 가져오는 데이터 포인트를 볼 수 있습니다. `N/A` 그룹은 모니터에 포함되지 않지만 대시보드 쿼리에서는 볼 수 있습니다.

### 희소 메트릭 {#sparse-metrics}

메트릭이 모니터의 평가 기간에 없고 모니터가 [데이터 없음 조건][1]을 예상하도록 구성되지 않은 경우, 평가는 `skipped` 상태가 될 수 있습니다. 이러한 경우 모니터 상태는 업데이트되지 않으므로 이전에 `OK` 상태였던 모니터는 `OK` 상태로 유지되며, `Alert` 상태의 모니터도 마찬가지입니다. 모니터 상태 페이지에서 [기록][2] 그래프를 사용하고 관심 있는 그룹과 시간 범위를 선택하세요. 데이터가 드물게 채워지는 경우, 자세한 내용은 [모니터 산술 및 희소 메트릭][3]을 참조하세요.

### 롤업 함수를 사용한 'No Data' 상태 {#no-data-status-with-rollup-functions}

모니터가 예상치 않게 'No Data' 상태로 평가되는 경우, 롤업 및 평가 기간 설정을 검토하세요. 예를 들어, 모니터에 4분 롤업과 20분 평가 기간이 있는 경우 4분마다 하나의 데이터 포인트가 생성되어 기간 내에 최대 5개의 데이터 포인트가 생성됩니다. {{< ui >}}Require Full Window{{< /ui >}} 옵션이 활성화된 경우, 기간이 완전히 채워지지 않아 평가 결과가 'No Data'가 될 수 있습니다.

대부분의 사용 사례에서는 정확한 평가를 위해 완전한 데이터가 필요한 특정 시나리오가 아닌 한 {{< ui >}}Require Full Window{{< /ui >}} 설정을 비활성화하세요. 자세한 내용은 [모니터의 롤업][21]을 참조하세요.

### 클라우드 메트릭 지연 {#cloud-metric-delays}

모니터가 크롤러 기반 클라우드 메트릭을 쿼리하는 경우, [평가 지연][11]을 사용하면 모니터가 평가를 수행하기 전에 메트릭이 도착하도록 하는 데 도움이 됩니다. 클라우드 통합 크롤러 일정에 대한 자세한 내용은 [클라우드 메트릭 지연][12]을 참조하세요.

## 경보 조건 {#alert-conditions}

예기치 않은 모니터 동작은 때때로 [모니터 유형][6]에 따라 다른 [경보 조건][5]이 잘못 구성되어 발생할 수 있습니다. 모니터 쿼리가 `as_count()` 함수를 사용하는 경우, [모니터 평가의 `as_count()`][7] 가이드를 확인하세요.

모니터가 예기치 않게 경보를 울리는 경우, 사용 사례에 맞는 올바른 애그리게이터를 사용하고 있는지 확인하세요. 각 집계 방법이 경보 동작에 미치는 영향에 대한 예시는 [모니터 애그리게이터 가이드][22]를 참조하세요.

복구 임계값을 사용하는 경우, [복구 임계값 가이드][8]에 나열된 조건을 확인하여 동작이 예상된 것인지 확인하세요.

### 새 그룹 지연 {#new-group-delays}

다중 경보 모니터 범위 내에서 새 모니터 그룹을 생성할 것으로 예상되는 경우, 이러한 새 그룹의 평가를 지연하도록 설정하는 것이 좋습니다. 이를 통해 새 컨테이너 생성과 관련된 높은 리소스 사용량과 같이 새 그룹의 예상되는 동작으로 인한 경보를 방지할 수 있습니다. 자세한 내용은 [새 그룹 지연][10]을 참조하세요.

## 모니터 그룹 및 보존 {#monitor-groups-and-retention}

Datadog은 쿼리가 변경되지 않는 한, 모니터 그룹이 보고를 중단한 후에도 보존 기간 동안 UI에서 모니터 그룹을 계속 사용할 수 있도록 합니다. 이 보존 기간은 모니터 그룹이 표시되고 계속 평가되는 기간에 영향을 미칩니다. 보존 기간은 모니터 유형 및 구성에 따라 다릅니다. 자세한 내용은 [그룹 보존 시간][23]을 참조하세요.

경보에 계속 나타나는 이름이 변경되거나 해제된 호스트를 처리하는 방법을 포함하여 모니터 그룹 지속성에 대한 자세한 내용은 [모니터 설정 변경 사항이 적용되지 않음][9]을 참조하세요.

## 알림 문제 {#notification-issues}

모니터가 예상대로 작동하지만 원치 않는 알림이 생성되는 경우, 알림을 줄이거나 억제할 수 있는 여러 옵션이 있습니다.

- 상태가 빠르게 변경되는 모니터의 경우, 경보 피로를 최소화하는 방법은 [경보 플래핑 감소][13]를 참조하세요.
- 예상된 경보이거나 조직에 유용하지 않은 경보의 경우, [Downtimes][14]를 사용하여 원치 않는 알림을 억제하세요.
- 경보 라우팅을 제어하려면 [템플릿 변수][15]와 [조건부 변수][16]를 사용한 {{< ui >}}warning{{< /ui >}} 또는 {{< ui >}}alert{{< /ui >}} 상태 분리를 활용하세요.

### 알림 누락 {#missing-notifications}

알림이 제대로 전달되지 않는다고 의심되는 경우, 아래 항목을 확인하여 알림이 정상적으로 전달될 수 있는지 확인하세요.

- 수신자의 [이메일 기본 설정][17]을 확인하고 {{< ui >}}Notification from monitor alerts{{< /ui >}}이 선택되어 있는지 확인하세요.
- [Events Explorer][18]에서 `@evt.type:integration_sync_failure`를 검색하세요. Datadog은 Slack, Microsoft Teams, PagerDuty, Opsgenie 또는 웹훅으로 알림을 보내는 데 실패한 경우처럼 통합으로 전송할 때 발생하는 오류에 이 이벤트 유형을 사용합니다. 제목은 통합마다 다르므로 이벤트 제목과 메시지를 검토하여 영향을 받는 목적지를 식별하세요.
- 이메일 알림은 이러한 이벤트를 생성하지 않습니다.

### Opsgenie 다중 알림 {#opsgenie-multi-notifications}

모니터에서 여러 `@opsgenie-[...]` 알림을 사용하는 경우, 해당 알림을 동일한 별칭으로 Opsgenie에 전송합니다. [Opsgenie 기능][19]으로 인해 Opsgenie는 중복으로 간주되는 항목을 삭제합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/monitors/configuration/?tabs=thresholdalert#no-data
[2]: /ko/monitors/status/#history
[3]: /ko/monitors/guide/monitor-arithmetic-and-sparse-metrics/
[4]: /ko/monitors/configuration/?tabs=thresholdalert#auto-resolve
[5]: /ko/monitors/configuration/?tabs=thresholdalert#set-alert-conditions
[6]: /ko/monitors/types
[7]: /ko/monitors/guide/as-count-in-monitor-evaluations/
[8]: /ko/monitors/guide/recovery-thresholds/#behavior
[9]: /ko/monitors/guide/why-did-my-monitor-settings-change-not-take-effect
[10]: /ko/monitors/configuration/?tabs=thresholdalert#new-group-delay
[11]: /ko/monitors/configuration/?tabs=thresholdalert#evaluation-delay
[12]: /ko/integrations/faq/cloud-metric-delay/
[13]: /ko/monitors/guide/reduce-alert-flapping/
[14]: /ko/monitors/guide/suppress-alert-with-downtimes/
[15]: /ko/monitors/notify/variables/?tab=is_alert&tabs=is_alert#template-variables
[16]: /ko/monitors/notify/variables/?tab=is_alert&tabs=is_alert#conditional-variables
[17]: /ko/account_management/#preferences
[18]: /ko/events/explorer/
[19]: https://docs.opsgenie.com/docs/alert-deduplication
[20]: /ko/notebooks
[21]: /ko/dashboards/functions/rollup/#rollups-in-monitors
[22]: /ko/monitors/guide/monitor_aggregators/
[23]: /ko/monitors/configuration/?tab=thresholdalert#group-retention-time