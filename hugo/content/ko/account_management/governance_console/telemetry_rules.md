---
description: 텔레메트리 규칙을 사용하여 메트릭, 로그, 스팬, 이벤트 및 RUM 데이터의 태그, 인덱싱 및 기타 특성을 관리하세요.
further_reading:
- link: /api/latest/tag-rules/
  tag: 설명서
  text: 태그 가시성 및 적용 규칙 API
- link: /account_management/governance_console/
  tag: 설명서
  text: Governance Console
- link: /account_management/governance_console/controls
  tag: 설명서
  text: Governance Console 제어
- link: /metrics/guide/tag-indexing-rules/
  tag: 설명서
  text: Tag Indexing Rules
title: 텔레메트리 규칙
---
{{< site-region region="gov" >}}
<div class="alert alert-warning">선택한 <a href="/getting_started/site">Datadog 사이트</a>에서는 텔레메트리 규칙이 지원되지 않습니다 ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## 개요 {#overview}

Governance Console에서 텔레메트리 규칙을 사용하여 메트릭, 로그, 스팬, 이벤트 및 RUM 데이터의 태그, 인덱싱 및 볼륨을 관리하세요. 텔레메트리 규칙은 태그 지정 표준화, 수집 및 인덱싱된 볼륨 관리, 사용되지 않거나 중복된 텔레메트리로 인한 비용 절감을 돕습니다.

## 전제 조건 {#prerequisites}

텔레메트리 규칙을 보려면 `telemetry_rules_read` 권한이 필요합니다. 규칙을 생성, 편집 또는 삭제하려면 `telemetry_rules_create` 권한이 필요합니다. 규칙에서 필터링을 활성화하거나 필터링이 활성화된 규칙을 편집 또는 삭제하려면 `telemetry_rules_activate` 권한도 필요합니다.

## 텔레메트리 규칙 유형 {#telemetry-rule-types}

| 규칙 유형 | 텔레메트리 유형 | 적용 위치 | 설명 |
|---|---|---|---|
| [태그 가시성](#tag-visibility-rules) | 메트릭, 로그, 스팬, 이벤트, RUM | 수집 | 텔레메트리 태그 및 값이 규정을 준수하는지 결정합니다. |
| [태그 적용](#tag-enforcement-rules) | 메트릭, 로그, 스팬, 이벤트 | 수집 | 수집 시 규정을 준수하지 않는 텔레메트리를 삭제하는 태그 가시성 규칙의 옵션입니다. |
| [태그 인덱싱][1] | 메트릭 | 수집 | 특정 메트릭에 대해 인덱싱해야 하는 사용자 지정 메트릭 태그를 결정합니다. |

## 태그 가시성 규칙 {#tag-visibility-rules}

`team`, `service`, `env`와 같은 태그는 텔레메트리를 이를 소유한 사람 및 시스템과 연결합니다. Datadog은 이러한 태그를 사용하여 사용량 및 비용을 할당하고, 알림을 라우팅하며, 쿼리 및 액세스 범위를 지정합니다. 일관된 태그가 없는 텔레메트리는 소유자에게 귀속시키거나 팀에 비용을 청구하기 어렵습니다.

태그 가시성 규칙은 텔레메트리가 태그 지정 표준을 얼마나 충족하는지 측정하고 표준을 준수하지 않는 서비스를 보여줍니다. 가시성 규칙은 텔레메트리를 변경하거나 삭제하지 않으므로, 표준을 적용하기 전에 태그 지정 누락을 찾아 수정하는 데 사용할 수 있습니다.

### 태그 가시성 규칙 생성{#create-a-tag-visibility-rule}

1. [Governance Console > Telemetry][2]로 이동하여 **+ Create New Rule**을 클릭합니다.
2. 신호 유형(**Metrics**, **APM**, **Logs**, **Events** 또는 **RUM**)과 **Tag Visibility and Enforcement** 규칙 유형을 선택합니다.
3. 범위를 선택합니다. **All [Spans/Metrics/Logs/Events/RUM]**을 선택하여 선택한 유형의 모든 텔레메트리에 규칙을 적용합니다. **Selected [Spans/Metrics/Logs/Events/RUM]**을 선택하여 규칙 범위를 하위 집합으로 지정한 다음, 태그 쿼리를 입력합니다(예: `service:web-store` 또는 `env:prod AND team:payments`). Datadog 모니터 및 대시보드에서 사용되는 것과 동일한 쿼리 구문이 여기에 적용됩니다.
4. 태그 키를 정의합니다. 필수 태그 키를 입력합니다(예: `env` 또는 `team`). **Tag key must be present**를 선택하여 해당 키가 없는 텔레메트리를 비준수 상태로 플래그 지정합니다.

   <div class="alert alert-info"><strong>Tag key must be present</strong>를 선택하지 않으면 규칙은 지정된 태그 키가 이미 있는 텔레메트리만 평가합니다. 키가 없는 텔레메트리는 평가되지 않으며 준수하는 것으로 간주됩니다.</div>
5. 태그 값을 지정합니다. **Allowed tag values**를 선택하여 allowlist를 정의하거나, **Disallowed tag values**를 선택하여 denylist를 정의합니다. 값을 쉼표로 구분된 목록으로 입력합니다. 와일드카드를 사용할 수 있습니다(예: `us*`은 `us-east-1` 및 `us-west-2`과 일치함). 태그 키에 어떤 값이든 있으면 필수 조건을 충족하도록 하려면 **Tag key must be present**를 선택하고 **Allowed tag values**를 선택한 다음 `*`을 입력합니다.
6. 규칙 이름을 지정합니다. 규칙이 요구하는 내용을 설명하는 이름을 입력합니다(예: *모든 리소스에 팀 태그 필수*).

   <div class="alert alert-info"><strong>Filter data at ingest</strong>는 규칙을 생성한 후에만 전환할 수 있습니다.</div>
7. **Create Rule**을 클릭합니다.

{{< img src="account_management/governance_console/telemetry_rules/creating_telemetry_rule.mp4" alt="Governance Console에서 태그 가시성 규칙 생성" video="true" style="width:100%;" >}}

### 태그 가시성 규칙 준수 검토 {#review-tag-visibility-rule-compliance}

태그 가시성 규칙을 생성하면 Datadog은 일치하는 모든 텔레메트리의 준수 여부를 추적하기 시작합니다. 규칙을 열어 다음을 확인하세요.

- **Compliance 점수**: 선택한 시간 범위 동안 규칙을 충족하는, 적용 범위에 속하는 로그, 스팬, 이벤트, RUM 이벤트 또는 메트릭 포인트의 비율입니다. 점수가 100%이면 일치하는 모든 텔레메트리가 준수됨을 의미합니다. 차트에는 점수 추이가 표시됩니다. 이 차트는 메트릭에 사용할 수 없으며, 메트릭 기록은 최근 8시간으로 제한됩니다.
- **준수하지 않는 텔레메트리**: 서비스 및 리소스와 같은 세부 정보가 포함된, 규칙을 위반하는 텔레메트리 표입니다. 자세한 내용을 보려면 행을 클릭합니다. 사용 가능한 경우 Datadog은 준수하지 않는 상위 서비스 및 태그 값도 표시합니다.

### 준수하지 않는 텔레메트리 수정 {#fix-non-compliant-telemetry}

준수하지 않는 텔레메트리를 식별한 후 Datadog에서 누락된 태그를 추가하거나 소유 팀에 소스에서 태그 지정을 수정하도록 요청할 수 있습니다.

- **태그 보강으로 태그 추가**: [태그 보강 규칙][3]을 사용하여 코드 변경이나 재배포 없이 `team`과 같은 태그를 추가합니다. 보강은 카탈로그의 서비스 메타데이터, 다른 태그 또는 고정 값에서 값을 가져올 수 있습니다. 보강을 통해 추가된 태그는 준수 여부에 포함됩니다.
- **소유자에게 알림**: 준수하지 않는 메트릭, 로그 또는 스팬을 보내는 팀에 알리려면 규칙을 열고 **Add Notifications**를 클릭합니다. 그런 다음 **Notify Service Owners**를 켭니다. Datadog은 다음 순서로 발견된 첫 번째 소유자에게 알림을 보냅니다.
  1. `team` 태그에 있는 팀.
  2. Catalog의 서비스 소유자.
  3. 텔레메트리를 보낸 API 키의 생성자.

  알림 대상을 구성하려면 **Manage notification settings**를 클릭하여 [Governance Console 컨트롤][4]에서 **Tag Rule Violations** 컨트롤을 엽니다. 자세한 내용은 [컨트롤 사용][5]을 참조하세요.

## 태그 강제 적용 규칙 {#tag-enforcement-rules}

태그 강제 적용은 태그 가시성 규칙의 선택적 기능입니다. 강제 적용이 켜져 있으면 Datadog은 수집 시점에 규칙을 준수하지 않는 텔레메트리를 삭제합니다. 필수 태그가 포함된 텔레메트리만 Datadog에서 사용할 수 있으며, 이를 통해 처음부터 소유자에게 텔레메트리가 귀속되도록 유지합니다. Datadog은 필터링된 텔레메트리를 수집된 데이터로 간주해 요금을 청구하지만 인덱싱하지 않으므로 인덱싱 비용이 절감됩니다.

필터링은 태그 보강 및 처리 파이프라인 이후, 그리고 Live Tail, 메트릭 생성, 인덱싱 및 아카이빙 이전에 실행됩니다.

### 필터링 활성화 {#enable-filtering}

<div class="alert alert-warning">필터링을 잘못 구성하면 영구적인 데이터 손실이 발생할 수 있습니다. 필터링된 텔레메트리는 복구할 수 없습니다. 태그 가시성 규칙을 생성한 후 필터링을 활성화하려면 5분을 기다려야 합니다.</div>

필터링을 활성화하려면 다음 단계를 따르세요.

1. 태그 가시성 규칙을 엽니다.
2. 규칙 설명, 규정 준수 점수 및 비준수 텔레메트리를 검토합니다.
3. **Rule action**에서 **Filter data at ingest**를 켭니다.
4. 확인 텍스트를 입력하고 제출합니다.

규칙은 수집 시점에서 비준수 텔레메트리를 즉시 필터링하기 시작합니다. 시간에 따른 필터링된 텔레메트리의 양을 확인하려면 규칙을 열고 그래프를 확인하세요.

{{< img src="account_management/governance_console/telemetry_rules/enforcing_telemetry_rule.mp4" alt="태그 가시성 규칙 강제 적용 및 필터링된 텔레메트리 보기" video="true" style="width:100%;" >}}

### 필터링된 항목을 팀에 표시 {#show-teams-what-was-filtered}

Datadog은 필터링된 텔레메트리에 대한 샘플과 메트릭을 보관하므로 팀은 무엇이 필터링되었는지, 어떤 규칙이 이를 필터링했는지, 누가 이를 보냈는지 확인할 수 있습니다.

**샘플**: Datadog은 [Audit Trail][6]에 필터링된 텔레메트리의 샘플을 기록합니다. 이를 보려면 규칙을 열고 **Non-compliant telemetry** 표를 스크롤하거나 **View in Audit Trail**을 클릭하세요.

**메트릭**: Datadog은 다음 메트릭을 노출하며, 이를 대시보드와 모니터에서 사용하여 팀에 정보를 제공할 수 있습니다. 모든 메트릭에는 텔레메트리를 필터링한 규칙의 ID인 `policy_id` 태그가 지정됩니다.

{{< tabs >}}
{{% tab "로그, 스팬 및 이벤트" %}}

`<TYPE>`을 `logs`, `spans` 또는 `feed`(이벤트)로 바꿉니다.

- `datadog.tag_policy.<TYPE>.blocked.count`: 필터링된 로그, 스팬 또는 이벤트 수입니다.
- `datadog.tag_policy.<TYPE>.blocked.owners`: 필터링된 로그, 스팬 또는 이벤트의 소유자입니다. 소유자가 처음 감지되면 소유자당 포인트 1개를 전송하며, `owner_type`(`team`, `service`, `api_key` 또는 `unattributed`) 및 `owner` 태그를 지정합니다.

{{% /tab %}}
{{% tab "Metrics" %}}

- `datadog.tag_policy.metrics.blocked.volume.by_metric.points`: `metric_name` 및 소유자인 `team` 또는 `service` 태그가 지정된 필터링된 메트릭 포인트 수입니다.
- `datadog.tag_policy.metrics.blocked.volume.by_metric.distributions`: 필터링된 분포 메트릭 포인트 수이며, 동일한 태그가 지정됩니다.

규칙이 필터링한 총계를 확인하려면 `metric_name` 전체를 합산하세요. `team` 전체의 합계를 구하면 동일한 포인트가 여러 번 계산될 수 있는데, 이는 시리즈가 둘 이상의 팀에 속할 수 있기 때문입니다.

{{% /tab %}}
{{< /tabs >}}

## 제한 사항 {#limitations}

- 각 텔레메트리 유형에 대해 최대 100개의 태그 가시성 규칙을 생성할 수 있습니다.
- 태그 가시성 규칙은 최대 30개의 태그 값을 지정할 수 있습니다.

더 많은 규칙이나 태그 값이 필요한 태그 전략을 사용하는 경우, Datadog 계정 팀에 문의하여 한도 상향을 요청하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/metrics/guide/tag-indexing-rules/
[2]: https://app.datadoghq.com/governance/telemetry
[3]: /ko/tracing/services/tag_enrichment/
[4]: https://app.datadoghq.com/governance/controls
[5]: /ko/account_management/governance_console/controls/#using-controls
[6]: /ko/account_management/audit_trail/