---
description: 공통 설정, 권한, 이상 경보 및 메트릭 경보를 포함한 모니터 API 구성 옵션의 포괄적인 참조
title: 모니터 API 옵션
---
이 가이드는 [Monitors API][7]를 통해 모니터를 구성할 때 사용할 수 있는 옵션을 설명합니다. 다음과 같은 옵션을 다룹니다: 
- 모든 모니터 유형에 공통적으로 적용됩니다.
- 편집 권한을 제어합니다.
- 메트릭, 이상, 로그, 서비스 확인, Synthetic 테스트 모니터와 같은 특정 모니터 유형에만 적용됩니다.

## 공통 옵션 {#common-options}

`silenced`
: **사용 중단**: v1 다운타임만 표시합니다. 대신 [Downtimes API][6]를 사용하세요.<br>
**기본값**: `null`<br>
범위를 타임스탬프에 대응시키는 딕셔너리이며, 영구적으로 음소거하려면 `null`을 사용합니다.

  **예시**: `{'*': null}`은 모든 것을 음소거하며, `{'role:db': 1412798116}`은 해당 타임스탬프까지 `role:db`를 음소거합니다.

`new_host_delay`
: **사용 중단**: 대신 `new_group_delay`을 사용하세요.<br>
**기본값**: `300`<br>
모니터 결과를 평가하기 전에 호스트가 부팅할 수 있도록 허용하는 시간(초)입니다.

`new_group_delay`
: **기본값**: `60`<br>
새 그룹에 대해 경보를 보내기 전까지의 시간(초)으로, 새 애플리케이션이나 컨테이너가 시작될 시간을 제공합니다. 음수가 아닌 정수입니다. 시작 시 CPU가 급증하는 컨테이너와 같이 새로 생성된 그룹화 값에 대한 경보를 방지합니다.

`notify_no_data`
: **기본값**: `false`<br>
데이터 보고가 중지되었을 때 모니터가 알림을 보낼지 여부를 나타내는 부울 값입니다.

`no_data_timeframe`
: **기본값**: `null`<br>
데이터 보고가 중지된 후 모니터가 알림을 보내기까지의 시간(분)입니다.<br>
권장 사항: 쿼리 경보의 경우 모니터 시간 프레임의 2배, 서비스 확인의 경우 2분입니다.

`timeout_h`
: **기본값**: `null`<br>
모니터가 트리거된 상태에서 자동 해결되기까지 데이터가 없는 시간(시간)입니다.<br>
범위: 0-24.

`renotify_interval`
: **기본값**: `null`<br>
해결되지 않은 경우 마지막 알림 후 모니터가 재알림을 보내기까지의 시간(분)입니다.

`renotify_statuses`
: **기본값**: `null`<br>
재알림을 트리거하는 상태입니다. `renotify_interval`이 설정된 경우 기본값은 `alert` 및 `no data`입니다.

`renotify_occurrences`
: **기본값**: `null`<br>
`renotify_interval`에서 보낼 재알림 횟수입니다.<br>
`renotify_interval`가 필요합니다.

`escalation_message`
: **기본값**: `null`<br>
재알림에 포함할 메시지입니다. `@username`을 지원합니다.<br>
`renotify_interval`가 필요합니다.

`notify_audit`
: **기본값**: `false`<br>
태그된 사용자에게 모니터 변경 사항을 알릴지 여부를 나타내는 부울 값입니다.

`notify_by`
: **기본값**: `null`<br>
그룹화된 모니터의 경고 세분성을 제어하는 태그입니다. 쿼리의 그룹화 태그 하위 집합이어야 합니다. 단순 경고로 알리려면 `["*"]` 값으로 설정하세요.

`notification_preset_name`
: **기본값**: `show_all`<br>
쿼리나 알림 핸들 등 알림에 포함할 추가 콘텐츠의 양을 제어합니다. `show_all`, `hide_query`, `hide_handles`, `hide_all`, `hide_query_and_handles`, `show_only_snapshot`, `hide_handles_and_footer` 중 하나입니다.

`include_tags`
: **기본값**: `true`<br>
알림 제목에 트리거 태그를 포함할지 여부를 나타내는 부울 값입니다.<br>
**예**: `true`의 결과는 `[Triggered on {host:h1}] Monitor Title`이며, `false`의 결과는 `[Triggered] Monitor Title`입니다.

`evaluation_delay`
: **기본값**: `null`<br>
평가를 지연할 시간(초)입니다. AWS CloudWatch와 같이 백필된 데이터 소스에 유용합니다. 대부분의 모니터 유형에서 사용할 수 있으며, 번 레이트(burn rate) 경고 외의 SLO 모니터에서는 지원되지 않습니다.

## 권한 옵션 {#permissions-options}

`restricted_roles`
: 모니터 편집이 허용된 역할의 UUID를 나열하는 배열입니다. 모니터 편집 권한에는 모니터 구성 업데이트, 모니터 삭제, 그리고 원하는 기간만큼 모니터 음소거가 포함됩니다. [Roles API][1]에서 역할 UUID를 가져옵니다.

**참고**: [Restriction Policies][5]를 사용하여 역할 외에도 [Teams][4] 및 사용자를 기반으로 모니터에 대한 권한을 설정할 수 있습니다. 모니터 권한 제한에 대한 자세한 내용은 [전용 가이드][2]를 참조하세요.

## 모니터 유형별 옵션 {#options-by-monitor-type}

{{% collapse-content title="이상 옵션" level="h3" %}}

_이 옵션은 이상 모니터에만 적용되며 다른 모니터 유형에서는 무시됩니다._

`threshold_windows`
: `recovery_window` 및 `trigger_window`을(를) 포함하는 사전입니다.

  - `recovery_window`: 경보가 복구되기 전에 이상 메트릭이 정상 상태를 유지해야 하는 시간입니다.
  - `trigger_window`: 경보가 트리거되기 전에 메트릭이 이상 상태를 유지해야 하는 시간입니다.

  **예시**: `{'threshold_windows': {'recovery_window': 'last_15m', 'trigger_window': 'last_15m'}}`

{{% /collapse-content %}}

{{% collapse-content title="메트릭 경보 옵션" level="h3" %}}

_이 옵션은 메트릭 경보에만 적용됩니다._

`thresholds`
: 임계값 유형별 임계값을 포함하는 사전입니다. 메트릭 경보에는: *critical* 및 *warning*이라는 두 가지 임계값 유형이 있습니다. *Critical*은 쿼리에 정의되어 있지만 이 옵션에서 지정할 수도 있습니다. *Warning* 임계값은 thresholds 옵션을 사용해서만 지정할 수 있습니다. 모니터에 [복구 임계값][3]을 사용하려면 `critical_recovery` 및 `warning_recovery` 속성을 사용하세요.

  **예시**: `{'critical': 90, 'warning': 80,  'critical_recovery': 70, 'warning_recovery': 50}`

`require_full_window`
: **기본값**: `false`<br>
이 모니터가 평가되기 전에 전체 데이터 창이 필요한지 여부를 나타내는 부울 값입니다. Datadog은 희소 메트릭의 경우 이를 `false` 값으로 설정할 것을 권장하며, 그렇지 않으면 일부 평가를 건너뜁니다.

{{% /collapse-content %}}

{{% collapse-content title="서비스 확인 옵션" level="h3" %}}

_이 옵션은 서비스 확인에만 적용되며 다른 모니터 유형에서는 무시됩니다._

`thresholds`
: 상태별 임계값 사전입니다. 서비스 확인은 여러 임계값을 가질 수 있으므로 쿼리에 직접 정의되지 않습니다.

  **예시**: `{'ok': 1, 'critical': 1, 'warning': 1}`

{{% /collapse-content %}}

{{% collapse-content title="로그 경보 옵션" level="h3" %}}

_이 옵션은 로그 경보에만 적용됩니다._

`aggregation`
: `type`, `metric`, `groupBy`의 사전입니다.

  **예시**: `{"metric": "count","type": "count","groupBy": "core_service"}`

  - `type`: 지원되는 유형은 `count`, `cardinality`, `avg`의 세 가지입니다.
  - `metric`: `cardinality`의 경우, 패싯의 이름을 사용합니다. `avg`의 경우, 메트릭의 이름을 사용합니다. `count`의 경우, `count`을 메트릭으로 설정합니다.
  - `groupBy`: 그룹화할 패싯의 이름입니다.

`enable_logs_sample`
: **기본값**: `false`<br>
알림 메시지에 샘플이나 값을 추가하기 위한 부울 값입니다.

{{% /collapse-content %}}

{{% collapse-content title="Synthetic 테스트 모니터 옵션" level="h3" %}}

_이 옵션은 Synthetic 테스트 모니터에만 적용됩니다._

`min_failure_duration`
: **기본값**: `0`<br>
테스트가 실패 상태로 유지된 후 경보가 발생하기까지의 시간(초)입니다. 최대값: `7200`.

`min_location_failed`
: **기본값**: `1`<br>
`min_failure_duration` 기간 동안 경보가 발생하기 전에 동시에 실패 상태여야 하는 테스트 위치의 최소 개수입니다. 고급 알림 규칙의 일부로 `min_failure_duration`와 함께 사용됩니다.

{{% /collapse-content %}}

{{% collapse-content title="APM Trace Analytics, Audit Trail, CI, Error Tracking, 이벤트, 로그 및 RUM 모니터 옵션" level="h3" %}}

_이 옵션은 이 섹션 제목에 나열된 모니터 유형에만 적용됩니다._

`thresholds`
: 임계값 유형별 임계값 사전: `critical`, `warning`, `critical_recovery` 및 `warning_recovery`. *Critical*은 쿼리에 정의되지만 이 옵션에서도 지정할 수 있습니다. 모니터에 [복구 임계값][3]을 사용하려면 `critical_recovery` 및 `warning_recovery`을 설정합니다.

  **예시**: `{'critical': 100, 'warning': 80, 'critical_recovery': 70, 'warning_recovery': 50}`

`group_retention_duration`
: 데이터가 누락된 그룹이 모니터 상태에서 삭제되기까지의 시간 스팬입니다. 최소값: 1시간. 최대값: 72시간.

  **예시 값**: `60m`, `1h`, `2d`.

`on_missing_data`
: 평가 결과 데이터 포인트가 없을 때 그룹이나 모니터가 작동하는 방식을 제어합니다. 기본 동작은 쿼리 유형에 따라 달라서, 카운트 쿼리를 사용하는 모니터는 빈 평가를 `0`에 해당하는 것으로 처리하여 임계값 조건과 비교하고, 게이지, 측정 또는 비율과 같은 다른 쿼리 유형을 사용하는 모니터는 마지막으로 알려진 상태를 표시합니다. `default`, `show_no_data`, `show_and_notify_no_data` 또는 `resolve` 중 하나입니다.

`enable_samples`
: 모니터가 트리거될 때 샘플 목록을 보낼지 여부를 결정하는 부울 값입니다. CI 테스트 및 CI 파이프라인 모니터에서만 사용할 수 있습니다.

{{% /collapse-content %}}

[1]: /ko/api/latest/roles/
[2]: /ko/monitors/guide/how-to-set-up-rbac-for-monitors/
[3]: /ko/monitors/guide/recovery-thresholds/
[4]: /ko/account_management/teams/
[5]: /ko/api/latest/restriction-policies/
[6]: /ko/api/latest/downtimes/
[7]: /ko/api/latest/monitors/