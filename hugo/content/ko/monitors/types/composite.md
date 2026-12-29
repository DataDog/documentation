---
aliases:
- /ko/guides/composite_monitors
- /ko/monitors/monitor_types/composite
- /ko/monitors/create/types/composite/
- /ko/monitors/guide/create-monitor-dependencies/
- /ko/monitors/faq/can-i-create-monitor-dependencies
description: 여러 모니터를 결합한 표현식에 따라 경고하는 방법
further_reading:
- link: /monitors/guide/composite_use_cases
  tag: 설명서
  text: 복합 조건 모니터 사용 사례
- link: /monitors/notify/
  tag: 설명서
  text: 모니터 알림 설정하기
- link: /monitors/downtimes/
  tag: 설명서
  text: 모니터 뮤트를 위한 가동 중지 예약
- link: /monitors/status/
  tag: 설명서
  text: 모니터 상태 점검하기
title: 복합 조건 모니터
---
## 개요 {#overview}

복합 조건 모니터는 개별 모니터를 하나의 모니터로 결합하여 더 구체적인 경보 조건을 정의합니다.

기존 모니터를 선택하여 복합 조건 모니터를 만듭니다(예: 모니터 `A` 및 모니터 `B`). 그런 다음 `A && B`와 같은 부울 연산자를 사용하여 트리거 조건을 설정합니다. 개별 모니터의 값이 동시에 복합 조건 모니터의 트리거 조건을 충족하면 복합 조건 모니터가 트리거됩니다.

{{< img src="monitors/monitor_types/composite/overview.jpg" alt="복합 조건 예시" style="width:80%;">}}

구성 목적상 복합 조건 모니터는 구성 모니터와 독립적입니다. 복합 조건 모니터의 알림 정책은 구성 모니터의 정책에 영향을 주지 않고 수정할 수 있으며, 그 반대의 경우도 마찬가지입니다. 또한 복합 조건 모니터를 삭제해도 구성 모니터는 삭제되지 않습니다. 복합 조건 모니터는 다른 모니터를 소유하지 않으며, 단지 그 결과만 사용합니다. 또한 여러 복합 조건 모니터가 동일한 개별 모니터를 참조할 수 있습니다.

**참고**

- `individual monitors`, `constituent monitors`, `non-composite monitors`이라는 용어는 모두 복합 조건 모니터가 상태를 계산하는 데 사용하는 모니터를 의미합니다.
- 복합 조건 결과에는 공통 그룹화가 필요합니다. 공통 그룹화가 없는 모니터를 선택하면 표현식에서 선택한 모니터가 복합 조건 결과로 이어지지 않을 수 있습니다.
- 복합 조건 모니터는 다른 복합 조건 모니터를 기반으로 할 수 없습니다.

## 모니터 생성 {#monitor-creation}

Datadog에서 [복합 조건 모니터][1]를 만들려면 기본 탐색 메뉴에서 {{< ui >}}Monitors{{< /ui >}} --> {{< ui >}}New Monitor{{< /ui >}} --> {{< ui >}}Composite{{< /ui >}}로 이동합니다.

### 모니터 선택 및 트리거 조건 설정 {#select-monitors-and-set-triggering-conditions}

#### 모니터 선택 {#select-monitors}

복합 조건 모니터에 사용할 개별 모니터를 최대 **10**개 선택합니다. 모니터는 다양한 경보 유형(단일 경보, 다중 경보 또는 두 가지의 조합)을 가질 수 있습니다. 개별 모니터는 그 자체로 복합 조건 모니터가 될 수 없습니다. 첫 번째 모니터를 선택하면 UI에 해당 모니터의 경보 유형과 현재 상태가 표시됩니다.

다중 경보 모니터를 선택하면 UI에 모니터의 그룹화 절과 현재 보고 중인 고유 소스 수가 표시됩니다(예: `Returns 5 host groups`). 다중 경보 모니터를 결합할 때 이 정보는 자연스럽게 쌍을 이루는 모니터를 선택하는 데 도움이 됩니다.

{{< img src="monitors/monitor_types/composite/composite_example.jpg" alt="복합 조건 예시"style="width:80%;">}}

동일한 그룹을 가진 모니터를 선택해야 합니다. 그렇지 않으면 UI에서 해당 복합 조건 모니터가 트리거되지 않을 수 있다는 경고를 표시합니다.

{{< img src="monitors/monitor_types/composite/composite_common_group.jpg" alt="복합 조건 공통 그룹" style="width:80%;">}}


동일한 그룹을 가진 다중 경보 모니터를 선택하더라도 모니터에 공통 보고 소스(공통 그룹화라고도 함)가 없으면 `Group Matching Error` 표시가 나타날 수 있습니다. 공통 보고 소스가 없는 경우, Datadog은 복합 조건 모니터의 상태를 계산할 수 없으며 모니터가 트리거되지 않습니다. 하지만 경고를 무시하고 모니터를 생성할 _수_ 있습니다. 자세한 내용은 [복합 조건 모니터가 공통 보고 소스를 선택하는 방법](#select-monitors-and-set-triggering-conditions)을 참조하세요.

경고를 발생시키지 않는 두 번째 모니터를 선택하면 UI가 기본 트리거 조건 `a && b`에 따라 {{< ui >}}Trigger when{{< /ui >}} 필드를 채우고 제안된 복합 조건 모니터의 상태를 표시합니다.

#### 트리거 조건 설정 {#set-triggering-conditions}

{{< ui >}}Trigger when{{< /ui >}} 필드에 `a`, `b`, `c` 등의 형식으로 개별 모니터의 레이블을 참조하고 부울 연산자를 사용하여 원하는 트리거 조건을 작성합니다. 괄호를 사용하여 연산자 우선순위를 제어하고 더 복잡한 조건을 만듭니다.

다음은 모두 유효한 트리거 조건입니다.

```text
!(a && b)
a || b && !c
(a || b) && (c || d)
```

#### 고급 경보 조건 {#advanced-alert-conditions}

##### 데이터 없음 {#no-data}

복합 조건 모니터가 데이터 없음 상태일 때 수행할 작업을 선택합니다.

- {{< ui >}}Show last known status{{< /ui >}}: 복합 조건 모니터가 마지막으로 알려진 상태를 유지합니다.
- {{< ui >}}Show NO DATA{{< /ui >}}: 복합 조건 모니터가 `No Data` 상태로 설정됩니다.
- {{< ui >}}Show NO DATA and notify{{< /ui >}}: 복합 조건 모니터가 `No Data` 상태로 설정되며 알림이 전송됩니다.

이 옵션은 트리거 조건을 평가한 결과가 `No Data`일 때만 적용됩니다. 자세한 내용은 [트리거 조건 계산](#computing-trigger-conditions) 섹션을 참조하세요.

복합 조건 모니터가 개별 모니터에서 누락된 데이터를 감지하려면 개별 모니터의 [누락된 데이터 옵션][5]에서 {{< ui >}}Show NO DATA{{< /ui >}} 또는 {{< ui >}}Show NO DATA and notify{{< /ui >}} 옵션을 설정해야 합니다. 개별 모니터가 자체 알림을 보내지 않도록 하려면 {{< ui >}}Show NO DATA{{< /ui >}} 항목을 선택합니다.

<div class="alert alert-info">개별 모니터가 레거시를 사용하는 경우 <code>notify_no_data</code> 옵션 대신 <code>on_missing_data</code>, 다음을 설정합니다. <code>notify_no_data</code> 에서 <code>true</code>대신 사용합니다.</div>

##### 기타 옵션 {#other-options}

고급 경보 옵션(자동 해결 등)에 대한 자세한 지침은 [모니터 구성][2] 페이지를 참조하세요.

### Notifications {#notifications}

알림에 복합 조건 모니터의 구성 모니터에서 템플릿 변수를 사용하는 방법에 대한 지침은 [복합 조건 모니터 변수][4]를 참조하세요. {{< ui >}}Configure notifications and automations{{< /ui >}} 섹션에 대한 자세한 지침은 [Notifications][3] 페이지를 참조하세요.

### API {#api}

API를 사용할 때 복합 조건 모니터의 쿼리는 모니터 ID를 사용하여 하위 모니터를 기준으로 정의됩니다.

예를 들어, 복합 조건 모니터가 아닌 모니터 두 개에는 다음과 같은 쿼리와 ID가 있습니다.

```text
"avg(last_1m):avg:system.mem.free{role:database} < 2147483648" # Monitor ID: 1234
"avg(last_1m):avg:system.cpu.system{role:database} > 50" # Monitor ID: 5678
```

위의 모니터를 결합하는 복합 조건 모니터의 쿼리는 `"1234 && 5678"`, `"!1234 || 5678"` 등이 될 수 있습니다.

## 복합 조건 모니터 작동 방식 {#how-composite-monitors-work}

이 섹션에서는 예제를 사용하여 트리거 조건이 계산되는 방식과 다양한 시나리오에서 받을 수 있는 경보 수를 보여줍니다.

### 트리거 조건 계산 {#computing-trigger-conditions}

복합 조건 모니터가 가질 수 있는 상태는 4가지이며 그중 3가지는 경보 대상입니다.

| 상태    | 경보 대상         |심각도           |
|-----------|----------------------|-------------------|
| `Alert`   | True                 |4 (가장 심각함)    |
| `Warn`    | True                 |3                  |
| `No Data` | True                 |2                  |
| `Ok`      | False                |1 (가장 덜 심각함)   |

사용된 부울 연산자(`&&`, `||`, `!`)는 복합 조건 모니터 상태가 경보 대상인지 여부를 기준으로 작동합니다.

* `A && B`의 상태가 경보 대상이면, 결과는 A와 B 중 **가장 덜** 심각한 상태입니다.
* `A || B`의 상태가 경보 대상이면, 결과는 A와 B 중 **가장** 심각한 상태입니다.
* `A`의 값이 `No Data`일 때, `!A`의 값은 `No Data`입니다.
* `A`의 상태가 경보 대상이면, `!A`의 상태는 `OK`입니다.
* `A`의 상태가 경보 대상이 아니면, `!A`의 상태는 `Alert`입니다.

두 개의 개별 모니터(`A` 및 `B`)를 사용하는 복합 조건 모니터를 살펴봅니다. 다음 표는 트리거 조건(`&&` 또는 `||`)과 개별 모니터의 다양한 상태(경보 대상 여부는 T 또는 F로 표시됨)에 따른 복합 조건 모니터의 결과 상태를 보여줍니다.

| 모니터 A   | 모니터 B   | 조건   | 데이터 없음 알림   | 복합 조건 상태 | 경보 발생 여부 |
|-------------|-------------|-------------|------------------|------------------|------------------|
| Alert (T)   | Warn (T)    | `A && B`    |                  | Warn (T)         | {{< X >}}        |
| Alert (T)   | Warn (T)    | `A \|\| B`  |                  | Alert (T)        | {{< X >}}        |
| Alert (T)   | Ok (F)      | `A && B`    |                  | OK (F)           |                  |
| Alert (T)   | Ok (F)      | `A \|\| B`  |                  | Alert (T)        | {{< X >}}        |
| Warn (T)    | Ok (F)      | `A && B`    |                  | OK (F)           |                  |
| Warn (T)    | Ok (F)      | `A \|\| B`  |                  | Warn (T)         | {{< X >}}        |
| No Data (T) | Warn (T)    | `A && B`    | True             | No Data (T)      | {{< X >}}        |
| No Data (T) | Warn (T)    | `A \|\| B`  | True             | Warn (T)         | {{< X >}}        |
| No Data (T) | Warn (T)    | `A && B`    | False            | Last known       |                  |
| No Data (T) | Warn (T)    | `A \|\| B`  | False            | Warn (T)         | {{< X >}}        |
| No Data (T) | OK (F)      | `A && B`    | False            | OK (F)           |                  |
| No Data (T) | OK (F)      | `A \|\| B`  | False            | Last known       |                  |
| No Data (T) | OK (F)      | `A && B`    | True             | OK (F)           |                  |
| No Data (T) | OK (F)      | `A \|\| B`  | True             | No Data (T)      | {{< X >}}        |
| No Data (T) | No Data (T) | `A && B`    | True             | No Data (T)      | {{< X >}}        |
| No Data (T) | No Data (T) | `A \|\| B`  | True             | No Data (T)      | {{< X >}}        |

**참고**: 복합 조건에서 `notify_no_data`가 false로 설정되어 있고 하위 모니터의 평가 결과가 복합 조건에서 `No Data` 상태가 되어야 하는 경우, 복합 조건은 대신 마지막으로 알려진 상태를 사용합니다.

### 복합 조건 모니터 및 가동 중지 {#composites-and-downtimes}

복합 조건 모니터와 개별 모니터는 서로 독립적입니다.

#### 복합 조건 모니터의 가동 중지 {#downtime-on-a-composite-monitor}

조건 `A || B`을 가진 2개의 개별 모니터로 구성된 복합 조건 모니터 `C`를 고려합니다. 복합 조건 모니터에 가동 중지를 설정하면 `C`에서 발생하는 알림만 억제됩니다.

모니터 `A` 또는 모니터 `B`이 각 모니터 구성에서 서비스나 팀에 알림을 보내는 경우, 복합 조건 모니터 `C`의 가동 중지는 `A` 또는 `B`으로 인해 발생하는 알림을 음소거하지 않습니다. `A` 또는 `B`에서 발생하는 알림을 음소거하려면 해당 모니터에 가동 중지를 설정합니다.

#### 복합 조건 모니터에 사용되는 개별 모니터의 가동 중지 {#downtime-on-an-individual-monitor-used-in-a-composite-monitor}

복합 조건 모니터 내에서 사용되는 개별 모니터 `A`에 가동 중지를 설정해도 복합 조건 모니터는 음소거되지 않습니다.

예를 들어, 가동 중지는 모니터 `A`, 구체적으로 해당 그룹 `env:staging`을 음소거합니다. 그룹 `env:staging`이 경보가 필요한 상태에 도달하면 개별 모니터에서 오는 알림은 억제되지만 복합 조건 모니터는 경보 알림을 보냅니다.

### 경보 수 {#number-of-alerts}

수신하는 경보의 수는 개별 모니터의 경보 유형에 따라 다릅니다.
모든 개별 모니터가 단순 경고 유형인 경우, 복합 조건 모니터도 단순 경고 유형입니다. 복합 조건 모니터는 `A` 및 `B`에 대한 쿼리가 동시에 모두 `true`일 때 단일 알림을 트리거합니다.

개별 모니터 중 하나라도 다중 경보이면 복합 조건 모니터도 다중 경보입니다. 한 번에 _몇 개의_ 경보를 보낼 수 있는지는 복합 조건 모니터가 다중 경보 모니터를 하나 사용하는지 여러 개 사용하는지에 따라 다릅니다.


### 공통 보고 소스 {#common-reporting-sources}

여러 다중 경보 모니터를 사용하는 복합 조건 모니터는 개별 모니터의 *공통 보고 소스*만 고려합니다.

**다중 경보 예시**

모니터 `A`와 `B`가 다중 경보이고 호스트별로 그룹화된 시나리오를 고려합니다.

* 호스트 `host:web01`부터 `host:web05`까지 `A` 모니터에 대해 보고하고 있습니다.
* 호스트 `host:web04`부터 `host:web09`까지 `B` 모니터에 대해 보고하고 있습니다.

복합 조건 모니터는 _오직_ 공통 소스(`web04` 및 `web05`)만 고려합니다. 평가 주기당 최대 2개의 경보를 받을 수 있습니다.

**서로 다른 그룹 이름을 가진 공통 그룹 값**

복합 조건 모니터는 태그 *값* (`web04`)만 확인하며, 태그 *키* (`host`)는 확인하지 않습니다.
위 예시에 `service`로 그룹화되고 보고 소스가 `service:web04` 하나뿐인 다중 경보 모니터 `C`가 포함되어 있다면, 복합 조건 모니터는 `web04`을 `A`, `B` 및 `C` 사이의 유일한 공통 보고 소스로 간주합니다.

**2개 이상의 차원으로 모니터 그룹화**

2개 이상의 태그로 분할된 다중 경보 모니터의 경우, 모니터 그룹은 태그의 전체 조합에 해당합니다.
예를 들어, 모니터 `1`가 `device,host`별 다중 경보이고 모니터 `2`가 `host`별 다중 경보인 경우, 복합 조건 모니터는 모니터 `1`와 모니터 `2`를 결합할 수 있습니다.

{{< img src="monitors/monitor_types/composite/multi-alert-1.png" alt="알림 작성 중" style="width:80%;">}}

하지만 `host,url`별 다중 경보 모니터인 `3`을 고려합니다. 모니터 `1`와 모니터 `3`는 그룹화 방식이 너무 달라 복합 조건 결과를 생성하지 못할 수 있습니다.
{{< img src="monitors/monitor_types/composite/multi-alert-2.png" alt="알림 작성 중" style="width:80%;">}}


## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/create/composite
[2]: /ko/monitors/configuration/#advanced-alert-conditions
[3]: /ko/monitors/notify/
[4]: /ko/monitors/notify/variables/?tab=is_alert#composite-monitor-variables
[5]: /ko/monitors/configuration/#no-data