---
description: Organization Groups를 사용하여 여러 Datadog 조직 전반의 역할, 정책 및 사용자를 중앙에서 관리하세요.
further_reading:
- link: /account_management/multi_organization/
  tag: 설명서
  text: 다중 조직 계정 관리
- link: /account_management/organization_topology/
  tag: 설명서
  text: 조직 토폴로지
- link: /account_management/rbac/
  tag: 설명서
  text: RBAC(역할 기반 액세스 제어)
- link: /account_management/organization_groups/shared_roles/
  tag: 설명서
  text: 공유된 역할
title: 조직 그룹
---
## 개요 {#overview}

다중 조직으로 유지되는 조직의 경우, Organization Groups는 조직 간 중앙 집중식 거버넌스를 도입하여 여러 조직의 운영 부담을 줄입니다.

## 조직 전반의 거버넌스 중앙 집중화 {#centralize-governance-across-organizations}

Organization Groups를 사용하면 관리자가 여러 Datadog 조직을 단일 단위로 관리할 수 있습니다. 조직별로 역할, 정책 및 설정을 개별적으로 구성하는 대신, 관리자가 그룹 수준에서 한 번 정의하고 멤버 조직에 푸시할 수 있습니다.

- **그룹 내 조직 보기 및 관리** 그룹의 모든 멤버 조직을 확인하고 그 사이를 탐색하세요.
- **그룹에서 멤버 조직으로 정책 푸시** 소유자 조직에서 정책을 정의하고 멤버 조직에 적용하세요.
- **멤버 조직 간에 사용자 지정 역할 공유** 소유자 조직에서 사용자 지정 역할을 한 번 정의하고 모든 멤버 조직에 프로비저닝하세요. [공유 역할][1]을 참조하세요.

{{< img src="account_management/org-groups-policies.png" alt="Datadog의 Organization Settings에 표시된 Organization Groups 정책 섹션" style="width:100%;" >}}

## 작동 방식 {#how-it-works}

### 조직 유형 {#organization-types}

조직 그룹의 모든 조직은 다음 유형 중 하나 이상에 해당합니다.

| 유형 | 설명 |
| ---------- | ----------------- |
| **소유자** | 조직 그룹을 생성하고 관리합니다. 모든 멤버 조직에 대한 정책, 적용 계층 및 공유 역할을 설정합니다. |
| **멤버** | 그룹의 관리를 받습니다. 조직은 한 번에 정확히 하나의 조직 그룹에 속합니다. 소유자 조직은 자체 조직 그룹의 멤버가 될 수도 있습니다. |

소유자 조직의 관리자는 **Organization Settings**의 **Organization Groups** 페이지에 액세스하여 그룹 멤버, 정책 및 공유 역할을 관리할 수 있습니다. 조직 그룹을 보고 관리하려면 소유자 조직의 사용자에게 **Org Group Read** 및 **Org Group Write** 권한이 모두 필요합니다. 멤버 조직에는 추가 권한이 필요하지 않습니다. [Datadog 역할 권한][2]을 참조하세요.

### 하위 조직을 위한 기본 그룹 {#default-group-for-child-organizations}

하위 조직을 생성하면 Datadog은 이를 직속 상위 조직의 Organization Group에 자동으로 추가합니다. 하위 조직은 상위 조직이 속한 조직 그룹의 정책과 공유 역할을 즉시 부여받습니다.

이 동작은 UI, API(`POST /api/v1/org`) 또는 Terraform을 통해 하위 조직을 생성하는 경우에 적용됩니다. UI의 Organization Group에서 직접 하위 조직을 생성할 수도 있습니다.

### 조직 그룹 정책 {#organization-group-policies}

조직 그룹 정책은 특정 조직 구성을 대상으로 하며 이를 값 및 적용 계층과 연결합니다. 정책은 소유자 조직에서 생성되며 모든 멤버 조직에 적용됩니다.

#### 적용 계층 {#enforcement-tiers}

각 조직 그룹 정책에는 멤버 조직이 가질 수 있는 자유도를 제어하는 적용 계층이 있습니다.

| 계층 | 동작 |
| --- | --- |
| **Group managed** | 그룹 값은 모든 멤버 조직에서 변경할 수 없도록 고정됩니다. 조직별 편차는 허용되지 않습니다. |
| **Override allowed** | 그룹이 기준값을 설정합니다. 멤버 조직은 자체 조직 설정에서 해당 설정을 변경할 수 있습니다. |

{{< img src="account_management/org-groups-create-policy.png" alt="Datadog의 Organization Settings에 표시된 Organization Groups 정책 생성 화면" style="width:100%;" >}}

### 공유 역할 {#shared-roles}

공유 역할은 사용자 지정 역할에 동일한 그룹 수준 제어를 제공합니다. 멤버 조직은 사용자 및 팀에 공유 역할을 할당할 수 있지만 편집하거나 삭제할 수는 없습니다. 공유 역할은 항상 **Group managed** 상태입니다. 조직 그룹 정책과 달리 **Override allowed** 계층이 없습니다. 멤버 조직이 자체 사용자 지정 역할을 만들지 못하게 하는 방법을 포함한 자세한 내용은 [공유 역할][1]을 참조하세요.

## Organization Groups 적용 {#apply-organization-groups}

### 신규 다중 조직 배포 {#for-new-multi-organization-deployments}

사용 사례에 다중 조직이 필요한 경우, Organization Groups는 단일 소유자 조직에서 이를 관리할 수 있는 중앙 집중식 제어 기능을 제공합니다.

### 통합을 고려 중인 기존 다중 조직 고객 {#for-existing-multi-organization-customers-considering-consolidation}

Organization Groups는 절충안을 제공합니다. 완전한 통합이 현실적으로 어려운 경우, Organization Groups는 마이그레이션 없이 단일 조직의 많은 이점을 제공합니다. 이러한 이점에는 중앙 집중식 정책 관리, 구성 드리프트 감소, 더 간단한 사용자 관리가 포함됩니다.

## 제한 사항 {#limitations}

조직 그룹은 단일 리전 그룹만 지원합니다. 서로 다른 리전에 있는 조직은 해당 리전 내의 별도 조직 그룹에서 관리해야 합니다.

조직 그룹은 조직 계층 구조의 루트에 있는 상위 조직이 소유합니다. 그룹은 소유자 조직에서만 볼 수 있고 관리할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/organization_groups/shared_roles/
[2]: /ko/account_management/rbac/permissions/