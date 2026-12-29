---
description: 조직 그룹의 소유 조직에서 사용자 지정 역할을 한 번 정의하고, 모든 구성원 조직에 프로비저닝하며, 구성원 조직이 자체 사용자
  지정 역할을 생성할 수 있는지 여부를 제어합니다.
further_reading:
- link: /account_management/organization_groups/
  tag: 설명서
  text: 조직 그룹
- link: /account_management/rbac/
  tag: 설명서
  text: RBAC(역할 기반 액세스 제어)
- link: /account_management/saml/mapping/
  tag: 설명서
  text: SAML 그룹 매핑
title: 공유된 역할
---
## 개요 {#overview}

공유 역할을 사용하면 [조직 그룹][1]의 소유 조직에 있는 관리자가 사용자 지정 역할을 한 번 정의합니다. Datadog은 이를 그룹의 모든 구성원 조직에 프로비저닝합니다. 각 조직에서 동일한 역할을 유지 관리하는 대신 공유 역할을 사용하여 조직 전체에서 역할 정의를 일관되게 유지하세요.

각 구성원 조직에서 공유 역할은 [Datadog 관리 역할][2]처럼 작동하지만, Datadog 대신 조직 그룹이 이를 관리한다는 점이 다릅니다. 구성원 조직 관리자는 사용자 및 팀에 역할을 할당할 수 있지만 편집하거나 삭제할 수는 없습니다. 그룹 수준에서 변경된 사항은 모든 구성원 조직에 전파되며, 나중에 그룹에 가입하는 조직은 해당 그룹의 공유 역할을 받게 됩니다.

구성원 조직이 자체 사용자 지정 역할을 생성하지 못하게 하려면 그룹의 [역할 배타성](#role-exclusivity)을 {{< ui >}}Strict{{< /ui >}}로 설정하세요.

## 공유 역할 작동 방식 {#how-shared-roles-work}

구성원 조직에서 공유 역할은 {{< ui >}}Roles{{< /ui >}} 페이지에 {{< ui >}}Group Managed{{< /ui >}} 유형으로 표시됩니다. 다른 역할은 {{< ui >}}Custom{{< /ui >}} 또는 {{< ui >}}Datadog Managed{{< /ui >}} 유형으로 표시됩니다.

{{< img src="account_management/org-groups-shared-roles-member-org.png" alt="Type 열에 Datadog Managed, Group Managed, Custom 역할이 표시된 구성원 조직의 Roles 페이지" style="width:100%;" >}}

공유 역할은 항상 {{< ui >}}Group Managed{{< /ui >}}입니다. [조직 그룹 정책][3]과 달리 {{< ui >}}Override Allowed{{< /ui >}} 계층이 없으므로 구성원 조직은 공유 역할의 권한을 자체적으로 변경할 수 없습니다. 한 구성원 조직에 공유 역할의 변형을 제공하려면 별도의 공유 역할을 만드세요. 역할 배타성이 {{< ui >}}Flexible{{< /ui >}}인 경우, 구성원 조직은 공유 역할을 사용자 지정 역할로 복제하고 복제본을 편집할 수도 있습니다.

역할 할당은 각 구성원 조직의 관리자가 담당합니다. 소유 조직의 관리자는 구성원 조직의 사용자에게 역할을 할당하거나 구성원 조직의 어떤 사용자가 공유 역할을 가지고 있는지 확인할 수 없습니다.

조직이 그룹을 떠나면 해당 공유 역할은 일반 사용자 지정 역할이 됩니다.

## 역할 배타성 {#role-exclusivity}

역할 배타성은 구성원 조직이 그룹의 공유 역할을 사용하는 것 외에 자체 사용자 지정 역할을 생성할 수 있는지 여부를 제어합니다. 그룹의 {{< ui >}}Roles{{< /ui >}} 탭에 있는 {{< ui >}}Role Exclusivity{{< /ui >}} 섹션에서 설정하세요.

| 설정 | 구성원 조직에서의 동작 |
| --- | --- |
| {{< ui >}}Flexible{{< /ui >}} | 구성원 조직은 자체 사용자 지정 역할을 생성, 복제, 편집할 수 있으며 공유 역할을 사용할 수 있습니다. |
| {{< ui >}}Strict{{< /ui >}} | 구성원 조직은 공유 역할과 Datadog 관리 역할만 사용할 수 있습니다. 사용자 지정 역할 생성, 복제 및 편집이 차단됩니다. |

{{< img src="account_management/org-groups-shared-roles-exclusivity.png" alt="Role Exclusivity 섹션에서 Strict가 선택된 조직 그룹의 Roles 탭" style="width:100%;" >}}

역할 배타성이 {{< ui >}}Strict{{< /ui >}}인 경우:

- **기존 사용자 지정 역할은 제거되지 않고 동결됩니다.** 해당 역할은 읽기 전용이 되며, 이를 보유한 사용자와 팀은 기존 액세스 권한을 유지합니다. 구성원 조직 관리자는 여전히 해당 역할을 할당할 수 있습니다.
- **사용자 지정 역할 삭제는 계속 가능합니다**. 역할을 삭제해도 액세스 권한만 제거되기 때문입니다.
- **이 제한 사항은 API 및 Terraform에도 적용됩니다.** 구성원 조직에서 사용자 지정 역할을 생성하거나 수정하는 Terraform 적용 작업은 실패합니다.
소유 조직이 자체 그룹의 구성원인 경우 - **포함됩니다**.

{{< img src="account_management/org-groups-shared-roles-strict-member.png" alt="New Role 버튼이 비활성화되고 Group Managed 툴팁이 표시된 Strict 그룹의 구성원 조직 Roles 페이지" style="width:100%;" >}}

그룹을 다시 {{< ui >}}Flexible{{< /ui >}} 상태로 전환하면 구성원 조직에서 동결된 역할을 포함해 사용자 지정 역할을 다시 생성하고 편집할 수 있습니다.

<div class="alert alert-info">그룹을 <strong>Strict</strong>로 전환하기 전에 구성원 조직에 필요한 액세스 권한을 제공하는 공유 역할을 생성하고 사용자와 팀에 할당합니다.</div>

## 공유 역할 관리 {#manage-shared-roles}

소유 조직 내 조직 그룹의 {{< ui >}}Roles{{< /ui >}} 탭에서 공유 역할을 관리합니다.

{{< img src="account_management/org-groups-shared-roles-tab.png" alt="Group Managed 역할과 Add Role 버튼이 표시된 조직 그룹의 Roles 탭에 있는 Shared Roles 목록" style="width:100%;" >}}

### 공유 역할 생성 {#create-a-shared-role}

1. 소유 조직에서 {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Organization Groups{{< /ui >}}로 이동합니다.
2. 조직 그룹을 선택합니다.
3. {{< ui >}}Roles{{< /ui >}} 탭을 엽니다.
4. {{< ui >}}Add Role{{< /ui >}}를 클릭합니다.
5. 역할 이름을 입력합니다.
6. 역할에 대한 권한을 선택합니다. [Datadog 역할 권한][4]을 참조하세요.
7. 역할을 저장합니다.

구성원 조직에 이미 동일한 이름의 역할이 있는 경우, Datadog은 해당 작업을 차단합니다. [역할 이름 충돌 해결](#resolve-a-role-name-conflict)을 참조하세요.

기존 공유 역할에서 시작하려면 {{< ui >}}Shared Roles{{< /ui >}} 목록에서 해당 역할의 {{< ui >}}Clone{{< /ui >}}를 클릭합니다.

### 공유 역할 편집 또는 이름 변경 {#edit-or-rename-a-shared-role}

1. 그룹의 {{< ui >}}Roles{{< /ui >}} 탭에서 {{< ui >}}Shared Roles{{< /ui >}} 목록의 역할을 찾습니다.
2. {{< ui >}}Edit{{< /ui >}}을 클릭합니다.
3. 이름 또는 권한을 변경합니다.
4. 수정 사항을 저장합니다.

### 공유 역할 비활성화 {#disable-a-shared-role}

공유 역할을 삭제하면 구성원 조직의 사용자가 예기치 않게 액세스 권한을 잃을 수 있으므로 공유 역할은 삭제할 수 없습니다. 그룹에서 역할 관리를 중지하려면 해당 역할을 비활성화하세요.

<div class="alert alert-warning">공유 역할을 비활성화하면 영구적으로 적용됩니다. 비활성화된 공유 역할을 다시 활성화할 수 없습니다.</div>

1. 그룹의 {{< ui >}}Roles{{< /ui >}} 탭에서 {{< ui >}}Shared Roles{{< /ui >}} 목록의 역할을 찾습니다.
2. {{< ui >}}Disable{{< /ui >}}를 클릭합니다.
3. 결정을 확인합니다.

공유 역할을 비활성화해도 Datadog은 구성원 조직에서 해당 역할을 삭제하지 않습니다. 각 구성원 조직에서 해당 역할은 일반 사용자 지정 역할이 되며, 해당 역할을 가진 사용자와 팀은 액세스 권한을 유지합니다. 다른 사용자 지정 역할과 마찬가지로 역할 배타성이 {{< ui >}}Flexible{{< /ui >}}일 때는 편집할 수 있고 {{< ui >}}Strict{{< /ui >}}일 때는 동결됩니다. 해당 역할은 더 이상 그룹의 {{< ui >}}Shared Roles{{< /ui >}} 목록에 나타나지 않습니다.

## 사용자를 공유 역할로 이동 {#move-users-to-a-shared-role}

Datadog은 기존 역할에서 공유 역할로 사용자를 이동하지 않습니다. 각 구성원 조직에서 다른 역할과 동일한 방식으로 공유 역할을 할당합니다.

- Datadog에서 [사용자의 역할을 편집][5]합니다.
- [SCIM][6]을 사용하여 ID 공급자로부터 역할을 프로비저닝합니다.
- [SAML 그룹 매핑][7]을 사용하여 ID 공급자 속성을 역할에 매핑합니다.

## 역할 이름 충돌 해결 {#resolve-a-role-name-conflict}

기존 사용자 지정 역할을 공유 역할로 변환할 수 없습니다. 또한 Datadog은 새 공유 역할과 이름이 같은 기존 역할을 자동으로 공유 역할로 전환하지 않습니다. 기존 사용자 지정 역할을 공유 역할로 바꾸려면 다음을 수행합니다.

1. 충돌하는 역할이 있는 구성원 조직에서 {{< ui >}}Roles{{< /ui >}} 페이지의 역할을 열고 권한을 기록합니다. 역할이 서로 다른 권한을 가진 여러 구성원 조직에 존재하는 경우, 공유 역할이 부여할 권한을 결정합니다.
2. 소유 조직에서 [해당 권한을 가진 공유 역할을 다른 이름으로 생성하고](#create-a-shared-role), 이름을 `<ROLE_NAME> (Shared)`와 같이 지정합니다.
3. 각 구성원 조직에서 기존 역할을 가진 사용자 및 팀에 [공유 역할을 할당합니다](#move-users-to-a-shared-role).
4. 각 구성원 조직에서 원래의 사용자 지정 역할을 삭제합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/organization_groups/
[2]: /ko/account_management/rbac/#datadog-default-roles
[3]: /ko/account_management/organization_groups/#organization-group-policies
[4]: /ko/account_management/rbac/permissions/
[5]: /ko/account_management/users/#edit-a-users-roles
[6]: /ko/account_management/scim/#role-provisioning-behavior
[7]: /ko/account_management/saml/mapping/#map-saml-attributes-to-datadog-roles