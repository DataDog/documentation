---
description: Datadog에서 기능 플래그와 환경을 읽고 쓸 수 있는 사용자를 제어하세요.
further_reading:
- link: /feature_flags/concepts/approvals
  tag: 설명서
  text: 승인
- link: /account_management/rbac/
  tag: 설명서
  text: 역할 기반 Access Control
title: Feature Flags에 대한 권한 및 Access Control
---
## 개요 {#overview}

Datadog Feature Flags는 조직 수준 권한과 플래그별 세분화된 액세스 제어를 지원합니다. 이러한 제어를 사용하여 플래그 구성 및 환경을 보거나 변경할 수 있는 사용자를 제한하세요.

## 조직 수준 권한 {#organization-level-permissions}

다음 권한을 사용하여 조직 수준에서 액세스를 제어하세요:

| 권한 | 설명 |
|------------|-------------|
| **Feature Flag Config Read** | 기능 플래그 구성을 봅니다. |
| **Feature Flag Config Write** | 기능 플래그 구성을 생성, 복제 및 수정합니다. |
| **Feature Flag Environment Config Read** | 환경 구성을 봅니다. |
| **Feature Flag Environment Config Write** | 환경을 생성하고 수정합니다. |
| **Feature Flag Approvals Override** | 기존 플래그의 승인을 비활성화하고 승인 워크플로를 재정의합니다. |

[Datadog 역할][1]을 통해 이러한 권한을 할당하세요.

## 개별 플래그에 대한 세분화된 액세스 {#granular-access-on-individual-flags}

플래그 세부 정보 페이지에서 **Settings > Permissions**를 선택하여 특정 플래그에 대한 액세스를 제한하세요.

{{< img src="feature_flags/concepts/flag-grace-modal-2.png" alt="사용자, 서비스 계정, 역할 및 팀에 대한 세분화된 액세스 제어를 보여주는 기능 플래그의 권한 설정 패널입니다." style="width:65%;" >}}

개별 사용자, 서비스 계정, 역할 또는 팀에 다음 액세스 수준 중 하나를 부여하세요.

| 액세스 수준 | 설명 |
|--------------|-------------|
| **Viewer** | 플래그를 봅니다. |
| **Contributor** | 플래그를 보고 검토를 위해 [변경 제안을 제출][2]합니다. 제안을 승인하거나 거부할 수 없으며, 플래그에 대한 권한을 관리할 수 없습니다. |
| **Editor** | 플래그를 보고, 검토를 위해 변경 제안을 제출하며, 제안된 변경 사항을 [승인하거나 거부][3]할 수 있습니다. 플래그에 대한 권한도 관리할 수 있습니다. |

세분화된 액세스 권한이 없는 사용자라도 조직 수준에서 읽기 권한이 있으면 플래그를 볼 수 있습니다.

## 복제 권한 {#cloning-permissions}

플래그를 복제하려면 **Feature Flag Config Write** 권한과 소스 플래그를 볼 수 있는 액세스 권한이 필요합니다. 전체 권한 요구 사항 및 복제본이 세분화된 액세스 제어를 복사하는 방법에 대해서는 [Feature Flags 복제][5]를 참조하세요.

## 실험 승인 권한 {#experiment-approval-permissions}

실험 승인 시에도 실험에 대한 액세스 권한이 필요합니다. 실험 작업을 제출하거나 적용하려면 `product_analytics_experiments_write` 및 실험에 대한 Editor 액세스 권한이 필요합니다. 요청을 적용하지 않고 승인하거나 요청을 거부하려면 플래그에 대한 Editor 액세스 권한 또는 **Feature Flag Approvals Override**가 필요합니다. 두 작업 모두 실험을 편집할 권한은 필요하지 않습니다. 전체 권한 매트릭스 및 승인 없이 제출을 허용하는 역할 구성에 대해서는 [실험 승인][4]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/rbac/
[2]: /ko/feature_flags/concepts/approvals/#submit-changes-for-review
[3]: /ko/feature_flags/concepts/approvals/#approve-reject-or-apply
[4]: /ko/experiments/approvals/#permissions
[5]: /ko/feature_flags/concepts/cloning/#permissions