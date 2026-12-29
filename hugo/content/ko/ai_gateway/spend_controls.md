---
description: 예산 및 요청 속도 제한을 구성하고, 일치하는 트래픽을 검토하며, 지출 및 사용량을 모니터링하세요.
further_reading:
- link: /ai_gateway/
  tag: 설명서
  text: AI Gateway
title: AI Gateway 지출 및 사용량 제어
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
AI Gateway는 미리 보기 상태입니다.
{{< /callout >}}

시작하기 전에 [AI Gateway 필수 구성 요소](/ai_gateway/getting_started/#prerequisites)를 검토하세요.

## 예산 설정{#set-budgets}

예산은 UTC 달력 기준 일, 주 또는 월 단위로 일치하는 AI Gateway 트래픽에 대한 지출을 추적합니다. 한도에 도달하면 요청을 차단할 수 있습니다.

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Budgets{{< /ui >}}][9]로 이동하여 {{< ui >}}New budget{{< /ui >}}을 클릭하세요.
2. 일치시킬 트래픽을 선택하세요. 모든 AI Gateway 지출을 추적하려면 {{< ui >}}Everything{{< /ui >}}을 선택하거나 사용자, 팀, 모델, 공급자 또는 사용자 지정 태그를 일치시키세요. 예를 들어 `x-dd-tag-ai_agent: claudecode`과 같이 `x-dd-tag-<KEY>: <VALUE>` 요청 헤더에 사용자 지정 태그를 전송하세요. 요청이 선택한 모든 필터를 포함할 때 예산과 일치합니다. 양식은 과거 일치 항목을 추정하고 Agent Observability에서 일치하는 스팬으로 연결합니다.
3. 지출 한도를 입력하고 {{< ui >}}Daily{{< /ui >}}, {{< ui >}}Weekly{{< /ui >}} 또는 {{< ui >}}Monthly{{< /ui >}} 기간을 선택하세요. 기간은 UTC 달력을 따릅니다.
4. 예산 구성에 사용할 수 있을 때 기본적으로 선택되는 {{< ui >}}Track existing usage for current period{{< /ui >}}을 검토하세요. 여기에는 예산 생성 전의 사용량을 포함하여 현재 기간 동안 Agent Observability에 이미 기록된 일치하는 가격 책정된 사용량이 포함됩니다. 예산을 저장한 후 시작 지출을 확인하세요. 진행 중인 요청이나 아직 기록되지 않은 사용량은 해당 초기 금액에서 누락될 수 있습니다. 예산을 생성한 이후의 지출만 계산하려면 옵션을 선택 해제하세요.
5. 집행 모드와 경고 임계값을 선택한 다음 예산을 저장하세요.

| 집행 모드 | 동작 |
|---|---|
| 차단 | 일치하는 요청은 기간이 재설정될 때까지 HTTP `402`로 거부됩니다. |
| 경고 전용 | 요청은 계속됩니다. 모니터 `AI Gateway budget: <BUDGET_NAME>`는 경고 임계값과 한도에 도달하면 경보를 보냅니다. |

예산의 범위를 [Datadog 팀][13]으로 지정하면 해당 팀 구성원의 요청에 적용됩니다. 팀은 공개 멤버십을 허용해서는 안 됩니다. API는 공개 멤버십 팀을 거부하며, 팀별 선택기는 공개 멤버십 팀과 일치하지 않기 때문입니다. 팀을 선택하려면 호출자가 속한 팀의 슬러그와 함께 `x-ai-gateway-team: <TEAM_SLUG>`을 보내세요. 헤더는 적용할 팀의 예산을 선택하며, 일치하는 개인 및 조직 전체 예산도 적용됩니다. 헤더가 없는 요청은 호출자가 직접 속한 모든 팀의 예산과 일치하며, 해당 요청의 전체 비용이 각 예산에 합산됩니다. 팀 선택은 모델 액세스 권한을 부여하지 않습니다. 잘못되었거나 승인되지 않은 팀 선택에 대해서는 [오류 코드](/ai_gateway/troubleshooting/#error-codes)를 참조하세요.

Datadog은 각 예산에 대해 `AI Gateway budget: <BUDGET_NAME>`이라는 이름의 [모니터][10]를 생성하며, 경고 임계값에 도달했을 때와 한도에 도달했을 때 예산 생성자에게 알림을 보냅니다. 예산 세부 정보 페이지에서 {{< ui >}}Warning threshold{{< /ui >}} 옆의 모니터 아이콘을 클릭하여 수신자와 메시지를 변경하세요.

예산 목록에는 활성 예산, 추적된 지출, 위험 예산 및 예산과 일치하지 않는 **추적되지 않은** 지출이 표시됩니다. UI에서 생성된 예산은 기본값인 {{< ui >}}Track existing usage for current period{{< /ui >}}이 선택된 경우 현재 기간 중 예산 생성 전의 일치하는 사용량도 포함합니다. API를 통해 생성된 예산은 `track_existing`을 설정하지 않는 한 생성 이후의 지출만 집계합니다. Team, User, Model, Provider 및 Tag 필터를 사용하여 적용 범위를 검토하세요.

### 예산 필수 조건 {#budget-prerequisites}

- [AI Gateway 액세스 및 구성된 공급자][budgets-2].
- 예산을 조회하려면 `ai_gateway_config_read` 권한이, 예산을 변경하려면 `ai_gateway_config_write` 권한이 필요합니다.
- API 예제에 사용할 [Datadog API 자격 증명][budgets-3]. 애플리케이션 키의 주체와 범위는 필요한 권한을 허용해야 합니다.
- 사용 가능한 가격이 책정된 모델. 예산 집행을 위해서는 AI Gateway가 요청 비용을 계산해야 합니다. [Model Catalog][budgets-4]에서 가격을 확인하세요.

### 공유 또는 값별 허용량 선택 {#choose-a-shared-or-per-value-allowance}

예산의 선택기는 일치하는 트래픽과 지출을 그룹화하는 방법을 모두 정의합니다. [AI Gateway API][budgets-5]는 다음 선택기 차원을 지원합니다:

| 차원 | 일치 항목 |
|---|---|
| `user_id` | 인증된 사용자의 ID. |
| `team_id` | 일치하는 Datadog 팀 ID. 팀 선택은 [AI Gateway 팀 헤더 규칙][budgets-1]을 따릅니다. |
| `model` | 라우팅 또는 폴백으로 선택된 대상을 포함하여 확인된 대상 모델. |
| `provider` | 확인된 대상 공급자. |
| `tag:<KEY>` | 헤더 `x-dd-tag-project`에 대한 `tag:project`와 같은 사용자 지정 요청 태그. |

모든 선택기 항목이 일치해야 합니다. 항목 내에서 `values`은 나열된 값 중 하나를 허용합니다. `per_value: true`을 사용할 때 해당 차원에 값이 존재하기만 하면 어떤 값이든 허용하려면 `values`을 생략하세요. `values`이나 `per_value: true`가 모두 없는 항목은 무시되며, 남은 항목이 없는 선택기는 모든 트래픽과 일치합니다.

허용량을 공유하는 방법을 제어하려면 `per_value`을 설정하세요.

| 구성 | $100 월간 예산에 대한 결과 |
|---|---|
| 모든 항목에 `per_value: false` |  사용. 일치하는 모든 트래픽이 $100를 공유합니다. |
| `user_id`에 `per_value: true` |  사용. 일치하는 각 사용자에게 $100가 할당됩니다. |
| `user_id`와 `tag:project`에 `per_value: true` |  사용. 고유한 사용자와 프로젝트의 각 조합에 $100가 할당됩니다. |
| `tag:project`을 `search`로 필터링하고 `user_id`에 `per_value: true` |  사용. 각 사용자에게 `project:search` 태그가 지정된 트래픽에 대해 $100가 할당됩니다. |

별도의 허용량은 예산의 **인스턴스**입니다. 값별 예산의 기본 용량은 각 인스턴스에 대한 허용량이며, 예산에 대한 총 지출 한도가 아닙니다. 전체 한도가 필요한 경우 별도의 공유 예산을 추가하세요.

값별 차원이 누락된 요청은 해당 예산과 일치하지 않습니다. 예를 들어, `tag:project`으로 분할된 예산은 `x-dd-tag-project`이 없는 요청에는 적용되지 않습니다. 추적되지 않은 지출을 검토하고 필요한 경우 적용 범위를 위해 공유 예산을 추가하세요.

#### 독립적인 월간 허용량 생성 {#create-independent-monthly-allowances}

API 금액은 마이크로센트 단위를 사용합니다. **$1 = 100,000,000마이크로센트**. 예제를 실행하기 전에 자격 증명을 교체하세요. 사이트 선택기가 API 호스트를 업데이트합니다. 다음 요청은 `project:search`(으)로 태그가 지정된 요청을 보내는 각 사용자에게 월 $100의 한도를 설정합니다:

```shell
curl -X POST "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/budgets" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -d '{
    "data": {
      "type": "budgets",
      "attributes": {
        "name": "Monthly search allowance per user",
        "selector": [
          {"dim": "tag:project", "values": ["search"], "per_value": false},
          {"dim": "user_id", "per_value": true}
        ],
        "capacity_microcents": 10000000000,
        "window_policy": "MONTHLY",
        "warning_threshold": 0.9,
        "enforcement": "NOTIFY"
      }
    }
  }'
```

`window_policy`에 대해 `DAILY`, `WEEKLY` 또는 `MONTHLY`을 사용하세요. `NOTIFY` (UI의 Alert-only)는 허용량이 소진되어도 요청을 계속 처리합니다. `BLOCK` (UI의 Block)은 일치하는 새 요청을 HTTP `402`로 거부합니다. `NOTIFY`로 시작하고 `BLOCK`로 전환하기 전에 적용 범위를 검토하세요.

요청 본문:

- `enforcement`은 필수 항목이며 기본값이 없습니다.
- `warning_threshold` `0`보다 크고 최대 `1`인 분수입니다. 기본값은 `0.9` (90%)입니다.
- `per_value` 또한 `track_existing`은 생략하면 기본값으로 `false`이 사용됩니다.

동일한 회계 기간 내의 이전 일치 사용량을 포함하려면 `track_existing: true`을 설정합니다. 여기에는 Agent Observability에 기록된 비용이 책정된 사용량이 포함되며, 각 인스턴스마다 별도의 시작 금액이 적용됩니다. 생성 후 결과 지출을 확인합니다. 진행 중인 요청이나 아직 기록되지 않은 사용량은 포함되지 않을 수 있습니다. 구독 요금으로 충당된 사용량은 제외됩니다.

기록된 스팬에서 제거되거나 교체된 태그(예: `tag:env` 또는 `tag:ml_app`)에 의존하는 선택기의 경우 과거 사용량을 가져올 수 없습니다. 이는 `gateway.`로 시작하는 사용자 지정 태그 키에도 적용됩니다. 과거 회계 처리를 위해 `project`와 같은 애플리케이션별 사용자 지정 태그를 사용합니다.

또한 API는 빈 필터 값과 기록된 스팬이 구분할 수 없는 값이 포함된 값별 목록(예: `Prod` 및 `prod`)을 거부합니다. 팀 선택기에는 완전한 과거 팀 회계 데이터가 필요합니다. 유효성 검사에서 이러한 요구 사항을 확인할 수 없는 경우, API는 생성 또는 업데이트를 저장하기 전에 `track_existing`에 대해 HTTP `400`를 반환합니다. 이 확인은 선택기 기반 예산에 적용됩니다. 다른 경우에는 가져오기에 실패해도 성공이 반환되고 예산이 0에서 시작되므로 시작 지출을 확인하십시오.

### 예산 인스턴스 검사 {#inspect-budget-instances}

생성 시 반환된 예산 ID를 저장합니다. 인스턴스 목록을 표시합니다.

```shell
curl "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/budgets/<BUDGET_ID>/instances" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

각 인스턴스에 대해 `split_dims`, `spend_microcents` 및 `effective_capacity_microcents`을 검토합니다. 한 인스턴스를 조정할 때는 이 응답에서 `instance_key`을 복사하고 차원 값으로 직접 구성하지 않습니다.

허용량에 근접하거나 초과하는 인스턴스의 총 지출 및 개수에는 `GET /api/v2/budgets/<BUDGET_ID>/instances/summary`를 사용합니다. 이전 회계 기간을 검사하려면 `window` 쿼리 매개변수를 사용합니다. 필터 및 페이지 매김에 대해서는 [API 참조][budgets-5]를 확인하세요.

### 활성 예산 조정 {#adjust-an-active-budget}

변경 사항이 향후 기간의 기본 허용량에 영향을 미칠지, 아니면 활성 기간에만 영향을 미칠지 선택합니다.

| 목표 | API 작업 | 효과 |
|---|---|---|
| 기본 허용량 변경 | `PATCH /api/v2/budgets/<BUDGET_ID>``capacity_microcents` |  사용 향후 기간의 용량을 변경합니다. |
| 한 인스턴스에 임시 용량 부여 | `POST /api/v2/budgets/<BUDGET_ID>/instances/capacity` (`instance_key`, `capacity_microcents` 및 선택 사항인 `reason` |  사용) 해당 인스턴스의 활성 기간 허용량만 변경합니다. |
| 이 기간의 모든 기존 인스턴스 변경 | `PATCH /api/v2/budgets/<BUDGET_ID>/current-period` (`capacity_microcents` 및 선택 사항인 `reason` |  사용) 활성 기간을 재정의합니다. 값별 예산의 경우 기존 인스턴스에만 영향을 미칩니다. |
| 한 인스턴스의 지출 재설정 | `POST /api/v2/budgets/<BUDGET_ID>/instances/reset` (`instance_key` 및 선택 사항인 `reason` |  사용) 해당 인스턴스의 활성 기간 지출을 재설정하고 조정 내용을 기록합니다. |
| 모든 활성 인스턴스의 지출 재설정 | `POST /api/v2/budgets/<BUDGET_ID>/current-period/reset` (선택 사항인 `reason` |  사용) 활성 인스턴스의 지출을 재설정하고 조정 내용을 기록합니다. |

활성 기간 재정의는 기간이 종료되면 만료되며, 다음 기간에는 기본 허용량이 사용됩니다. 인스턴스의 지출을 재설정하면 예산 회계가 변경되며, 기본 요청이나 공급자 요금은 변경되지 않습니다. 조정 사유를 포함합니다.

고정 범위 예산은 `selector` 없이 API의 `user_id`, `team_id` 또는 `tags` 필드를 사용합니다. 하나의 공유 허용량을 가집니다. 이러한 예산의 경우, 정의 업데이트에서 `apply_to_current_period: true`을 사용하면 활성 허용량도 변경됩니다. 선택기 기반 예산은 이 옵션을 거부하므로, 대신 기간 또는 인스턴스 작업을 사용합니다. 기존 인스턴스가 없는 경우 모든 기존 인스턴스에 대한 재정의는 HTTP `409`을 반환합니다.

범위 및 기간 정책은 기존 예산에서 변경할 수 없습니다. 둘 중 하나가 변경되면 대체 예산을 만듭니다. 예산을 삭제하면 예산이 보관되고 기간 기록이 유지됩니다.

### 적용 범위 및 강제 적용 확인 {#verify-coverage-and-enforcement}

전용 테스트 태그와 소액의 허용량을 사용하여 프로덕션 트래픽에 적용하기 전에 구성을 확인합니다.

1. 예산의 일치 조건에 해당하는 태그를 지정하여 요청을 보냅니다. 요청이 성공했는지 확인하고 예상되는 인스턴스에 비용이 표시되는지 확인합니다.
2. 값별 예산의 경우, 일치 조건에 해당하는 서로 다른 사용자 두 명이나 태그 값 두 개로 요청을 보냅니다. 별도의 인스턴스로 나타나는지 확인합니다.
3. 분할 태그 없이 요청을 보냅니다. 해당 예산에 집계되지 않는지 확인한 다음, 공유 예산이 해당 요청에 적용되는지 확인합니다.
4. 경보 전용 모드(`NOTIFY`)에서 허용량이 소진된 후에도 요청이 계속되는지 확인합니다. 차단 모드(`BLOCK`)에서 일치하는 새 요청에 대해 `budget_exceeded`가 포함된 HTTP `402` 응답이 반환되는지 확인합니다.
5. 별도의 공유 예산도 소진되지 않았다면 사용 가능한 용량이 있는 다른 인스턴스에서 여전히 요청을 보낼 수 있는지 확인합니다.

요청은 일치하는 모든 예산에 집계됩니다. 사용 가능한 개인 허용량은 소진된 팀 또는 조직 허용량을 우회하지 않습니다. 진행 중인 응답은 허용량에 도달한 후에도 완료될 수 있습니다. AI Gateway는 요청 전에 예산을 확인하고 응답이 완료된 후 비용을 기록하므로, 한도에 도달하게 하는 요청과 동시에 진행 중인 요청으로 인해 지출액이 한도를 초과할 수 있습니다. 구독 공급자 트래픽과 웹 검색 및 토큰 계산처럼 토큰으로 측정되지 않는 작업은 집계되거나 차단되지 않습니다. AI Gateway가 예산 확인을 완료할 수 없는 경우 요청을 허용합니다.

### 예산 사용량 집계 문제 해결 {#troubleshoot-budget-accounting}

| 증상 | 확인 |
|---|---|
| 인스턴스에 지출이 표시되지 않음 | 호출자, 팀 선택, 태그 철자 및 모든 선택기 항목을 확인합니다. 모델 가격을 확인하고 완료된 요청이 표시될 때까지 기다립니다. |
| 모든 호출자가 동일한 허용량을 소비함 | 독립적인 허용량을 갖도록 의도된 차원에 `per_value: true` 설정이 사용되는지 확인합니다. |
| 허용량이 다음 기간에는 변경되었지만 이번 기간에는 변경되지 않음 | 활성 인스턴스 또는 회계 기간을 기본 용량과 별도로 업데이트합니다. |
| 요청이 `budget_pricing_unavailable` | 와 함께 실패함 [모델 카탈로그][budgets-4]에서 토큰당 청구되는 모델에 대해 사용 가능한 가격을 설정하거나, 가격이 책정된 모델을 선택하거나, 경보 전용(`NOTIFY`)으로 전환합니다. |
| 총 지출이 기본 용량을 초과함 | 값별 예산의 경우 각 인스턴스를 자체 유효 용량과 비교합니다. 기본 용량은 총 한도가 아닙니다. |

## 속도 제한 설정 {#set-rate-limits}

{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
속도 제한은 미리 보기 상태입니다. 조직에서 이를 활성화하려면 고객 성공 관리자에게 문의하세요.
{{< /callout >}}

속도 제한은 롤링 윈도우 동안 일치하는 AI Gateway 요청, 입력 토큰, 출력 토큰 또는 지출을 제한합니다. 속도 제한을 사용하여 제어되지 않는 에이전트나 스크립트로부터 공급자 할당량을 보호하거나, 팀 간에 용량을 공유하거나, 비용이 많이 드는 모델에 대한 트래픽을 제한하세요. [예산](/ai_gateway/spend_controls/#set-budgets)은 일, 주 또는 월 단위로 지출을 제한하며, 속도 제한은 1분 롤링 윈도우 동안 트래픽을 제한합니다. 미리 보기 기간 동안 조직별로 1분보다 긴 윈도우(최대 24시간)를 활성화할 수 있습니다. 요청하려면 고객 성공 관리자에게 문의합니다.

### 속도 제한 생성 {#create-a-rate-limit}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} > {{< ui >}}Rate limits{{< /ui >}}][15]로 이동하여 {{< ui >}}New rate limit{{< /ui >}}을 클릭합니다.
2. 일치시킬 트래픽을 선택합니다. 조직의 모든 AI Gateway 트래픽을 포함하려면 범위를 비워 두거나 사용자, 팀, 모델, 공급자 또는 사용자 지정 태그와 일치시킵니다. `x-dd-tag-<KEY>: <VALUE>` 요청 헤더에 사용자 지정 태그를 전송합니다. 요청이 선택한 모든 필터를 포함할 때 속도 제한과 일치합니다.
3. {{< ui >}}Requests / minute{{< /ui >}}, {{< ui >}}Input tokens / minute{{< /ui >}} 또는 {{< ui >}}Output tokens / minute{{< /ui >}} 중 최소 하나의 제한을 설정합니다.
4. 모드를 선택한 다음 속도 제한을 저장합니다.

| 모드 | 동작 |
|---|---|
| Alert | 제한을 초과하는 요청도 계속 처리됩니다. 속도 제한은 {{< ui >}}Would limit{{< /ui >}} 상태를 표시합니다. 기본 모드입니다. |
| Enforce | 제한을 초과하는 새 요청은 HTTP `429` 응답으로 거부됩니다. 이미 진행 중인 스트리밍 응답은 완료됩니다. 라우팅 규칙에 속도 제한이 일치하지 않는 다른 대상이 있는 경우, AI Gateway는 대신 해당 대상으로 요청을 라우팅합니다. |

Alert 모드에서 시작하여 며칠 동안 속도 제한을 검토한 후 Enforce 모드로 전환하세요. {{< ui >}}Would limit{{< /ui >}} 상태는 현재 시점 기준 최근 1분만 반영하므로 속도 제한의 모니터와 지난 15분 동안 제한된 요청 수를 사용하세요.

### 속도 제한 계산 방법 {#how-rate-limits-are-counted}

- 분당 제한은 60초 롤링 윈도우에 적용됩니다. 더 긴 윈도우도 사용할 수 있습니다. [메트릭 및 윈도우 선택](#choose-the-metric-and-window)을 참조하세요.
- 공유 규칙은 일치하는 트래픽을 하나의 허용량으로 통합합니다. 예를 들어, 분당 600개 요청의 공유 팀 규칙은 전체 팀에 600개의 요청을 제공합니다. 값별 규칙은 각 일치하는 값에 자체 허용량을 부여합니다.
- 요청은 일치하는 모든 속도 제한에 대해 계산됩니다. AI Gateway는 Enforce 모드에서 일치하는 모든 속도 제한에 사용 가능한 용량이 있는 경우에만 요청을 수락합니다.
- 토큰과 비용은 응답이 완료될 때 계산되므로, 이미 진행 중인 요청으로 인해 사용량이 제한을 초과할 수 있습니다.
- [Datadog 팀][13]으로 범위가 지정된 속도 제한은 `x-ai-gateway-team: <TEAM_SLUG>` 헤더를 사용하여 해당 팀을 선택하는 요청에 적용됩니다. 호출자가 속한 팀의 슬러그를 사용합니다. 헤더가 없으면 해당 팀에 직접 속한 사용자의 요청에 적용됩니다.
- 요청이 다른 대상으로 라우팅되는 경우, 일치하는 각 속도 제한에 대해 한 번씩 계산됩니다.
- AI Gateway가 속도 제한 확인을 완료할 수 없는 경우, 요청을 허용합니다.
- 조직은 최대 100개의 활성 속도 제한을 가질 수 있습니다. 변경 사항은 몇 초 내에 적용됩니다.
- AI Gateway가 속도 제한을 확인할 수 없는 경우, 요청을 수락합니다.

AI Gateway 속도 제한은 모델 공급자의 속도 제한과는 별개입니다. 요청이 모든 AI Gateway 속도 제한을 준수하더라도 공급자로부터 `429`를 받을 수 있습니다.

### 속도 제한 응답 {#rate-limited-responses}

Enforce 모드의 속도 제한이 요청을 거부하면, AI Gateway는 `gateway_rate_limit` 오류 코드와 함께 HTTP `429`을 반환합니다. 응답은 호출한 API(OpenAI, Anthropic 또는 Gemini)의 오류 형식을 사용합니다. 응답에는 다음 헤더가 포함됩니다:

| 헤더 | 값 |
|---|---|
| `Retry-After` | 요청이 속도 제한 내에 포함될 때까지의 시간(초)입니다. |
| `X-Ai-Gateway-Error-Code` | `gateway_rate_limit`. 공급자 `429`은 이 헤더를 포함하지 않습니다. |
| `X-Ai-Gateway-Ratelimit-Id` | 요청을 거부한 속도 제한의 ID입니다. |
| `X-Ai-Gateway-Ratelimit-Window` | 초과된 더 긴 롤링 윈도우(예: `1h`)입니다. 분당 제한이 요청을 거부했을 때는 표시되지 않습니다. |
| `X-Ai-Gateway-Ratelimit-Limit-<METRIC>` | 초과된 허용량입니다. |
| `X-Ai-Gateway-Ratelimit-Remaining-<METRIC>` | `0`. |
| `X-Ai-Gateway-Ratelimit-Reset-<METRIC>` | 요청이 허용될 때까지의 시간(예: `12s`)입니다. |

`<METRIC>`은 초과된 제한에 따라 `Requests`, `Input-Tokens`, `Output-Tokens` 또는 `Cost`입니다. `Cost` 헤더 값은 마이크로센트 단위입니다($1 = 100,000,000 마이크로센트). 예를 들어, 분당 요청 제한을 초과하는 요청은 `X-Ai-Gateway-Ratelimit-Limit-Requests`을 반환합니다.

`429` 발생 시 재시도하는 클라이언트는 `Retry-After` 기간 동안 기다린 후 재시도해야 합니다.

### 속도 제한 사용량 모니터링{#monitor-rate-limit-usage}

속도 제한 목록에는 각 규칙의 최근 1분간 사용량과 상태가 표시됩니다. 또한 지난 15분 동안 제한된 요청도 표시됩니다. 이 수치에는 다른 대상으로 전환된 요청이 포함됩니다. 사용량이 제한의 80%에 도달하면 주황색으로, 제한에 도달하면 빨간색으로 바뀝니다.

| 상태 | 의미 |
|---|---|
| 제한 내| 모든 제한의 80% 미만으로 사용 중입니다. |
| 제한 임박| 하나 이상의 제한에서 사용량이 80% 이상입니다. |
| 제한 중| Enforce 모드 속도 제한이 가득 차서 새 요청을 거부합니다. |
| 제한했을 상태| Alert 모드 속도 제한이 가득 찼습니다. 요청이 계속됩니다. |

최소 하나의 속도 제한이 존재하는 경우, 목록에는 Enforce 모드 속도 제한과 일치하지 않는 트래픽에 대한 **Untracked** 행도 포함됩니다.

### 속도 제한 사전 요구 사항 {#rate-limit-prerequisites}

- [AI Gateway 액세스 및 구성된 공급자][rate_limits-2].
- 속도 제한을 검사할 `ai_gateway_config_read` 권한 및 이를 변경할 `ai_gateway_config_write` 권한.
- [Datadog API 자격 증명][rate_limits-3] (API 예시용). 애플리케이션 키의 주체와 범위는 필요한 권한을 허용해야 합니다.
- 적용된 지출 한도에 사용할 수 있는 모델 가격. [Model Catalog][rate_limits-4]에서 모델을 확인하세요.

기본 UI 워크플로 및 응답 헤더는 [속도 제한 설정][rate_limits-5]을 참조하세요. 더 긴 윈도우 및 지출 한도는 [AI Gateway API][rate_limits-6]를 통해 구성됩니다. 조직에서 더 긴 윈도우를 사용할 수 있도록 설정되어 있어야 합니다. 더 긴 윈도우를 사용할 수 없으면 API는 `rate_limit_windows_disabled`와 함께 HTTP `400`을 반환합니다. UI는 분당 요청 및 토큰 한도에 대한 공유 또는 값별 허용량을 지원합니다.

### 메트릭 및 윈도우 선택 {#choose-the-metric-and-window}

속도 제한에는 분당 제한과 더 긴 윈도우의 제한을 모두 합쳐 최대 4개의 메트릭 및 윈도우 쌍이 포함될 수 있습니다.

| 메트릭 | 분당 속성 | 더 긴 윈도우 `metric` | 단위 |
|---|---|---|---|
| 요청 | `requests_per_minute` | `requests` | 요청 |
| 입력 토큰 | `input_tokens_per_minute` | `input_tokens` | 토큰 |
| 출력 토큰 | `output_tokens_per_minute` | `output_tokens` | 토큰 |
| 지출 | `cost_microcents_per_minute` | `cost` | 마이크로센트: $1 = 100,000,000 마이크로센트 |

분당 제한은 60초 롤링 윈도우를 사용합니다. `window_limits`의 경우 `5m`, `15m`, `30m`, `1h`, `3h`, `6h`, `12h` 또는 `24h` 중 하나를 선택합니다. 이는 달력 기간이 아닌 롤링 윈도우입니다. 사용량은 다음 증분 단위로 각 윈도우의 집계에서 제외되므로, 윈도우 기간이 지난 후 최대 한 증분이 더 지나야 용량이 회복될 수 있습니다.

| 윈도우 | 증분 |
|---|---|
| `5m` | 30초 |
| `15m` | 1분 |
| `30m` | 2분 |
| `1h` | 5분 |
| `3h` | 15분 |
| `6h` | 30분 |
| `12h` 및 `24h` | 1시간 |

재시도할 때는 `Retry-After`에 따릅니다.

각 메트릭 및 윈도우 쌍은 고유해야 합니다. 메트릭에 윈도우가 두 개 이상 있는 경우, 윈도우가 길어질수록 허용량도 증가해야 합니다. 예를 들어, 분당 60개 요청과 시간당 1000개 요청은 함께 사용할 수 있습니다.

### 공유 또는 독립 허용량 선택 {#choose-shared-or-independent-allowances}

`selector`을 사용해 일치하는 트래픽과 용량 공유 여부를 정의합니다.

- `dim`은 `user_id`, `team_id`, `model`, `provider` 또는 사용자 지정 `tag:<KEY>`을 식별합니다.
- `values` 차원을 나열된 값으로 제한합니다. `per_value: true`이 있는 경우, 이를 생략하면 존재하는 모든 값과 일치합니다. `values`와 `per_value: true`이 모두 없는 항목은 무시됩니다.
- `per_value: false` 트래픽을 공유 허용량으로 풀링합니다.
- `per_value: true` 각 고유 일치 값에 자체 허용량을 제공합니다.

모든 선택기 항목이 일치해야 합니다. 여러 값별 차원은 각 고유 조합에 대한 허용량을 생성합니다. 값별 차원이 누락된 요청은 해당 규칙과 일치하지 않습니다. 예를 들어, `tag:project`에 따라 분할된 규칙은 `x-dd-tag-project` 헤더가 없는 요청을 포함하지 않습니다.

모델 및 공급자 차원은 라우팅 및 폴백을 통해 선택된 대상을 포함하여 확인된 대상을 사용합니다. 팀 일치는 [AI Gateway 팀 헤더 규칙][rate_limits-5]을 따릅니다. 동일한 API 요청에서 `selector`을 레거시 `user_id`, `team_id` 또는 `tags` 범위 필드와 결합하지 않습니다.

분당 600건의 요청을 허용하는 팀에 대한 공유 규칙은 해당 팀에 총 600건의 요청을 제공합니다. 동일한 요청 수를 사용자별로 할당하는 규칙은 조건에 일치하는 각 사용자에게 600건의 요청을 허용합니다. 전체 상한이 필요한 경우 공유 규칙도 추가합니다.

조직에서 최대 100개의 활성 규칙을 가질 수 있습니다. 값별 규칙은 하나의 규칙으로 간주되며, 해당 인스턴스는 각각 규칙을 소비하지 않습니다.

#### 프로젝트별 허용량 생성 {#create-per-project-allowances}

이 예시는 범위 검토 중에도 요청이 계속되도록 경보 모드에서 시작합니다. 실행하기 전에 자격 증명을 교체합니다. 사이트 선택기가 API 호스트를 업데이트합니다. 다음 예시는 각 프로젝트에 분당 60건의 요청을 제공합니다.

```shell
curl -X POST "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/rate-limits" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -d '{
    "data": {
      "type": "rate-limits",
      "attributes": {
        "name": "Per-project request allowance",
        "selector": [{"dim": "tag:project", "per_value": true}],
        "requests_per_minute": 60,
        "mode": "ALERT"
      }
    }
  }'
```

추론 요청 시 `x-dd-tag-project: <PROJECT_NAME>`을 보냅니다. 특정 프로젝트들을 하나의 허용량으로 통합하려면 `values`에 나열하고 `per_value: false`을 설정합니다. 조직에서 더 긴 윈도우가 활성화된 경우 `window_limits`을 추가합니다(예: `[{"metric": "requests", "window": "1h", "amount": 1000}]`).

### 모드 및 적용 동작 선택 {#choose-a-mode-and-enforcement-behavior}

| 모드 | 동작 |
|---|---|
| `ALERT` | 허용량이 소진되어도 요청은 계속됩니다. 사용량은 해당 규칙이 트래픽을 제한할 것임을 보여줍니다. 기본값입니다. |
| `ENFORCE` | 한도를 초과하는 새 요청은 HTTP `429` 상태와 `gateway_rate_limit` 오류를 반환합니다. 이미 진행 중인 스트리밍 응답은 완료됩니다. |

일치하는 모든 규칙이 적용됩니다. 일치하는 모든 강제 적용 규칙에 여유 용량이 있을 때만 요청이 성공하며, 여기에는 값별 허용량에 추가로 적용되는 공유 상한도 포함됩니다.

토큰과 비용은 응답이 완료된 후에 계산됩니다. 따라서 진행 중인 요청은 허용량을 초과하여 사용량을 발생시킬 수 있습니다. 지출 한도에는 사용 가능한 모델 가격이 필요하며, 강제 적용된 지출 한도는 가격이 없는 대상으로 전송된 요청을 HTTP `400` 상태와 `X-Ai-Gateway-Error-Code: rate_limit_pricing_unavailable` 오류로 거부합니다. 이는 OpenAI, Anthropic 및 Gemini 요청에 적용되며, Gemini는 표준 상태 코드 `FAILED_PRECONDITION`을 사용합니다.

### 사용량 및 인스턴스 검사 {#inspect-usage-and-instances}

생성 시 반환된 규칙 ID를 저장합니다. 값별 규칙의 경우 활성 인스턴스를 검사합니다.

```shell
curl "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/rate-limits/<RATE_LIMIT_ID>/instances" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

인스턴스 목록에는 한도에 근접하거나 최근에 제한된 카운터가 표시되며, 여기에는 경보 모드에서 제한되었을 카운터도 포함됩니다. 이는 트래픽을 보낸 적이 있는 모든 값의 디렉터리가 아닙니다. 카운터가 나타나기까지 몇 분 정도 걸릴 수 있습니다. 공유 규칙에는 값별 인스턴스 행이 없습니다.

더 광범위한 사용량을 검토하려면 다음 엔드포인트를 사용합니다.

| 엔드포인트 | 목적 |
|---|---|
| `GET /api/v2/rate-limits/usage` | 추적되지 않은 트래픽 및 총 트래픽을 포함한 규칙 전반의 사용량 |
| `GET /api/v2/rate-limits/<RATE_LIMIT_ID>/instances/summary` | 한 규칙에 대한 활성 인스턴스 요약 |
| `GET /api/v2/rate-limits/instances/summary` | 규칙 전반의 인스턴스 요약 |

빈 결과를 비활성 상태로 판단하기 전에 응답 메타데이터를 해석합니다.

- `usage_known: false`은 사용량이 0으로 확인된 것이 아니라 읽히지 않았음을 의미합니다.
- `scope_restricted: true` 귀하의 권한이 표시 가능한 범위 및 인스턴스 세부 정보를 제한함을 의미합니다.
- `truncated: true` 요약이 모든 일치하는 인스턴스를 포함하지 않음을 의미합니다.

사용량 및 인스턴스 응답의 숫자 요청, 토큰 및 비용 필드는 1분 롤링 윈도우를 설명합니다. 더 긴 윈도우에 대한 사용량으로 해석하지 않습니다. 더 긴 윈도우로 인해 요청이 거부된 경우 `X-Ai-Gateway-Ratelimit-Window` 및 `Retry-After`를 검사합니다.

쿼리 매개변수 및 응답 필드는 [API 참조][rate_limits-6]를 참조하세요.

### 규칙 업데이트 {#update-a-rule}

`PATCH /api/v2/rate-limits/<RATE_LIMIT_ID>`을 사용하여 이름, 모드 또는 허용량을 변경합니다. 업데이트는 사용량을 재설정하지 않으므로 허용량을 낮추면 기존 사용량이 즉시 제한을 초과할 수 있습니다.

- 분당 속성을 `0` 값으로 설정하면 해당 제한이 제거되고, 속성을 생략하거나 `null` 값을 보내면 변경되지 않습니다.
- 비어 있지 않은 `window_limits` 배열은 기존의 모든 더 긴 윈도우 제한을 대체합니다. 유지하려는 모든 더 긴 윈도우 제한을 포함합니다.
- `window_limits`을 빈 배열로 설정하면 더 긴 윈도우 제한이 제거되고, 이를 생략하거나 `null` 값을 보내면 제한이 변경되지 않습니다.
- 최소 하나의 양수 제한을 유지하고, 메트릭 및 윈도우 쌍은 총 4개 이하로 설정합니다.
- 선택기는 생성 후 변경할 수 없습니다. 일치 또는 분할 차원이 변경되면 대체 규칙을 생성합니다. 대체 규칙을 확인한 다음 `DELETE /api/v2/rate-limits/<RATE_LIMIT_ID>`을 사용하여 원래 규칙을 제거해 두 규칙이 동시에 적용되지 않도록 합니다.

### 범위 및 적용 확인 {#verify-scope-and-enforcement}

`requests_per_minute: 2`와 같이 낮은 요청 허용량을 가진 별도의 테스트 규칙을 생성합니다. 다음 선택기를 사용하여 테스트 값으로 제한합니다.

```json
[{"dim": "tag:project", "values": ["gateway-test-a", "gateway-test-b"], "per_value": true}]
```

시작할 때는 테스트 규칙을 경보 모드로 유지합니다.

1. `x-dd-tag-project: gateway-test-a` 및 `x-dd-tag-project: gateway-test-b` 태그를 지정한 요청을 각각의 허용량에 근접할 때까지 보냅니다. 몇 분 정도 기다린 후 별도의 인스턴스가 나타나는지 확인합니다.
2. 경보 모드에서 한 프로젝트에 대한 테스트 허용량을 초과합니다. 요청은 계속 처리되지만, 사용량에는 해당 요청이 제한되었을 것이라고 표시되는지 확인합니다.
3. 규칙을 적용 모드로 변경합니다. 기존 사용량은 유지되므로 허용량을 초과하는 다음 일치 요청에는 `429` 상태가 반환될 것으로 예상합니다.
4. `X-Ai-Gateway-Error-Code: gateway_rate_limit` 응답 헤더와 규칙 ID를 확인합니다. 공급자의 `429`에는 이 AI Gateway 오류 헤더가 없습니다.
5. 일치하는 공유 규칙도 소진된 경우가 아니라면, 다른 프로젝트에 여전히 용량이 있는지 확인합니다.
6. `Retry-After`까지 기다린 후 용량을 사용할 수 있을 때 일치하는 요청이 성공하는지 확인합니다.

트래픽이 규칙을 우회하는 경우 태그, 호출자, 선택된 팀 및 모든 선택기 항목을 확인합니다. 트래픽이 예상치 못하게 제한되는 경우 모든 일치 규칙과 윈도우를 확인하세요. AI Gateway 제한은 공급자 제한과 별개이며, AI Gateway 용량이 남아 있더라도 공급자가 `429`를 반환할 수 있습니다.

## 모델 가격 책정 및 비용 회계 {#model-pricing-and-cost-accounting}

AI Gateway는 모델 가격을 사용하여 요청 비용을 추정하고, 지출을 보고하며, 지출 제어를 시행합니다. 특히 수동으로 추가된 모델과 사용자 지정 공급자 엔드포인트의 경우, 예산이나 지출 속도 제한에 의존하기 전에 적용된 가격을 검토하세요.

### 가격 책정 필수 조건 {#pricing-prerequisites}

- [AI Gateway 액세스 및 구성된 공급자][pricing-1].
- 가격을 확인할 `ai_gateway_config_read` 권한과 가격을 변경할 `ai_gateway_config_write` 권한, 그리고 공급자에 대한 편집 액세스 권한.
- 사용자 지정 가격이 필요한 경우 백만 토큰당 USD로 표시된 공급자의 요금.
- API 예제에 필요한 [Datadog API 자격 증명][pricing-2]. 애플리케이션 키의 주체와 범위는 필요한 권한을 허용해야 합니다.

### 모델의 적용 가격 검토 {#review-a-models-applied-price}

1. [{{< ui >}}AI Gateway{{< /ui >}} > {{< ui >}}Models{{< /ui >}} > {{< ui >}}Model catalog{{< /ui >}}][pricing-3]를 엽니다.
2. 모델과 해당 공급자 계정을 찾습니다. 동일한 모델이라도 다른 공급자 계정에서는 가격이 다를 수 있습니다.
3. 가격 책정 상태를 검토합니다. 가격이 없는 모델의 경우 {{< ui >}}Set Pricing{{< /ui >}}를 클릭합니다. 자동 가격이 설정되어 있거나 기존 재정의가 있는 모델의 경우 {{< ui >}}Override{{< /ui >}}를 클릭합니다.
4. {{< ui >}}Model pricing{{< /ui >}}에서 {{< ui >}}Applied price{{< /ui >}} 및 사용 가능한 요금표를 검토합니다. 입력, 출력, 캐시 읽기, 캐시 쓰기 요금과 컨텍스트 크기 또는 서비스 계층 조건을 확인합니다.

자동 가격은 요청의 컨텍스트 크기, 모드 또는 서비스 계층에 따라 달라질 수 있습니다. 요금표의 조건은 해당 가격이 적용되는 시점을 설명합니다. 표시된 요금을 공급자 청구서와 비교하기 전에 해당 조건을 확인하세요.

누락된 가격은 0인 가격과 다릅니다. 명시적인 0 요금은 설정에서 해당 토큰 범주가 무료임을 의미하며, 가격이 책정되지 않은 모델은 비용 회계에 사용할 수 있는 가격이 없습니다.

### 사용자 지정 가격 설정 {#set-a-custom-price}

계약이 자동 가격과 다르거나 모델에 자동 가격이 없는 경우 사용자 지정 가격을 사용하세요.

1. [모델 카탈로그][pricing-3]에서 모델과 공급자 계정을 찾습니다. 가격이 없는 경우 {{< ui >}}Set Pricing{{< /ui >}}를 클릭하고, 그렇지 않으면 {{< ui >}}Override{{< /ui >}}를 클릭합니다. 공급자 계약에 적용되는 토큰 요금을 입력합니다.
2. 캐시된 입력을 포함한 모든 토큰 범주를 검토합니다. 해당 범주에 요금이 없는 경우에만 0을 사용합니다.
3. {{< ui >}}Save{{< /ui >}}를 클릭한 다음 가격 책정 대화 상자를 다시 열어 적용된 가격을 확인합니다.

요금이 동일한 여러 모델의 경우 해당 행을 선택하고 {{< ui >}}Set Pricing{{< /ui >}}를 클릭합니다. {{< ui >}}Apply Pricing{{< /ui >}}를 클릭하기 전에 선택한 모델 및 공급자 쌍을 검토합니다. 일괄 변경은 선택한 각 쌍에 동일한 가격 구성을 적용합니다.

사용자 지정 요금은 입력된 그대로 사용됩니다. 공급자의 비용 승수는 사용자 지정 가격에는 적용되지 않습니다. 자동으로 감지된 가격의 경우 승수가 비용을 조정하며, 예를 들어 `0.8`은 자동 가격의 80%를 나타냅니다. 두 설정 중 하나를 변경한 후 특정 모델에 적용되는 요금을 확인하세요.

#### API를 사용하여 사용자 지정 가격 설정 {#set-a-custom-price-with-the-api}

[AI Gateway API][pricing-4]를 사용하여 특정 공급자 계정의 모델에 대한 가격을 읽거나 변경하세요. `<PROVIDER_ID>`는 요청 슬러그가 아닌 공급자 계정의 API ID입니다. `GET /api/v2/providers` 응답에서 일치하는 공급자의 `data[].id`를 가져옵니다. `<MODEL_ID>`는 해당 공급자 내의 표준 모델 ID입니다. 예약된 문자가 포함된 경우 경로 구성 요소로 URL 인코딩합니다. `/`를 포함하는 모델 ID는 이 엔드포인트에서 지원되지 않습니다.

이 예제를 실행하기 전에 식별자, 자격 증명 및 요금 플레이스홀더를 바꿉니다. 각 요금을 백만 토큰당 USD 단위의 숫자로 입력합니다. 사이트 선택기가 API 호스트를 업데이트합니다.

```shell
curl -X PUT "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/providers/<PROVIDER_ID>/models/<MODEL_ID>/pricing" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  -d '{
    "data": {
      "type": "model-pricing",
      "attributes": {
        "pricing_config": {
          "version": 1,
          "source": {"type": "custom"},
          "rates": {
            "non_cached_input_cost_per_mtok": <INPUT_RATE>,
            "cache_write_cost_per_mtok": <CACHE_WRITE_RATE>,
            "cache_read_cost_per_mtok": <CACHE_READ_RATE>,
            "output_cost_per_mtok": <OUTPUT_RATE>
          }
        }
      }
    }
  }'
```

사용자 지정 가격 책정의 경우 네 가지 요금을 모두 유한한 음수가 아닌 숫자로 제공합니다. 토큰당 재정의로는 분당 오디오 요금을 나타낼 수 없으므로, 오디오 길이에 따라 요금이 청구되는 모델을 토큰 가격으로 추정하지 마세요.

### 재정의 제거 {#remove-an-override}

사용 가능한 자동 가격으로 돌아가려면 모델의 가격 책정 대화 상자를 열고 {{< ui >}}Remove Override{{< /ui >}}를 클릭합니다. API에서는 다음을 사용합니다.

```shell
curl -X DELETE "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/providers/<PROVIDER_ID>/models/<MODEL_ID>/pricing" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

제거 후 적용된 가격을 다시 확인하세요. 재정의를 제거한다고 해서 자동 가격이 존재한다는 보장은 없습니다. 사용 가능한 가격이 없으면 모델은 가격이 책정되지 않은 상태가 됩니다.

### 가격 가용성 검사 {#inspect-price-availability}

다음을 사용하여 모델의 유효 가격 책정 상태를 확인합니다.

```shell
curl "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/providers/<PROVIDER_ID>/models/<MODEL_ID>/pricing" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>"
```

다음 응답 필드를 검토합니다.

| 필드 | 확인할 사항 |
|---|---|
| `status` | `priced`는 사용 가능한 가격이 있음을 의미하고, `unpriced`는 그렇지 않음을 의미합니다. |
| `effective_source` | 적용된 가격이 재정의에서 오는지 아니면 자동 가격 책정에서 오는지 여부. |
| `cost_multiplier` | 실제로 적용되는 요금에 적용된 승수. 사용자 지정 가격은 `1`를 사용합니다. |
| `unpriced_reason` 및 `unpriced_description` | 가격 책정을 사용할 수 없는 이유. |
| `automatic_pricing` | 자동 요금, 조건, 소스, 유효성 검사 타임스탬프 및 사용 가능한 경우 `stale` 상태. |
| `blocks_budgeted_requests` | 가격 책정을 사용할 수 없기 때문에 강제 예산이 요청을 차단하는지 여부. |
| `duration_priced` | 공급자가 오디오 지속 시간별로 청구하는지 여부(토큰 재정의로는 이를 나타낼 수 없음). |

오래된 자동 가격은 새로 검증된 요금이 아니라 마지막으로 알려진 가격일 수 있습니다. 비용 변화를 설명하는 데 사용하기 전에 소스와 타임스탬프를 검토하세요.

### 비용 집계 확인 {#verify-cost-accounting}

1. 모델에 적용된 요금과 승수를 기록합니다.
2. 해당 공급자와 모델을 사용하여 AI Gateway를 통해 작은 요청을 보냅니다. 요청을 다시 찾으려면 `x-dd-tag-pricing_check: <VALUE>`과 같은 사용자 지정 태그 헤더를 추가합니다.
3. Agent Observability에서 요청의 AI Gateway 스팬을 엽니다. AI Gateway 페이지의 [요청 검증][pricing-5]을 참조하세요. 기록된 토큰 사용량과 예상 비용을 요청의 모드 및 컨텍스트 크기에 대한 요금과 비교합니다.
4. 요청에 예산이 적용되는 경우, 응답이 완료된 후 추적된 지출이 증가하는지 확인합니다. 값별 예산의 경우, 요청의 사용자, 팀 또는 태그 값과 일치하는 인스턴스를 검사합니다.
5. 재정의를 변경하거나 제거한 경우, 새 요청으로 반복하고 새로운 유효 가격이 사용되는지 확인합니다.

AI Gateway 비용은 기록된 사용량과 설정된 가격을 기준으로 한 추정치입니다. 공급자 청구서에는 계약 조건, 크레딧, 구독 허용량 또는 토큰 요금 외의 요금이 포함될 수 있습니다. 최종 청구 금액을 대조하려면 공급자의 청구 기록을 사용하세요.

### 누락된 가격 문제 해결 {#troubleshoot-missing-prices}

| 증상 | 조치 |
|---|---|
| 로 인한 요청 실패: `budget_pricing_unavailable` | 확인된 모델의 가격을 확인하세요. 가격 정보를 사용할 수 없는 경우, 적용된 예산 범위 내의 요청이 HTTP `400` 오류와 함께 실패할 수 있습니다. |
| 수동으로 추가된 모델에 가격이 없음 | 제공업체가 토큰당 요금을 청구하는 경우 해당 모델의 실제 토큰 요금을 설정하세요. |
| 사용자 지정 가격 적용 후 비용이 다름 | 네 가지 요금 범주를 모두 확인하세요. 사용자 지정 가격은 제공업체 승수를 우회합니다. |
| 재정의 제거 후 가격 정보가 사라짐 | 제공업체와 표준 모델에 자동 가격이 있는지 확인하세요. 필요한 경우 유효한 사용자 지정 요금을 복원하세요. |
| HTTP `400` 및 가 반환되는 요청: `rate_limit_pricing_unavailable` | 토큰당 요금이 청구되는 모델에 사용 가능한 가격을 설정하거나, 가격이 책정된 모델을 선택하거나, 지출 속도 제한을 경보 모드로 전환하세요. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[9]: https://app.datadoghq.com/llm/gateway/budgets
[10]: /ko/monitors/
[13]: /ko/account_management/teams/manage/
[15]: https://app.datadoghq.com/llm/gateway/rate-limits

[budgets-1]: /ai_gateway/spend_controls/#set-budgets
[budgets-2]: /ai_gateway/getting_started/
[budgets-3]: /account_management/api-app-keys/
[budgets-4]: https://app.datadoghq.com/llm/gateway/model-catalog
[budgets-5]: /api/latest/ai-gateway/
[rate_limits-1]: /ai_gateway/spend_controls/#set-budgets
[rate_limits-2]: /ai_gateway/getting_started/
[rate_limits-3]: /account_management/api-app-keys/
[rate_limits-4]: https://app.datadoghq.com/llm/gateway/model-catalog
[rate_limits-5]: /ai_gateway/spend_controls/#set-rate-limits
[rate_limits-6]: /api/latest/ai-gateway/

[pricing-1]: /ai_gateway/providers/#add-a-provider
[pricing-2]: /account_management/api-app-keys/
[pricing-3]: https://app.datadoghq.com/llm/gateway/model-catalog
[pricing-4]: /api/latest/ai-gateway/
[pricing-5]: /ai_gateway/getting_started/#verify-the-request