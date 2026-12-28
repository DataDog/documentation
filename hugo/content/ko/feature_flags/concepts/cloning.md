---
description: 기존 플래그의 변형, 타겟팅 규칙 및 설정을 사용하여 기능 플래그를 생성합니다.
further_reading:
- link: /feature_flags/concepts/targeting_rules/
  tag: 설명서
  text: 타겟팅 규칙 및 필터
- link: /feature_flags/concepts/permissions/
  tag: 설명서
  text: 권한 및 Access Control
- link: /feature_flags/concepts/flag_history/
  tag: 설명서
  text: Feature Flag 기록
title: Feature Flags 복제
---
기능 플래그를 복제하여 다른 기능에 해당 구성을 재사용합니다. 예를 들어, 기존 플래그를 템플릿으로 사용하여 환경 전반에서 변형 및 타겟팅 규칙을 설정할 수 있습니다.

## Permissions {#permissions}

Datadog에서 플래그를 복제하려면 다음 [조직 수준 권한][1]이 필요합니다.

- **Feature Flag Config Read**
- **Feature Flag Config Write**
- **Feature Flag Environment Read**

또한 소스 플래그를 볼 수 있는 액세스 권한이 있어야 합니다.

복제본은 사용자, 서비스 계정, 역할 및 팀에 부여된 액세스 권한을 포함하여 소스 플래그의 [세분화된 액세스 제어][4]를 복사합니다. Datadog은 복제본을 생성하는 사람을 복제본의 **Editor**로 추가합니다. 소스에 세분화된 액세스 제한이 없는 경우, 복제본에도 제한이 없습니다.

## 플래그 복제 {#clone-a-flag}

1. [Feature Flags 목록][2]을 엽니다.
2. 플래그의 작업 메뉴를 열고 **Clone**을 선택합니다.

   {{< img src="feature_flags/concepts/clone-flag-from-overview.png" alt="플래그의 작업 메뉴가 열려 있고 Clone 옵션이 강조 표시된 Feature Flags 개요입니다." style="width:100%;" >}}

   또는 플래그의 세부 정보 페이지를 열고 **Implementation** 옆의 줄임표(**...**)를 클릭한 다음 **Clone**을 선택합니다.

   {{< img src="feature_flags/concepts/clone-flag-from-details.png" alt="Implementation 옆에 작업 메뉴가 열려 있고 Clone 옵션이 강조 표시된 기능 플래그 세부 정보 페이지입니다." style="width:100%;" >}}

3. 복제본의 이름을 입력합니다. Datadog은 이름에서 플래그 키를 생성합니다. 키를 사용자 지정하려면 옆의 연필 아이콘을 클릭하고 변경 사항을 확인합니다. 키는 활성 플래그에 속해서는 안 되며, 생성 후에는 변경할 수 없습니다. 보관된 플래그의 키를 재사용하려면 메시지가 표시될 때 확인합니다.
4. 각 환경에 대한 변형, 타겟팅 규칙 및 기본 변형을 검토합니다. 이 대화 상자에서는 이름과 키만 편집할 수 있습니다.
5. **Clone flag**를 클릭합니다.

Datadog이 복제된 플래그의 세부 정보 페이지를 엽니다. 복제본은 모든 환경에서 비활성화된 상태로 시작됩니다. 활성화하기 전에 구성을 검토하세요. [버전 기록][3]에서 키를 통해 소스 플래그를 식별할 수 있습니다.

## 복사된 구성 {#copied-configuration}

복제본은 소스 플래그에서 다음 구성을 복사합니다.

| 구성 | 복사된 설정 |
|---------------|-----------------|
| 변형 | 변형 유형, 이름, 키, 값 및 JSON 스키마(정의된 경우). |
| 플래그 설정 | 설명, 태그, SDK 배포 채널, 임시 또는 영구 수명, 승인 설정. |
| 환경 설정 | 평가 순서에 따른 타겟팅 규칙, 기본 변형 및 각 환경에 대한 변형 재정의. |
| 롤아웃 | 롤아웃 단계 및 가드레일 메트릭을 포함한 점진적 롤아웃 및 카나리 구성. |
| Notifications | 알림 채널. |
| 권한 | 사용자, 서비스 계정, 역할 및 팀에 대한 세분화된 액세스 제어. 복제본을 생성한 사람에게도 **Editor** 액세스 권한이 부여됩니다. |

복사된 변형 재정의는 소스 플래그에서와 마찬가지로 타겟팅 규칙 및 기본 변형보다 우선합니다.

## 롤아웃, 일정 및 실험 {#rollouts-schedules-and-experiments}

- **점진적 롤아웃 및 카나리**는 진행 상황이나 예정된 시작 시간 없이 복사됩니다. 복제된 플래그의 세부 정보 페이지에서 시작하세요.
- **예약된 타겟팅 규칙**은 예약된 시작 시간 없이 복사되며, 해당 환경에서 복제본을 활성화하면 적용됩니다.
- **A/B 실험 및 해당 홀드아웃 규칙**은 복사되지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/concepts/permissions/#organization-level-permissions
[2]: https://app.datadoghq.com/feature-flags
[3]: /ko/feature_flags/concepts/flag_history/
[4]: /ko/feature_flags/concepts/permissions/#granular-access-on-individual-flags