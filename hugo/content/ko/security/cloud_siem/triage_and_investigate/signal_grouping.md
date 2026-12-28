---
description: 각 신호에 대해 새 케이스를 여는 대신 기존 케이스에 관련 신호를 추가하세요.
further_reading:
- link: /security/notifications/#cases
  tag: 설명서
  text: 알림 규칙으로 케이스 자동 생성
- link: /security/cloud_siem/triage_and_investigate/investigate_security_signals/
  tag: 설명서
  text: 보안 신호 조사
- link: /incident_response/work_management/settings/
  tag: 설명서
  text: Case Management 설정
private: true
title: 신호를 케이스로 그룹화
---
<div class="alert alert-info">신호 그룹화는 미리 보기 상태입니다.</div>

## 개요 {#overview}

[알림 규칙][1]이 보안 신호를 케이스 프로젝트로 보내면 Datadog은 각 신호에 대해 케이스를 생성합니다. 동일한 탐지가 동일한 사용자 또는 IP 주소에 대해 여러 번 발생하면 동일한 활동에 대한 중복 케이스가 생성됩니다.

신호 그룹화를 사용하면 Datadog은 먼저 이미 케이스와 연결된 관련 신호를 찾습니다. 관련 신호를 찾으면 새 케이스를 생성하는 대신 해당 케이스에 새 신호를 추가합니다.

신호 그룹화는 다음 두 부분으로 구성됩니다.

- **그룹화 전략**은 두 신호가 동일한 활동과 관련된 것으로 간주되는 조건을 정의합니다. 조직에 대한 그룹화 전략을 한 번 구성합니다.
- **자동 케이스 생성**은 구성한 그룹화 전략을 사용하여 새 신호를 연결할 케이스를 결정합니다.

예를 들어, `@usr.id`을 기준으로 그룹화된 탐지 규칙이 동일한 사용자에 대해 한 시간 동안 세 번 발생합니다. 그룹화가 없으면 세 개의 케이스가 생성됩니다. 그룹화를 사용하면 세 개의 신호가 연결된 하나의 케이스가 생성됩니다.

## 그룹화 전략 {#grouping-strategies}

그룹화 전략은 신호가 동일한 활동과 관련된 것으로 간주되는 조건을 정의합니다.

### 반복 탐지 {#repeated-detection}

기본적으로 Datadog은 다음 항목이 모두 동일한 신호를 그룹화하는 반복 탐지 전략을 제공합니다.

- 탐지 규칙
- 규칙 버전
- 그룹화 기준 값(예: 동일한 `@usr.id` 또는 `@network.client.ip`)

Datadog은 새 신호가 발생하기 전 룩백(lookback)이라고 하는 시간 창에서 관련 신호를 찾습니다. 룩백은 1, 6, 24 또는 48시간으로 설정할 수 있습니다. 기본값은 24시간입니다.

<div class="alert alert-info">
  <ul>
    <li>반복 탐지는 그룹화 기준 값이 있는 Cloud SIEM 로그 탐지 신호에만 적용됩니다. 그룹화 기준 값이 없는 신호에는 항상 각각 별도의 케이스가 생성됩니다.</li>
    <li>새 규칙 버전은 다른 조건과 일치할 수 있으므로 다른 탐지로 간주됩니다. 규칙 변경 전후의 신호는 함께 그룹화되지 않습니다.</li>
  </ul>
</div>

## 신호 그룹화 켜기 {#turn-on-signal-grouping}

### 권한 {#permissions}

| 액션                                                | 필수 권한                       |
|-------------------------------------------------------|--------------------------------------------|
| 그룹화 전략 보기                              | `Security Signals Read`                    |
| 그룹화 전략 구성 변경       | `Signal Grouping Strategies Write`         |
| 자동 케이스 생성에 사용되는 전략 보기   | `Cases Read` 및 `Security Signals Read`   |
| 자동 케이스 생성에 사용되는 전략 선택 | `Cases Write` 및 `Security Signals Write` |

자세한 내용은 [역할 기반 Access Control][3]을 참조하세요.

### 그룹화 전략 구성 {#configure-a-grouping-strategy}

1. Datadog에서 {{< ui >}}Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Grouping Strategies{{< /ui >}}로 이동합니다.
1. {{< ui >}}Repeated detection{{< /ui >}}을 열고 원하는 룩백을 선택합니다.

### 자동 케이스 생성에 사용할 전략 선택 {#select-strategies-for-automatic-case-creation}

1. Datadog에서 Cloud SIEM [Security cases settings][2] 페이지로 이동합니다.
1. 자동 케이스 생성에 사용할 그룹화 전략을 선택하고 {{< ui >}}Save{{< /ui >}}을 클릭합니다.

<div class="alert alert-info">
  <ul>
    <li>그룹화 전략을 선택하지 않으면 자동 케이스 생성 시 신호마다 하나의 케이스가 생성됩니다.</li>
    <li>선택한 전략은 조직의 모든 케이스 프로젝트에 적용됩니다.</li>
    <li>변경 사항은 새 신호에만 적용됩니다. 기존 케이스는 변경되지 않습니다.</li>
  </ul>
</div>

## Datadog이 케이스를 선택하는 방법 {#how-datadog-picks-a-case}

새 신호가 케이스 프로젝트로 전송되면 Datadog은 다음을 수행합니다.

1. 선택한 각 그룹화 전략을 실행하여 관련 신호를 찾습니다.
1. 해당 관련 신호의 케이스를 살펴보고 적격한 케이스를 유지합니다. 적격한 케이스는 다음과 같습니다.
   - 동일한 케이스 프로젝트에 있고,
   - 상태가 {{< ui >}}Open{{< /ui >}} 또는 {{< ui >}}In Progress{{< /ui >}}이며,
   - 보관, 삭제 또는 다른 케이스로 병합되지 않은 케이스입니다.
1. 가장 최근에 업데이트된 적격 케이스에 새 신호를 추가합니다. 적격 케이스가 없으면 Datadog에서 새 케이스를 생성합니다.

또한 Datadog은 아직 적격 케이스에 포함되지 않은 관련 신호를 추가합니다. 이미 적격 케이스에 포함된 관련 신호는 그대로 유지됩니다.

Datadog은 다음 규칙을 따릅니다.

- 종료된 케이스는 다시 열리지 않습니다. 관련된 유일한 케이스가 종료된 경우, Datadog은 새로운 케이스를 생성합니다.
- 새 신호가 이미 {{< ui >}}Open{{< /ui >}} 또는 {{< ui >}}In Progress{{< /ui >}} 케이스에 있는 경우, 해당 케이스에 유지됩니다.
- 케이스가 가득 차면 Datadog은 새로운 롤오버 케이스를 생성합니다. [제한](#limits)을 참조하세요.
- 신호를 추가해도 케이스 제목, 우선순위 또는 담당자는 변경되지 않습니다.
- [신호 첨부 설정][4]은 케이스에 추가된 신호에도 계속 적용됩니다.

## 제한 {#limits}

| 제한 | 값 |
| --- | --- |
| 반복 탐지 룩백 | 1, 6, 24 또는 48시간. |
| 전략당 관련 신호 | 각 전략은 룩백 내에 찾은 가장 최근의 관련 신호 100개를 유지합니다. |
| 케이스당 신호 | 신호 그룹화는 케이스에 최대 100개의 신호를 추가합니다. 케이스가 가득 차면 Datadog은 나머지 관련 신호를 위해 새로운 롤오버 케이스를 생성합니다. |

케이스당 신호 제한은 신호 그룹화에만 적용됩니다. 다른 방법을 사용하여 케이스에 신호를 더 추가할 수 있습니다.

## 신호가 그룹화된 이유 확인 {#see-why-a-signal-was-grouped}

자동 케이스 생성으로 생성되거나 업데이트된 각 케이스에는 타임라인에 항목이 있습니다. 이 항목에는 업데이트를 트리거한 신호, 실행된 그룹화 전략과 각 전략에서 찾은 내용, 그리고 최종 결과가 표시됩니다. 전략이 제한보다 더 많은 관련 신호를 찾은 경우, 항목에 해당 내용이 표시됩니다.

결과는 다음 중 하나입니다.

| 결과 | 의미 |
| --- | --- |
| 선택된 그룹화 전략 없음 | Datadog이 해당 신호에 대해 하나의 케이스를 생성했습니다. |
| 전략 적용 불가 | 신호에 그룹화 기준 값이나 규칙 버전 등 전략에 필요한 값이 없습니다. Datadog이 새 케이스를 생성했습니다. |
| 관련 신호 없음 | 룩백 내에서 관련 신호를 찾지 못했습니다. Datadog이 새 케이스를 생성했습니다. |
| 관련 신호가 포함된 새 케이스 | 관련 신호는 발견되었으나 적격한 케이스에 포함된 신호는 없습니다. Datadog이 새 케이스를 생성하고 해당 신호들을 추가했습니다. |
| 기존 케이스 업데이트 | 관련 신호가 적격한 케이스에 포함되어 있었습니다. Datadog이 해당 케이스에 신호를 추가했습니다. |
| 이전 케이스의 용량 초과 | 적격한 케이스가 가득 찼습니다. Datadog이 발견된 나머지 관련 신호들을 위해 새 롤오버 케이스를 생성했습니다. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/security/notifications/rules/
[2]: https://app.datadoghq.com/security/configuration/siem/case-management
[3]: /ko/account_management/rbac/
[4]: /ko/security/cloud_siem/triage_and_investigate/investigate_security_signals/#manage-default-behavior-for-signals-and-security-cases