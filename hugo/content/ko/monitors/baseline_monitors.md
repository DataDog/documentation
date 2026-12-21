---
description: Datadog이 서비스 진입점을 위한 APM 모니터를 생성, 조정 및 제거하는 방법을 알아보세요.
further_reading:
- link: /monitors/types/apm/
  tag: 설명서
  text: APM 모니터
- link: /monitors/draft/
  tag: 설명서
  text: Draft Monitors
- link: /monitors/notify/notification_rules/
  tag: 설명서
  text: 모니터 알림 규칙
- link: /monitors/guide/baseline-monitors-and-bits-detection/
  tag: 가이드
  text: Baseline Monitors와 Bits Detection 비교
title: Baseline Monitors
---
{{< callout url="https://www.datadoghq.com/product-preview/baseline-monitors/" header="false" >}}
  Baseline Monitors 기능은 미리 보기 상태입니다. 이 기능에 관심이 있다면 양식을 작성하여 액세스 권한을 요청하세요.
{{< /callout >}}

## 개요 {#overview}

Baseline Monitors를 사용하면 범위 내의 모든 APM 서비스에 표준 모니터 세트가 제공됩니다. Datadog은 모니터를 생성하고, 각 서비스의 프로덕션 동작에 따라 임계값을 설정하며, 서비스 변경 사항에 맞춰 최신 상태로 유지합니다.

서비스의 각 진입점에 대해 Datadog은 세 개의 APM 모니터를 생성합니다.

| 모니터 | 신호 | 경고하는 조건 |
|---|---|---|
| 높은 오류율 | 오류 | 진입점의 오류율이 임계값을 초과합니다. |
| 높은 지연 시간 | 지연 시간 | 진입점의 지연 시간이 임계값을 초과합니다. |
| 낮은 트래픽 | 요청 | 진입점의 요청률이 임계값 미만으로 떨어집니다. |

진입점은 서비스 외부에서 요청이 들어오는 서버 또는 소비자 작업(`span.kind:server` 또는 `span.kind:consumer`)입니다. Datadog은 상태 확인과 7일 동안 요청을 700건 미만으로 받은 진입점을 건너뜁니다.

Datadog은 귀하의 팀이 생성한 모니터를 변경하거나 삭제하지 않습니다. Datadog은 동일한 서비스, 진입점 및 환경에 대해 귀하의 모니터 중 하나가 이미 해당 신호를 다루고 있는 경우 신호를 건너뜁니다.

## Baseline Monitors 설정 {#set-up-baseline-monitors}

Monitors Read(`monitors_read`) 권한이 있는 사람은 누구나 Baseline Monitors 설정을 볼 수 있습니다. 설정을 변경하려면 Monitors Write(`monitors_write`) 또는 Monitor Configuration Policy Write(`monitor_config_policy_write`) 권한이 필요합니다.

### Baseline Monitors 활성화 {#enable-baseline-monitors}

1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Automation & Agents{{< /ui >}}][1]로 이동합니다.
1. {{< ui >}}Enable Baseline Monitors{{< /ui >}} 토글을 클릭합니다.
1. {{< ui >}}Coverage{{< /ui >}} 아래에서 Datadog이 Baseline Monitors를 생성할 위치를 선택합니다.
   - {{< ui >}}Entire organization{{< /ui >}}: 새로운 서비스를 포함한 모든 APM 서비스.
   - {{< ui >}}Specific teams and services{{< /ui >}}: 추가하는 팀과 서비스만 해당됩니다. 팀은 서비스 정의에서 해당 팀이 소유한 모든 서비스를 포함합니다.
1.  {{< ui >}}Environments{{< /ui >}} 아래에서 최소 하나의 환경이 선택되었는지 확인합니다. [환경 선택](#choose-environments)을 참조하세요.

Datadog은 약 1시간 이내에 첫 번째 모니터를 생성합니다.

### 환경 선택 {#choose-environments}

Datadog은 선택한 환경에서만 Baseline Monitors를 생성합니다. 서비스가 데이터를 보고하는 각 환경마다 고유한 모니터 세트가 생성됩니다.

<div class="alert alert-warning">Datadog은 최소 하나의 환경을 선택할 때까지 Baseline Monitors를 생성하지 않습니다.</div>

처음 Baseline Monitors를 활성화하면 Datadog은 `prod`, `production`, `prd`을 선택하지만, 서비스가 데이터를 보고하는 환경만 선택됩니다. 서비스가 그중 어느 환경에서도 데이터를 보고하지 않으면 직접 환경을 추가하세요. 언제든지 환경을 추가하거나 제거할 수 있습니다. 환경을 제거하면 해당 환경의 Baseline Monitors가 삭제됩니다. [Baseline Monitors 삭제](#delete-baseline-monitors)를 참조하세요.

## Datadog이 Baseline Monitors를 관리하는 방법 {#how-datadog-manages-baseline-monitors}

Datadog은 매시간 활성화된 각 조직을 확인합니다. 각 검사에서 Datadog은 누락된 모니터를 생성하고, 기존 모니터를 조정하며, 더 이상 필요하지 않은 모니터를 삭제합니다.

### 모니터 생성 {#monitor-creation}

Datadog은 다음 조건이 모두 충족될 때만 진입점에 대한 모니터를 생성합니다.

- 서비스가 범위 내에 있습니다.
- 서비스가 [선택한 환경](#choose-environments) 중 하나에서 데이터를 보고합니다.
- 진입점이 지난 7일 동안 최소 700개의 요청(하루 약 100개)을 받았습니다.
- 기존 모니터 중 진입점에 대해 동일한 신호를 다루는 모니터가 없습니다.

각 모니터는 서비스, 진입점 및 환경으로 범위가 지정됩니다. 해당 메시지는 무슨 일이 일어나고 있는지 설명하고 서비스와 관련된 텔레메트리로 연결됩니다.

### 모니터 조정 {#monitor-tuning}

Datadog은 약 7일마다 각 초안 및 게시된 Baseline Monitors의 임계값을 확인합니다. Datadog은 다음 조건이 모두 충족될 때만 임계값을 변경합니다.

- 새로 권장되는 임계값이 현재 임계값과 20% 이상 차이가 납니다.
- Datadog은 새로운 권장 사항에 대해 높은 신뢰도를 가집니다.
- Datadog은 지난 7일 동안 해당 모니터의 임계값을 변경하지 않았습니다.
- 새 임계값은 Datadog이 모니터를 생성하기 전에 실행하는 것과 동일한 [노이즈 검사](#noise-protection)를 통과합니다.

Baseline Monitors의 경보 임계값을 편집하면 Datadog은 해당 모니터 조정을 중단합니다.

### 태그 정책 {#tag-policies}

조직에서 [모니터 태그 정책][2]을 사용하는 경우, Baseline Monitors는 각 서비스의 [서비스 정의][3]에서 필수 태그를 가져옵니다. 각 필수 태그를 정의의 `metadata.tags` 목록에 있는 허용된 값 중 하나로 설정합니다. 예를 들어 태그 정책에서 `cost-center` 태그를 요구하는 경우, 다음 정의는 `shopping-cart` 서비스의 모든 Baseline Monitors에 `cost-center:retail`을 추가합니다.

{{< code-block lang="yaml" filename="entity.datadog.yaml" >}}
apiVersion: v3
kind: service
metadata:
  name: shopping-cart
  owner: shopping-team
  tags:
    - cost-center:retail
{{< /code-block >}}

스키마 v2.2 이하를 사용하는 서비스 정의에는 `metadata` 섹션이 없습니다. 해당 정의에서는 최상위 `tags` 목록에 태그를 추가합니다. 전체 스키마는 [Entity Model][3]을 참조하세요.

서비스 정의가 다음 중 하나에 해당하면 Datadog은 필수 태그 없이 모니터를 생성합니다.

- 태그를 설정하지 않는 경우.
- 태그에 두 개 이상의 값을 설정하는 경우.
- 태그 정책에서 허용하지 않는 값을 설정하는 경우.

Datadog은 모니터를 생성한 후 초안을 포함한 모니터의 태그를 최신 상태로 유지합니다.

- 모니터에 필수 태그가 없는 경우, Datadog은 사용자가 삭제한 태그를 포함하여 해당 태그를 추가합니다.
- 서비스 정의에서 값을 변경하면, Datadog은 모니터의 태그를 업데이트합니다.
- 사용자가 모니터에 다른 값을 설정하면, Datadog은 사용자의 값을 유지합니다.

### 비활성화된 Baseline Monitors {#disabled-baseline-monitors}

Baseline Monitors를 비활성화하면 Datadog은 모니터 관리를 중단하지만, 모니터를 삭제하지는 않습니다. Datadog은 Baseline Monitors의 생성, 조정, 삭제를 중단하고 노이즈가 많은 모니터를 초안으로 이동하는 작업도 중단합니다. 기존 모니터는 계속 평가를 수행하며, 게시된 모니터는 계속 알림을 보냅니다.

Baseline Monitors를 다시 활성화하면 Datadog은 다음 실행 시 모니터 관리를 재개합니다.

모니터를 제거하려면 Baseline Monitors를 비활성화하기 전에 삭제합니다. [Baseline Monitors 삭제](#delete-baseline-monitors)를 참조하세요.

## Baseline Monitors 삭제 {#delete-baseline-monitors}

Baseline Monitors를 직접 삭제할 수는 없습니다. Datadog은 Baseline Monitors가 범위를 벗어나거나 해당 서비스와 일치하지 않게 되면 이를 삭제합니다. Datadog은 팀에서 생성한 모니터를 절대 삭제하지 않습니다.

### 범위 축소{#reduce-the-scope}

Datadog이 Baseline Monitor를 삭제하게 하려면 Baseline Monitor를 활성화된 상태로 유지하고 범위를 축소합니다. Datadog은 다음 실행 시 약 1시간 이내에 범위를 벗어난 모니터를 삭제합니다.

| 다음 항목의 모니터 삭제| 수행할 작업|
|---|---|
| 특정 환경| 환경을 제거합니다. |
| 모든 환경| 모든 환경을 제거합니다. Datadog이 모니터를 삭제한 후에는 Baseline Monitor를 비활성화할 수 있습니다. |
| 팀 또는 서비스| {{< ui >}}Specific teams and services{{< /ui >}} 선택 후 해당 팀 또는 서비스를 제거합니다. 목록에 있는 다른 팀이나 서비스가 여전히 포함하는 서비스는 모니터를 유지합니다. |
| 나열하지 않은 모든 팀 및 서비스| {{< ui >}}Entire organization{{< /ui >}}에서 {{< ui >}}Specific teams and services{{< /ui >}}로 전환합니다. |

### 자동 삭제{#automatic-deletion}

또한 Datadog은 다음과 같은 경우 Baseline Monitor를 삭제합니다.

- 진입점이 트래픽 수신을 중단합니다.
- 모니터가 **No Data** 상태로 7일 넘게 유지됩니다.
- 모니터가 더 이상 서비스, 진입점 또는 환경과 일치하지 않습니다. 예를 들어, 사용자가 쿼리 범위에서 `service` 또는 `env` 태그를 제거하는 경우입니다.

## 알림 {#notifications}

### 초안 및 게시된 모니터{#draft-and-published-monitors}

Baseline Monitor는 **초안**이거나 **게시됨** 상태입니다. 초안 및 게시된 모니터 모두 쿼리를 평가하고 상태를 표시하지만, 게시된 모니터만 알림을 보냅니다.

기본적으로 Datadog은 모든 Baseline Monitor를 초안으로 생성합니다. 모니터를 검토한 뒤 알림을 보내고 싶을 때 게시하십시오.

### 노이즈 보호 {#noise-protection}

Datadog은 모니터를 생성하기 전에 지난 7일간의 데이터를 대상으로 해당 모니터를 재실행합니다. 해당 기간에 모니터가 다음 중 하나에 해당했을 것으로 나타나면 Datadog은 모니터를 초안으로 생성합니다.

- 경보 상태로 3회를 초과하여 전환된 경우.
- 전체 시간의 10%를 초과하는 동안 경보 상태였던 경우.
- 기간 종료 시점에 경보 상태였던 경우.

Datadog은 게시된 Baseline Monitor도 시간이 지남에 따라 확인합니다. 게시된 모니터가 너무 많은 노이즈를 발생시키면 Datadog은 먼저 새로운 임계값을 시도합니다. 새로운 임계값으로도 노이즈가 해결되지 않으면 Datadog은 모니터를 초안으로 이동시켜 알림 전송을 중단합니다. 모니터와 해당 기록은 계속 검토할 수 있습니다. 사용자가 게시, 편집 또는 음소거한 모니터는 Datadog이 절대 초안으로 이동하지 않습니다.

### 경보 라우팅 {#alert-routing}

모든 Baseline Monitor에는 `managed_monitor:true` 태그가 있습니다. Baseline Monitor를 활성화하면 Datadog은 이 태그와 일치하는 [모니터 알림 규칙][5]을 하나 생성합니다. 이 규칙은 각 경보를 해당 모니터 팀의 알림 채널로 보냅니다.

Baseline Monitor 경보 수신:

1. [서비스 정의][3]에서 각 서비스에 소유 팀을 할당합니다.
1. [Teams][6]에서 각 팀의 알림 채널을 구성합니다.

모니터 팀에 알림 채널이 없으면 경보가 누구에게도 전송되지 않습니다.

조직의 모든 Baseline Monitor 알림을 중지하려면 Baseline 알림 규칙을 비활성화합니다. 규칙을 삭제하면 Datadog이 규칙을 다시 생성합니다.

## Baseline Monitor 찾기 {#find-baseline-monitors}

- [{{< ui >}}Automation & Agents{{< /ui >}}][1] 탭에서 각 팀, 서비스 및 환경별로 오류율, 지연 시간 및 트래픽 모니터 수가 표시됩니다. 수를 클릭하여 해당 모니터를 엽니다.
- [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}List{{< /ui >}}][7] 페이지에서 `tag:"managed_monitor:true"` 검색을 수행합니다.

**참고**: {{< ui >}}Automatically managed{{< /ui >}} 패싯의 {{< ui >}}Auto-managed{{< /ui >}} 값에는 Baseline Monitor, Bits Detection 모니터 및 Datadog이 관리하는 기타 모니터가 포함됩니다. Baseline Monitor만 보려면 태그 검색을 사용합니다.

## Baseline Monitor 편집 {#edit-baseline-monitors}

Datadog이 Baseline Monitor의 쿼리 및 평가 설정을 관리하므로 편집 양식에서 해당 필드가 잠깁니다. 변경할 수 있는 필드:

- 이름, 메시지, 태그 및 우선순위
- 초안 또는 게시 상태
- 경보 및 주의 임계값
- 쿼리 범위(필터 태그) 및 쿼리 그룹화 태그

잠긴 필드를 변경하려고 하면 Datadog이 업데이트를 거부합니다.

Datadog의 모니터 관리 방식에 영향을 주는 편집:

- **모든 편집**: Datadog은 더 이상 모니터를 초안 상태로 변경하지 않습니다. 초안을 게시하거나 모니터를 초안 상태로 변경하는 것은 편집으로 간주되지 않습니다.
- **경보 임계값**: Datadog은 모니터 조정을 중단합니다.
- **쿼리 범위**: 태그를 추가할 수 있습니다. `service` 또는 `env` 태그를 제거하면 Datadog은 모니터를 삭제하고 새 모니터를 생성합니다.

Baseline Monitor를 음소거하려면 [가동 중지][8]를 사용합니다.

## Baseline Monitor 및 Bits Detection {#baseline-monitors-and-bits-detection}

Bits Detection 또한 모니터를 자동으로 생성하며, 각 기능은 자체 모니터를 생성합니다. 두 기능이 모두 적용되는 엔드포인트는 두 세트의 모니터를 가질 수 있습니다. 두 기능의 차이점을 알아보려면 [Baseline Monitor와 Bits Detection 비교][9]를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings/automation
[2]: /ko/monitors/settings/#tag-policies
[3]: /ko/internal_developer_portal/catalog/entity_model/
[4]: /ko/monitors/draft/
[5]: /ko/monitors/notify/notification_rules/
[6]: /ko/account_management/teams/manage/
[7]: https://app.datadoghq.com/monitors/manage
[8]: /ko/monitors/downtimes/
[9]: /ko/monitors/guide/baseline-monitors-and-bits-detection/