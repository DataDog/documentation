---
description: 운영 환경에 기능 플래그 변경 사항이 적용되기 전에 승인을 받도록 요구하세요.
further_reading:
- link: /feature_flags/concepts/scheduled_rollouts
  tag: 설명서
  text: 예약된 롤아웃
- link: /feature_flags/concepts/permissions
  tag: 설명서
  text: 권한 및 Access Control
- link: /feature_flags/concepts/environments
  tag: 설명서
  text: 환경
title: Feature Flags 승인
---
## 개요 {#overview}

승인을 통해 기능 플래그에 어떤 변경 사항이, 누구에 의해 이루어지는지 제어할 수 있습니다. [세분화된 액세스 제어][1] 외에도, 특정 플래그나 운영 환경에 대한 변경 사항이 적용되기 전에 승인을 요구할 수 있습니다.

## 환경에 대한 승인 요구 {#require-approvals-on-an-environment}

1. [**Feature Flags > Settings > Environments**][2]로 이동합니다.
2. 구성하려는 환경을 선택합니다.
3. 아직 운영 환경이 아닌 경우 [운영 환경][3]으로 표시합니다.
4. 승인 요구 옵션을 활성화합니다.

{{< img src="feature_flags/concepts/environment-approvals.png" alt="Mark as production environment 및 Require feature flag approval 옵션이 표시된 Edit Environment 대화 상자" style="width:65%;" >}}

승인을 활성화하면, 이후 해당 환경의 애플리케이션 동작에 영향을 미치는 변경 사항은 적용되기 전에 승인을 받아야 합니다. 변경 사항은 해당 플래그에 대한 쓰기 권한이 있는 다른 사용자의 승인을 받아야 합니다. 환경에 [환경 권한][6]이 설정된 경우, 승인자에게도 해당 환경에 대한 편집자 권한이 필요합니다. 예를 들면 다음과 같습니다.

- 플래그 활성화 또는 비활성화
- 타겟팅 규칙 수정
- 플래그 보관

## 기능 플래그에 대한 승인 요구 {#require-approvals-on-a-feature-flag}

### 새 플래그 {#new-flag}

플래그를 생성할 때 **Require approval on changes to this flag for all production environments**를 켜 모든 운영 환경에서 해당 플래그에 대한 승인을 활성화합니다.

{{< img src="feature_flags/concepts/configure-flag-approvals-on-creation-2.png" alt="Require approval on changes to this flag for all production environments가 활성화된 상태에서 Approvals and notifications를 보여주는 기능 플래그 생성 흐름" style="width:100%;" >}}

### 기존 플래그 {#existing-flag}

<div class="alert alert-info">
기존 플래그에서 승인을 활성화하려면 <strong>Feature Flag Config Write</strong> 권한과 해당 플래그에 대한 Contributor 또는 Editor 액세스 권한이 필요합니다. 승인을 비활성화하려면 <strong>Feature Flag Approvals Override</strong> 권한도 필요합니다. 해당 권한이 있으면 권한이 있는 사용자가 승인 워크플로를 재정의할 수도 있습니다. 자세한 내용은 <a href="#override-approvals">Override approvals</a>를 참조하세요.
</div>

1. 플래그의 세부 정보 페이지로 이동합니다.
2. **Settings > Approvals**을 엽니다.
3. **Require approval on changes to this flag for all production environments** 옵션을 켭니다.

## 승인 워크플로 {#approval-workflow}

### 검토를 위해 변경 사항 제출 {#submit-changes-for-review}

승인이 필요한 변경 사항을 적용하면 **Submit Changes For Review** 모달이 나타납니다. 모달에서 다음 작업을 수행하도록 안내합니다.

- 변경 사항에 대한 설명 입력
- 승인 요청을 위한 알림 채널(예: Slack 또는 Microsoft Teams) 선택

제출 후 보류 중인 변경 사항을 수정하려면 해당 변경 사항을 삭제하고 새로 제출하세요.

### 승인, 거부 또는 적용 {#approve-reject-or-apply}

승인자는 변경 사항의 차이점, 설명 및 영향을 받는 환경을 확인할 수 있습니다. 승인 요청에서 다음을 수행할 수 있습니다:

- **Reject**를 선택하여 변경 제안 거부
- **Approve**를 선택하여 변경 제안을 적용하지 않고 승인
- **Approve & apply**를 선택하여 한 단계로 변경 사항 승인 및 적용

변경 제안을 승인한다고 해서 바로 적용되는 것은 아닙니다. 승인된 변경 사항은 플래그에 계속 표시되며, 승인 후 언제든지 적용할 수 있습니다.

변경 사항에 [예약된 롤아웃 시작 시간](/feature_flags/concepts/scheduled_rollouts/)이 포함되어 있고 검토자가 이를 처리할 때 해당 시작 시간이 이미 지난 경우, 롤아웃은 자동으로 시작되지 않습니다. 검토자에게 경고 배너가 표시되며, 변경 사항을 승인하면 즉시 승인되는 대신 **Cancel** 및 **Start Now** 옵션이 포함된 확인 모달이 열립니다.

{{< img src="feature_flags/concepts/scheduled-rollouts-approval.png" alt="시작 시간이 지난 롤아웃을 승인하기 위한 확인 모달" style="width:70%;" >}}

### 승인된 변경 사항 적용 {#apply-approved-changes}

변경 사항이 승인된 후 영향을 받는 환경에 적용할 준비가 되면 적용하세요. 변경 사항을 검토를 위해 다시 제출할 필요는 없습니다.

### 승인 재정의{#override-approvals}

**Feature Flag Approvals Override** 조직 권한에는 두 가지 용도가 있습니다.

- **기존 플래그:** 플래그에서 승인을 비활성화하려면 **Feature Flag Config Write**와 [Contributor 또는 Editor 액세스][1]가 필요합니다.
- **워크플로 우회:** 해당 옵션을 사용할 수 있는 경우 승인 워크플로를 우회할 수 있도록 하여 일반적인 검토 및 승인 단계 없이 변경 사항을 진행할 수 있습니다.

이 권한은 매우 민감하게 취급하고, 승인 요구 사항을 변경하거나 거버넌스에 예외를 적용해야 하는 사람에게만 할당하세요. 조직 권한은 [Datadog 역할][4]을 통해 부여됩니다. 관련 Feature Flags 권한은 [권한 및 Access Control][1]을 참조하세요.

## 실험 승인 {#experiment-approvals}

Datadog Feature Flags를 사용하는 Experiments는 플래그 및 해당 환경의 승인 요구 사항을 따릅니다. 실험 시작, 트래픽 증가, 승자 롤아웃 또는 취소를 위한 승인을 요청하세요. 적용하지 않고 요청을 제출하거나 승인하면 트래픽은 변경되지 않습니다. 지원되는 구성, 권한 및 지침은 [Experiment Approvals][5]를 참조하세요.

실험을 연결하기 전에 플래그 승인 요구 사항을 구성하세요. 연결된 실험은 플래그의 승인 설정 변경을 방지합니다.

## 승인 대기 중인 플래그 찾기 {#find-flags-with-pending-approvals}

Feature Flags 검색 페이지에서 **Pending Approvals** 필터를 켜 승인을 기다리는 변경 사항이 있는 플래그를 확인합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/concepts/permissions
[2]: https://app.datadoghq.com/feature-flags/settings/environments
[3]: /ko/feature_flags/concepts/environments/#production-environments
[4]: /ko/account_management/rbac/
[5]: /ko/experiments/approvals/
[6]: /ko/feature_flags/concepts/permissions/#environment-permissions