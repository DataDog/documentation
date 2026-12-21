---
description: Spike Protection 프로세서를 사용하여 예상치 못한 로그 볼륨 급증을 감지하고 급증하는 그룹의 로그를 삭제, 유지
  또는 라우팅하는 방법을 알아보세요.
disable_toc: false
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Spike Protection 프로세서
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="미리 보기에 참여하세요!" >}}
Spike Protection 프로세서는 미리 보기 상태입니다. 액세스 권한을 요청하려면 계정 관리자에게 문의하세요.
{{< /callout >}}

## 개요 {#overview}

Spike Protection 프로세서는 예상치 못한 로그 볼륨 급증을 감지하고 급증이 지속되는 동안 로그를 처리합니다. 이 프로세서는 고정된 제한 대신 일치하는 로그로 구성된 각 그룹의 현재 로그 볼륨을 지난 24시간 동안의 해당 그룹 로그 볼륨과 비교합니다. 볼륨이 비정상적으로 높으면 프로세서는 구성된 스파이크 작업을 적용합니다: 즉, 로그를 삭제하거나, 유지하거나, 오버플로 대상으로 보냅니다.

이 프로세서를 사용하여 서비스가 오류 루프에 빠지거나 디버그 로깅이 잘못 구성된 경우와 같이 갑작스러운 로그 급증 시 대상을 보호하고 비용을 제어하세요. 일일 고정 제한으로 볼륨을 제한하려면 대신 [Quota 프로세서][1]를 사용하세요.

**참고**: Spike Protection 프로세서에는 Worker 버전 2.24.1 이상이 필요합니다.

### 제한 {#limits}

각 파이프라인은 최대 1,000개의 로그 그룹을 버킷으로 추적할 수 있습니다. 파이프라인에 여러 Spike Protection 프로세서가 있는 경우, 해당 로그 그룹은 이 제한을 공유합니다. 파이프라인이 이 제한에 도달하면 각 프로세서는 새로운 로그 그룹의 로그에 스파이크 작업을 적용합니다.

## 설정 {#setup}

Spike Protection 프로세서를 설정하려면 다음 단계를 따릅니다.

1. {{< ui >}}filter query{{< /ui >}}를 정의합니다. 자세한 내용은 [검색 구문][2]을 참조하세요.
    - 지정된 필터 쿼리와 일치하는 로그만 스파이크 평가 대상이 됩니다.
    - 필터 쿼리와 일치하지 않거나 일치하더라도 로그 볼륨이 급증하는 그룹에 속하지 않는 로그는 파이프라인의 다음 단계로 전송됩니다.
1. {{< ui >}}Configure spike groups{{< /ui >}} 버튼을 클릭합니다.
1. {{< ui >}}Group by attributes{{< /ui >}} 필드에서 로그를 그룹화할 최대 5개의 속성을 선택하거나 입력합니다. 기본 속성은 `service` 및 `status`입니다.
    - 속성을 선택하지 않으면 프로세서가 일치하는 모든 로그를 단일 그룹으로 추적합니다. 자세한 내용은 [Group by 예시](#group-by-example) 섹션을 참조하세요.
1. {{< ui >}}Always keep error logs{{< /ui >}} 기능을 활성화된 상태로 두면 급증하는 상황에서도 다음 상태 값 중 하나를 가진 로그가 삭제되거나 경로가 변경되지 않습니다.
    - `error`
    - `critical`
    - `alert`
    - `emergency`
    - **참고**: 이 옵션을 사용하려면 `status` 속성이 그룹화 기준 속성 중 하나여야 합니다.
1. (선택 사항) {{< ui >}}Spike threshold{{< /ui >}} 필드에 급증으로 간주할 평균 이상의 표준 편차 수를 입력합니다. 기본값은 5입니다. 더 작은 급증을 감지하려면 더 낮은 값을 사용합니다.
1. (선택 사항) {{< ui >}}Minimum threshold{{< /ui >}} 필드에 급증을 감지하지 않을 볼륨의 임계값을 입력하고 단위를 선택합니다. 기본값은 100 GB입니다.
1. 그룹화 기준 속성을 사용하는 경우 {{< ui >}}Logs missing a group-by attribute{{< /ui >}} 드롭다운 메뉴에서 속성이 누락된 로그를 처리하는 방법을 선택합니다.
    - {{< ui >}}Group logs into a single default bucket{{< /ui >}}: 하나 이상의 속성이 누락된 로그를 단일 로그 그룹으로 추적하고 해당 그룹을 기준선과 비교하여 평가합니다.
    - {{< ui >}}Ignore (never treated as a spike){{< /ui >}}: 하나 이상의 속성이 누락된 로그를 평가하지 않고 파이프라인의 다음 단계로 보냅니다.
1. {{< ui >}}Where to route a spike{{< /ui >}} 드롭다운 메뉴에서 급증하는 그룹의 로그를 처리할 방법을 선택합니다.
    - {{< ui >}}Drop events{{< /ui >}}: 로그를 삭제합니다.
    - {{< ui >}}Keep (route to destination){{< /ui >}}: 로그를 파이프라인의 다음 단계로 보냅니다. 급증에 조치를 취하지 않고 모니터링하려면 이 옵션을 사용하세요.
    - {{< ui >}}Send to overflow destination{{< /ui >}}: 로그를 오버플로 대상으로 보냅니다. [Amazon S3][3], [Azure Blob Storage][4] 또는 [Google Cloud Storage][5]에 대한 설정 지침을 참조하세요.
1. {{< ui >}}Done{{< /ui >}}을 클릭합니다.

### 그룹화 기준 예시 {#group-by-example}

로그를 `service`, `status` 및 `env`을 기준으로 그룹화하면 프로세서는 다음과 같은 각 값 조합에 대해 별도의 기준선을 추적합니다.

`env:prod` 및 `status:info`이 결합된 - `service:checkout`
`env:prod` 및 `status:error`이 결합된 - `service:checkout`
`env:dev` 및 `status:info`이 결합된 - `service:checkout`
`env:dev` 및 `status:error`이 결합된 - `service:checkout`

`prod` 환경의 `checkout` 서비스가 평소보다 50배 많은 `info` 로그를 보내기 시작하면 `service:checkout`, `env:prod`, `status:info` 그룹에서만 급증이 발생합니다. 프로세서는 다음 그룹의 로그를 포함하여 파이프라인의 다음 단계로 다른 모든 그룹의 로그를 계속 보냅니다.

`env:prod` 및 `status:error`가 포함된 - `service:checkout`
`env:dev` 및 `status:info`가 포함된 - `service:checkout`
`env:dev` 및 `status:error`가 포함된 - `service:checkout`

{{< ui >}}Logs missing a group-by attribute{{< /ui >}} 옵션은 프로세서가 필터 쿼리와 일치하지만 구성된 그룹화 기준 속성 중 하나 이상이 누락된 로그를 처리하는 방법을 결정합니다.

## 스파이크 관리{#manage-spikes}

파이프라인을 배포한 후 각 그룹에 대한 스파이크를 보고 관리할 수 있습니다.

1. [Observability Pipelines][7]로 이동합니다.
1. 파이프라인을 선택하고 {{< ui >}}Edit Pipeline{{< /ui >}}를 클릭합니다.
1. Spike Protection 프로세서의 아래쪽 화살표를 클릭하여 확장합니다.
1. {{< ui >}}Manage spikes{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Spike Details{{< /ui >}} 탭을 클릭하여 추적된 로그 그룹, 상태 및 현재 스파이크가 시작된 시간을 확인합니다. 자세한 내용은 [로그 그룹 상태](#log-group-status) 섹션을 참조하세요.
1. 로그 그룹을 클릭하여 그래프를 확인합니다.
    - {{< ui >}}Bucket volume{{< /ui >}}: 그룹이 수신하는 로그의 볼륨(바이트 단위)입니다. 그룹이 스파이크에 얼마나 근접했는지 확인하는 데 사용합니다.
    - {{< ui >}}Events spike protected{{< /ui >}}: 그룹에서 스파이크가 발생한 동안 프로세서가 처리한 로그 수입니다.
1. 음소거 아이콘을 클릭하여 스파이크를 해제하거나 휴지통 아이콘을 클릭하여 삭제합니다. 자세한 내용은 [스파이크 해제 또는 삭제](#dismiss-or-delete-a-spike) 섹션을 참조하세요.

### 로그 그룹 상태 {#log-group-status}

각 로그 그룹은 다음 상태 중 하나를 가집니다.

- {{< ui >}}Active{{< /ui >}}: 로그 그룹이 스파이크 중이며 스파이크 작업이 해당 로그에 적용됩니다.
- {{< ui >}}Dismissed{{< /ui >}}: 스파이크가 해제되었으므로 스파이크가 지속되는 동안에는 해당 그룹의 로그에 스파이크 작업이 적용되지 않습니다. 자세한 내용은 [프로세서 작동 방식](#how-the-processor-works) 섹션을 참조하세요.
- {{< ui >}}Not triggered{{< /ui >}}: 로그 그룹이 스파이크 중이 아닙니다.

### 스파이크 해제 또는 삭제 {#dismiss-or-delete-a-spike}

스파이크 중인 그룹에 대해 다음 작업을 수행할 수 있습니다.

- {{< ui >}}Dismiss{{< /ui >}}: 로그 그룹에 스파이크 작업을 적용하는 것을 즉시 중단합니다. 볼륨 증가가 예상되는 경우와 같은 오탐지 상황에서 이 작업을 사용하세요. 그룹의 볼륨이 기준치를 계속 초과하더라도 스파이크 작업은 스파이크가 트리거된 후 12시간이 지나 만료될 때까지 해제된 상태로 유지됩니다.
- {{< ui >}}Delete{{< /ui >}}: 스파이크 이벤트를 제거합니다. 프로세서가 로그 그룹을 기준치와 다시 비교 평가하며, 볼륨이 임계값을 초과하면 즉시 해당 그룹에서 다시 스파이크가 발생할 수 있습니다.

## 스파이크 및 로그 그룹 사용량 모니터링 {#monitor-spikes-and-log-group-usage}

Spike Protection 프로세서에는 다음과 같은 기본 모니터가 포함되어 있습니다.

- **Observability Pipelines Spike Protection Bucket Usage**: 로그 그룹에 사용된 버킷 수를 추적하고 사용량이 1,000개 버킷 제한에 가까워지면 알림을 보냅니다. 자세한 내용은 [제한](#limits) 섹션을 참조하세요.
- **Observability Pipelines Spike Protection 트리거됨**: 로그 그룹이 구성된 스파이크 임계값을 초과하면 알림을 보냅니다.

기본 모니터를 활성화하려면 다음을 수행합니다.

1. [Observability Pipelines][7]로 이동합니다.
1. 파이프라인에 대해 {{< ui >}}Enable monitors{{< /ui >}}을 클릭합니다.
1. {{< ui >}}Start{{< /ui >}}를 클릭하여 제안된 사용 사례 중 하나에 대해 모니터링을 설정합니다.<br>
    새 메트릭 모니터 페이지는 선택한 사용 케이스를 기반으로 구성됩니다. 구성을 업데이트하여 추가로 사용자 지정할 수 있습니다. 자세한 내용은 [메트릭 모니터 설명서][8]를 참조하세요.

## 상태 메트릭 {#health-metrics}

모든 프로세서에서 내보내는 메트릭에 대한 자세한 내용은 [프로세서 버퍼 메트릭][6]을 참조하세요.

### Spike Protection 메트릭 {#spike-protection-metrics}

다음 메트릭은 Spike Protection 프로세서 전용입니다.

`pipelines.spike_protection_triggered_events_total`
: **설명**: 그룹에서 스파이크가 발생하는 동안 수신된 이벤트 수입니다. `spike_name` 및 `partition` 태그를 사용하여 Spike Protection 프로세서 및 그룹별로 필터링하거나 그룹화합니다. `partition` 태그 값은 `service:checkout_and_status:_info_and_env:_prod`와 같은 로그 그룹의 그룹화 속성에 해당합니다.
: **메트릭 유형**: 개수

`pipelines.spike_protection_bucket_event_bytes_total`
: **설명**: 각 그룹에 대해 평가된 이벤트의 크기(바이트 단위)입니다. `spike_name` 및 `partition` 태그를 사용하여 Spike Protection 프로세서 및 그룹별로 필터링하거나 그룹화합니다. `partition` 태그 값은 `service:checkout_and_status:_info_and_env:_prod`과 같은 로그 그룹의 그룹화 속성에 해당합니다.
: **메트릭 유형**: 개수

`pipelines.spike_protection_overflow_destination_sent_events_total`
: **설명**: 오버플로 대상으로 라우팅된 이벤트 수입니다. `reason` 태그의 가능한 값:<br>- `spike_active`: 스파이크가 발생하는 그룹의 이벤트입니다.<br>- `too_many_buckets`: 파이프라인이 로그 그룹 제한에 도달한 후 생성된 새 로그 그룹의 이벤트입니다.
: **메트릭 유형**: 개수

`pipelines.spike_protection_buckets_count`
: **설명**: 파이프라인에서 추적되는 로그 그룹 수입니다.
: **메트릭 유형**: 게이지

`pipelines.spike_protection_buckets_usage`
: **설명**: 파이프라인에서 추적되는 로그 그룹 수를 그룹 한도 대비 백분율로 나타낸 값입니다. 값은 `0`에서 `100` 사이입니다. 자세한 내용은 [제한](#limits) 섹션을 참조하세요.
: **메트릭 유형**: 게이지

## 프로세서 작동 방식 {#how-the-processor-works}

Spike Protection 프로세서는 다음과 같이 로그 볼륨 스파이크를 감지하고 대응합니다.

1. 프로세서는 필터 쿼리와 일치하는 로그를 `service` 및 `status`와 같은 구성된 그룹화 속성별로 그룹화합니다. 각 속성 값의 고유한 조합은 자체 기준선으로 별도 추적됩니다.
1. 각 로그 그룹에 대해 프로세서는 이전 24시간 동안의 1시간 간격에 걸친 평균 로그 볼륨과 표준 편차를 계산합니다.
1. 다음 두 조건이 모두 충족되면 그룹이 스파이크 상태가 됩니다.
    - 그룹의 로그 볼륨이 평균보다 구성된 표준 편차 배수(스파이크 임계값)를 초과하여 높습니다. 기본 임계값은 표준 편차의 5배입니다.
    - 그룹의 로그 볼륨이 구성된 최소 임계값보다 높습니다. 기본 최소 임계값은 100GB입니다.
1. 로그 그룹이 스파이크 상태이면 프로세서는 해당 그룹의 로그에 {{< ui >}}Where to route a spike{{< /ui >}}에서 선택한 작업을 적용합니다. 스파이크 상태가 아닌 그룹의 로그는 영향을 받지 않습니다. 자세한 내용은 [Group by 예제](#group-by-example) 섹션을 참조하세요.
1. 스파이크가 트리거된 후에는 그룹의 볼륨이 기준선으로 돌아오더라도 12시간 동안 활성 상태가 유지됩니다. 스파이크가 만료되면 프로세서가 그룹을 기준선과 다시 비교하여 평가하고 볼륨이 여전히 비정상적으로 높으면 새로운 스파이크를 트리거합니다. 스파이크 작업을 더 빨리 중지하려면 스파이크를 해제하세요. 자세한 내용은 [스파이크 해제 또는 삭제](#dismiss-or-delete-a-spike) 섹션을 참조하세요.

{{< img src="observability_pipelines/processors/spike_protection_flow.png" alt="Spike Protection 프로세서가 로그를 필터링하고, 그룹의 스파이크 여부를 확인하고, 스파이크 작업을 적용하는 방법에 대한 순서도입니다." style="width:60%;" >}}

**참고**:

- 새 로그 그룹의 경우 스파이크를 감지하려면 약 5시간의 기록이 필요합니다.
- Workers는 약 15초마다 로그 볼륨과 스파이크 상태를 동기화합니다. 결과적으로 감지된 스파이크가 모든 Workers에 적용되는 데 최대 15초가 걸릴 수 있습니다.

[1]: /ko/observability_pipelines/processors/quota/
[2]: /ko/observability_pipelines/search_syntax/logs/
[3]: /ko/observability_pipelines/destinations/datadog_archives/
[4]: /ko/observability_pipelines/destinations/azure_storage/
[5]: /ko/observability_pipelines/destinations/google_cloud_storage/
[6]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=processors#component-metrics
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /ko/monitors/types/metric/