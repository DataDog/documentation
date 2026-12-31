---
aliases:
- /ko/service_management/on-call/escalation_policies/
further_reading:
- link: /incident_response/on-call/
  tag: Documentation
  text: Datadog On-Call
title: 에스컬레이션 정책
---
Datadog On-Call에서 에스컬레이션 정책은 Page가 신속하게 처리되도록 보장합니다. Page는 설정된 시간 내에 확인되지 않으면 미리 정의된 단계를 통해 에스컬레이션됩니다.

[Team을 On-Call에 온보딩][1]하면 Datadog이 기본 에스컬레이션 정책을 생성합니다.

## 새 에스컬레이션 정책 생성 {#create-a-new-escalation-policy}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_2.png" alt="샘플 에스컬레이션 정책입니다." style="width:100%;" >}}

1. [**On-Call** > **Escalation Policies**][2]로 이동합니다.
1. [**+ New Escalation Policy**][3]를 선택합니다.
1. 에스컬레이션 정책의 **Name**을 입력합니다. 예: _Payment's Escalation Policy_.
1. 이 에스컬레이션 정책을 소유할 **Teams**를 선택합니다.
1. 각 에스컬레이션 단계에 대해 다음을 수행합니다.
	   1. 알림을 받을 대상을 결정합니다. 개별 사용자, 팀 또는 일정에 따라 온콜 상태인 사람을 지정할 수 있습니다.
	   1. 다음 알림 방법 중 하나를 선택합니다. `Notify All`, `Round Robin`. 자세한 내용은 [에스컬레이션 정책 알림 유형](#escalation-policy-step-notification-types)을 참조하세요.
	   1. Page가 다음 단계로 에스컬레이션되기 전까지 수신자가 Page를 확인해야 하는 시간을 분 단위로 지정합니다.
   예를 들어, 다음 설정은 Page가 트리거될 때 현재 온콜 사용자에게 알림을 보냅니다. John이 5분 이내에 Page를 확인하지 않으면 Jane Doe에게 에스컬레이션됩니다.
   {{< img src="incident_response/on-call/escalation_policies/escalation_policy_2_steps_v2.png" alt="일정에 지정된 온콜 사용자에게 알림을 보내고 5분 후에도 Page가 확인되지 않으면 Jane Doe에게 에스컬레이션하도록 구성된 에스컬레이션 정책" style="width:100%;" >}}
1. 아무도 Page를 확인하지 않을 경우 단계를 반복할 횟수를 설정합니다.
1. 모든 규칙과 반복을 실행한 후 Datadog이 자동으로 Page 상태를 **Resolved**로 업데이트할지 여부를 선택합니다.

## 에스컬레이션 정책 단계 알림 유형 {#escalation-policy-step-notification-types}
에스컬레이션 정책의 각 단계에서 표준 `Notify All` 동작을 유지하거나 `Round Robin`을 선택할 수 있습니다.
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notification_type.png" alt="에스컬레이션 정책 생성 시 알림 유형 선택기" style="width:100%;" >}}

### Notify all (default) {#notify-all-default}
해당 단계의 모든 대상에게 동시에 알림을 보냅니다.

예를 들어, 한 단계에 개별 사용자, 3명으로 구성된 팀, 일정이 포함되어 있다면 개별 사용자, 팀원 3명 각각, 일정에 따른 온콜 사용자 등 총 5명에게 알림이 전송됩니다.

### Round robin {#round-robin}
공정한 부하 분산을 위해 여러 대상(사용자, 일정, 팀)에 Page를 순서대로 돌아가며 자동으로 분배합니다.

예를 들어, 50명 규모의 지원 팀이 있는 경우 팀을 10명씩 5개의 일정으로 나누고 다음 정책을 설정하여 부하를 균등하게 분배할 수 있습니다.
- Page A → 지원 일정 그룹 1
- Page B → 지원 일정 그룹 2
- Page C → 지원 일정 그룹 3
- Page D → 지원 일정 그룹 4
- Page E → 지원 일정 그룹 5
- Page F → 지원 일정 그룹 1
- Page G → 지원 일정 그룹 2

#### 에스컬레이션 동작 {#escalation-behavior}
라운드 로빈 모드에서 Page가 제시간에 확인되지 않으면 라운드 로빈 순서의 다음 사람에게 넘어가지 않습니다. 대신 정책의 다음 단계로 에스컬레이션됩니다.

Page가 라운드 로빈의 다음 대상으로 넘어가게 하려면 에스컬레이션 정책에 라운드 로빈 단계를 하나만 사용하고 대상 수 이상으로 반복되도록 구성합니다.

## 에스컬레이션 정책 단계 대상 {#escalation-policy-step-targets}
에스컬레이션 정책의 각 단계에서 개별 사용자, 전체 팀 또는 일정에 따라 온콜 상태인 누구에게나 알림을 보낼 수 있습니다.

### 일정 {#schedules}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_schedule.png" alt="일정에 알림을 보내는 에스컬레이션 정책 단계 예시" style="width:100%;" >}}

에스컬레이션 정책은 사전 정의된 일정에 따라 온콜 상태인 누구에게나 알림을 보낼 수 있습니다. 시스템은 일정을 확인하고 인시던트 발생 시 현재 온콜 상태인 개인이나 그룹에게 알림을 보냅니다. 일정을 사용하는 것은 다음과 같은 경우에 유용합니다.

- 24/7 대응을 위해 서로 다른 시간대의 온콜 담당자에게 알림 라우팅.
- 교대 근무조마다 서로 다른 긴급도 수준을 담당하는 계층형 지원 처리.
- 온콜 담당자가 교대로 바뀌는 팀을 위한 동적 알림으로, 항상 적절한 담당자가 호출되도록 보장.

특정 일정에 온콜 담당자가 없는 경우, 에스컬레이션 단계는 원활하게 건너뛰며 프로세스는 지연이나 중단 없이 진행됩니다. UI는 건너뛴 에스컬레이션을 표시합니다.

{{< img src="incident_response/on-call/escalation_policies/escalation_policy_schedule_skipped.png" alt="온콜 담당자가 없어 에스컬레이션이 건너뛰어진 상태를 보여주는 에스컬레이션 정책 예시." style="width:100%;" >}}

### 사용자 {#users}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_user.png" alt="에스컬레이션 정책에 사용자가 지정된 예시." style="width:100%;" >}}

에스컬레이션 정책에 특정 사용자를 포함하여 Page가 발생하면 주요 인원에게 항상 알림이 전달되도록 할 수 있습니다. 사용자를 직접 호출하는 일반적인 사용 사례는 다음과 같습니다.

- 전문 지식이 필요한 심각도가 높은 인시던트 발생 시 선임 엔지니어에게 알림.
- 고객에게 영향을 미치는 인시던트 발생 시 제품 관리자나 이사에게 알림.
- 주 담당자가 부재중일 경우 백업 담당자에게 알림 라우팅.

### 팀 {#teams}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_team.png" alt="전체 Team에 알림을 보내는 에스컬레이션 정책 예시" style="width:100%;" >}}

전체 Team을 호출하는 일반적인 사용 사례는 다음과 같습니다.

- 여러 시스템에 영향을 미치며 다양한 팀 구성원이 해결에 기여할 수 있는 인시던트.
- 인프라 관련 인시던트를 DevOps 팀으로 에스컬레이션.
- 중대한 서비스 중단 발생 시 엔지니어링 또는 보안 팀의 모든 관련 구성원에게 알림.

## 제한 사항 {#limitations}

- 최대 에스컬레이션 단계: 10
- 에스컬레이션 단계당 최대 알림 대상(개인, 팀 또는 일정) 수: 10
- 다음 단계로 에스컬레이션되기까지의 최소 시간: 1분

## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/incident_response/on-call/teams
[2]: https://app.datadoghq.com/on-call/escalation-policies
[3]: https://app.datadoghq.com/on-call/escalation-policies/create